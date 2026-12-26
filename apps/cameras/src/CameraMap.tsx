import { useEffect, useRef, useState } from 'react';
import {
  GeoJSONSource,
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
} from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { describeDirections, type Camera, type Place } from './data';

setWorkerUrl(workerUrl);

const STYLES = {
  light: 'https://tiles.openfreemap.org/styles/positron',
  dark: 'https://tiles.openfreemap.org/styles/dark',
};
const CALIFORNIA: [number, number, number, number] = [-124.5, 32.5, -114.1, 42.05];
const FLOCK = '#c2410c';
const OTHER = '#1d6fa5';

type Props = {
  cameras: Camera[];
  /** Changes when the map should move to fit `cameras` or `near`, not on every filter tick. */
  viewKey: string;
  near: Place | null;
  radiusMiles: number;
  selected: Camera | null;
  onSelect: (camera: Camera | null) => void;
};

function useDarkMode(): boolean {
  const isDark = () => document.body.classList.contains('dark-mode');
  const [dark, setDark] = useState(isDark);
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(isDark()));
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    setDark(isDark());
    return () => observer.disconnect();
  }, []);
  return dark;
}

function points(cameras: Camera[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: cameras.map((c, i) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [c.lng, c.lat] },
      properties: { i, flock: c.brand === 'Flock Safety' },
    })),
  };
}

function facings(cameras: Camera[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: cameras.flatMap((c) =>
      c.directions.map((dir) => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [c.lng, c.lat] },
        properties: { dir },
      }))
    ),
  };
}

function circle(place: Place | null, miles: number): GeoJSON.FeatureCollection {
  if (!place) return { type: 'FeatureCollection', features: [] };
  const dLat = miles / 69.05;
  const dLng = dLat / Math.cos((place.lat * Math.PI) / 180);
  const ring = Array.from({ length: 73 }, (_, i) => {
    const angle = (i * 5 * Math.PI) / 180;
    return [place.lng + dLng * Math.sin(angle), place.lat + dLat * Math.cos(angle)];
  });
  return {
    type: 'FeatureCollection',
    features: [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] }, properties: {} }],
  };
}

/** A wedge pointing north; the map rotates it to each camera's direction. */
function wedgeImage(): ImageData {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const fade = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  fade.addColorStop(0, 'rgba(194, 65, 12, 0.75)');
  fade.addColorStop(1, 'rgba(194, 65, 12, 0.08)');
  ctx.fillStyle = fade;
  ctx.beginPath();
  ctx.moveTo(size / 2, size / 2);
  ctx.arc(size / 2, size / 2, size / 2, (-120 * Math.PI) / 180, (-60 * Math.PI) / 180);
  ctx.fill();
  return ctx.getImageData(0, 0, size, size);
}

/** Text from the map is written with textContent, never as HTML: anyone can edit OpenStreetMap. */
function popupContent(camera: Camera): HTMLElement {
  const root = document.createElement('div');
  const line = (tag: string, text: string) => {
    const el = document.createElement(tag);
    el.textContent = text;
    root.append(el);
    return el;
  };
  line('strong', camera.brand);
  line('div', camera.operator ? `Run by ${camera.operator}` : 'Operator not recorded');
  line('div', describeDirections(camera.directions));
  if (camera.edited) line('div', `Map entry last edited ${camera.edited}`);
  const link = line('a', 'View on OpenStreetMap') as HTMLAnchorElement;
  link.href = `https://www.openstreetmap.org/${camera.ref}`;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return root;
}

