import { useEffect, useMemo, useState, type FormEvent } from 'react';
import CameraMap from './CameraMap';
import {
  countBy,
  describeDirections,
  findAddress,
  loadCameras,
  milesBetween,
  type Camera,
  type CameraData,
  type Place,
} from './data';

const FLOCK = 'Flock Safety';
const RADII = [1, 3, 5, 10];
const LIST_LIMIT = 100;

const plural = (n: number, word = 'camera') => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;

function locate(): Promise<Place> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('This browser cannot share a location.'));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude, label: 'your location' }),
      () => reject(new Error('Your location was not shared. Search for an address instead.')),
      { timeout: 15000 }
    );
  });
}

export default function App() {
  const [data, setData] = useState<CameraData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [brands, setBrands] = useState<Set<string>>(() => new Set([FLOCK]));
  const [county, setCounty] = useState('');
  const [query, setQuery] = useState('');
  const [near, setNear] = useState<Place | null>(null);
  const [radius, setRadius] = useState(3);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [selected, setSelected] = useState<Camera | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    loadCameras(abort.signal)
      .then(setData)
      .catch(() => {
        if (!abort.signal.aborted) setLoadError(true);
      });
    return () => abort.abort();
  }, []);

  const all = data?.cameras;
  const brandCounts = useMemo(() => countBy(all ?? [], 'brand'), [all]);
  const countyNames = useMemo(() => countBy(all ?? [], 'county').map(([name]) => name).filter(Boolean).sort(), [all]);
  const branded = useMemo(() => (all ?? []).filter((c) => brands.has(c.brand)), [all, brands]);
  const countyCounts = useMemo(() => countBy(branded, 'county').filter(([name]) => name), [branded]);
  const shown = useMemo(() => (county ? branded.filter((c) => c.county === county) : branded), [branded, county]);
  const nearby = useMemo(() => {
    if (!near) return [];
    return branded
      .map((camera) => ({ camera, miles: milesBetween(near, camera) }))
      .filter((hit) => hit.miles <= radius)
      .sort((a, b) => a.miles - b.miles);
  }, [branded, near, radius]);

  function chooseCounty(name: string) {
    setCounty(name);
    setNear(null);
    setSelected(null);
  }

  async function searchNear(find: () => Promise<Place>) {
    setSearching(true);
    setSearchError('');
    try {
      const place = await find();
      setCounty('');
      setSelected(null);
      setNear(place);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Search failed.');
    } finally {
      setSearching(false);
    }
  }

  function submitSearch(e: FormEvent) {
    e.preventDefault();
    if (query.trim()) void searchNear(() => findAddress(query.trim()));
  }

  function toggleBrand(brand: string) {
    setSelected(null);
    setBrands((prev) => {
      const next = new Set(prev);
      if (!next.delete(brand)) next.add(brand);
      return next;
    });
  }

  if (loadError) {
    return (
      <main className="cam-message">
        <p>The camera locations could not be loaded.</p>
        <button type="button" className="cam-button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </main>
    );
  }

  const viewKey = near ? `near:${near.lat},${near.lng},${radius}` : county ? `county:${county}` : 'state';
  const onlyFlock = brands.size === 1 && brands.has(FLOCK);

  return (
    <main className="cam-app">
      <section className="cam-panel" aria-label="Search and filters">
        <h1>License-plate cameras in California</h1>
        <p className="cam-muted">
          {data
            ? `${plural(all!.length)} mapped by volunteers, as of ${new Date(data.asOf).toLocaleDateString()}. Some are missing or out of date, so an empty area does not mean there are none.`
            : 'Loading camera locations…'}
        </p>

        <form className="cam-search" onSubmit={submitSearch}>
          <label htmlFor="camAddress">Near an address</label>
          <div className="cam-row">
            <input
              id="camAddress"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Street and city, or ZIP Code"
              autoComplete="street-address"
            />
            <button type="submit" className="cam-button" disabled={searching || !data}>
              {searching ? 'Searching…' : 'Search'}
            </button>
          </div>
          <div className="cam-row">
            <button
              type="button"
              className="cam-link"
              disabled={searching || !data}
              onClick={() => void searchNear(locate)}
            >
              <i className="bi bi-crosshair" aria-hidden="true" /> Use my location
            </button>
            <label className="cam-inline">
              Within
              <select value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
                {RADII.map((r) => (
                  <option key={r} value={r}>
                    {plural(r, 'mile')}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {searchError && (
            <p className="cam-error" role="alert">
              {searchError}
            </p>
          )}
        </form>

        <label htmlFor="camCounty">County</label>
        <select id="camCounty" value={county} disabled={!data} onChange={(e) => chooseCounty(e.target.value)}>
          <option value="">All of California</option>
          {countyNames.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>

        <details className="cam-brands">
          <summary>Brands: {onlyFlock ? 'Flock only' : `${brands.size} of ${brandCounts.length} selected`}</summary>
          <div className="cam-row">
            <button type="button" className="cam-link" onClick={() => setBrands(new Set(brandCounts.map(([b]) => b)))}>
              All brands
            </button>
            <button type="button" className="cam-link" onClick={() => setBrands(new Set([FLOCK]))}>
              Flock only
            </button>
          </div>
          {brandCounts.map(([brand, count]) => (
            <label key={brand} className="cam-check">
              <input type="checkbox" checked={brands.has(brand)} onChange={() => toggleBrand(brand)} />
              <span>{brand}</span>
              <span className="cam-muted">{count.toLocaleString()}</span>
            </label>
          ))}
        </details>

        {data && near && (
          <section aria-live="polite">
            <div className="cam-heading">
              <h2>
                {plural(nearby.length)} within {plural(radius, 'mile')}
              </h2>
              <button type="button" className="cam-link" onClick={() => chooseCounty('')}>
                Clear
              </button>
            </div>
            <p className="cam-muted">of {near.label}</p>
            <ul className="cam-list">
              {nearby.slice(0, LIST_LIMIT).map(({ camera, miles }) => (
                <li key={camera.ref}>
                  <button
                    type="button"
                    aria-pressed={selected?.ref === camera.ref}
                    onClick={() => setSelected(camera)}
                  >
                    <span>
                      <strong>{camera.brand}</strong>
                      <br />
                      <span className="cam-muted">{camera.operator || describeDirections(camera.directions)}</span>
                    </span>
                    <span>{miles.toFixed(1)} mi</span>
                  </button>
                </li>
              ))}
            </ul>
            {nearby.length > LIST_LIMIT && (
              <p className="cam-muted">Listing the closest {LIST_LIMIT}. The map shows all of them.</p>
            )}
          </section>
        )}

        {data && !near && county && (
          <div className="cam-heading">
            <h2>
              {plural(shown.length)} in {county} County
            </h2>
            <button type="button" className="cam-link" onClick={() => chooseCounty('')}>
              Clear
            </button>
          </div>
        )}

        {data && !near && !county && (
          <section>
            <h2>{plural(shown.length)} shown, by county</h2>
            <ul className="cam-list">
              {countyCounts.map(([name, count]) => (
                <li key={name}>
                  <button type="button" onClick={() => chooseCounty(name)}>
                    <span>{name}</span>
                    <span>{count.toLocaleString()}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="cam-muted cam-credit">
          Camera data ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
            OpenStreetMap contributors
          </a>
          , ODbL. Locations only: this page has no camera images or plate records.
        </p>
      </section>

      <CameraMap
        cameras={shown}
        viewKey={data ? viewKey : ''}
        near={near}
        radiusMiles={radius}
        selected={selected}
        onSelect={setSelected}
      />
    </main>
  );
}