export default function CameraMap({ cameras, viewKey, near, radiusMiles, selected, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  /** Counts style loads: changing the light or dark style removes every layer we added. */
  const [styleLoads, setStyleLoads] = useState(0);
  const [failed, setFailed] = useState(false);
  const dark = useDarkMode();
  const latest = useRef({ cameras, onSelect });
  latest.current = { cameras, onSelect };

  useEffect(() => {
    let instance: MapLibreMap;
    try {
      instance = new MapLibreMap({
        container: container.current!,
        style: document.body.classList.contains('dark-mode') ? STYLES.dark : STYLES.light,
        bounds: CALIFORNIA,
        fitBoundsOptions: { padding: 20 },
        dragRotate: false,
        pitchWithRotate: false,
      });
    } catch {
      setFailed(true);
      return;
    }
    instance.touchZoomRotate.disableRotation();
    instance.addControl(new NavigationControl({ showCompass: false }), 'top-right');

    instance.on('style.load', () => {
      const empty: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] };
      instance.addImage('wedge', wedgeImage(), { pixelRatio: 2 });
      instance.addSource('radius', { type: 'geojson', data: empty });
      instance.addSource('facings', { type: 'geojson', data: empty });
      instance.addSource('cameras', {
        type: 'geojson',
        data: empty,
        cluster: true,
        clusterMaxZoom: 12,
        clusterRadius: 48,
        attribution: 'Cameras © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      });
      instance.addLayer({
        id: 'radius',
        type: 'line',
        source: 'radius',
        paint: { 'line-color': OTHER, 'line-width': 2, 'line-dasharray': [2, 2] },
      });
      instance.addLayer({
        id: 'facings',
        type: 'symbol',
        source: 'facings',
        minzoom: 13,
        layout: {
          'icon-image': 'wedge',
          'icon-rotate': ['get', 'dir'],
          'icon-rotation-alignment': 'map',
          'icon-allow-overlap': true,
          'icon-ignore-placement': true,
          'icon-size': ['interpolate', ['linear'], ['zoom'], 13, 0.6, 17, 1.6],
        },
      });
      instance.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'cameras',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': FLOCK,
          'circle-opacity': 0.85,
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1.5,
          'circle-radius': ['step', ['get', 'point_count'], 14, 50, 18, 250, 23, 1000, 29],
        },
      });
      instance.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'cameras',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 12,
          'text-allow-overlap': true,
        },
        paint: { 'text-color': '#ffffff' },
      });
      instance.addLayer({
        id: 'camera',
        type: 'circle',
        source: 'cameras',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': ['case', ['get', 'flock'], FLOCK, OTHER],
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 4, 14, 7],
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 1.5,
        },
      });
      setStyleLoads((n) => n + 1);
    });

    instance.on('click', 'clusters', async (e) => {
      const feature = e.features?.[0];
      if (!feature) return;
      const source = instance.getSource('cameras') as GeoJSONSource;
      const zoom = await source.getClusterExpansionZoom(feature.properties.cluster_id);
      instance.easeTo({ center: (feature.geometry as GeoJSON.Point).coordinates as [number, number], zoom });
    });
    instance.on('click', 'camera', (e) => {
      const index = e.features?.[0]?.properties.i;
      if (index != null) latest.current.onSelect(latest.current.cameras[index]);
    });
    for (const layer of ['clusters', 'camera']) {
      instance.on('mouseenter', layer, () => (instance.getCanvas().style.cursor = 'pointer'));
      instance.on('mouseleave', layer, () => (instance.getCanvas().style.cursor = ''));
    }
    setMap(instance);
    return () => {
      instance.remove();
      setMap(null);
      setStyleLoads(0);
    };
  }, []);

  const appliedDark = useRef(document.body.classList.contains('dark-mode'));
  useEffect(() => {
    if (!map || appliedDark.current === dark) return;
    appliedDark.current = dark;
    map.setStyle(dark ? STYLES.dark : STYLES.light, { diff: false });
  }, [map, dark]);

  useEffect(() => {
    if (!map || !styleLoads) return;
    (map.getSource('cameras') as GeoJSONSource | undefined)?.setData(points(cameras));
    (map.getSource('facings') as GeoJSONSource | undefined)?.setData(facings(cameras));
  }, [map, styleLoads, cameras]);

  useEffect(() => {
    if (!map || !styleLoads) return;
    (map.getSource('radius') as GeoJSONSource | undefined)?.setData(circle(near, radiusMiles));
  }, [map, styleLoads, near, radiusMiles]);

  useEffect(() => {
    if (!map || !near) return;
    const marker = new Marker({ color: OTHER }).setLngLat([near.lng, near.lat]).addTo(map);
    return () => {
      marker.remove();
    };
  }, [map, near]);

  useEffect(() => {
    if (!map || !viewKey) return;
    const bounds = new LngLatBounds();
    if (near) {
      const ring = (circle(near, radiusMiles).features[0].geometry as GeoJSON.Polygon).coordinates[0];
      ring.forEach((p) => bounds.extend(p as [number, number]));
    } else if (viewKey === 'state') {
      bounds.extend([CALIFORNIA[0], CALIFORNIA[1]]).extend([CALIFORNIA[2], CALIFORNIA[3]]);
    } else {
      latest.current.cameras.forEach((c) => bounds.extend([c.lng, c.lat]));
    }
    if (!bounds.isEmpty()) map.fitBounds(bounds, { padding: 40, maxZoom: 15, duration: 600 });
    // viewKey stands for near and radiusMiles; the camera list alone must not move the map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, viewKey]);

  useEffect(() => {
    if (!map || !selected) return;
    const popup = new Popup({ offset: 10, maxWidth: '260px' })
      .setLngLat([selected.lng, selected.lat])
      .setDOMContent(popupContent(selected))
      .addTo(map);
    popup.on('close', () => latest.current.onSelect(null));
    map.easeTo({ center: [selected.lng, selected.lat], zoom: Math.max(map.getZoom(), 15) });
    return () => {
      popup.remove();
    };
  }, [map, selected]);

  if (failed) {
    return <div className="cam-map cam-map--failed">This browser could not start the map. The list still works.</div>;
  }
  return <div className="cam-map" ref={container} role="region" aria-label="Map of license-plate cameras" />;
}
