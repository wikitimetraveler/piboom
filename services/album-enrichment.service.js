/**
 * Album & Band Discovery enrichment service.
 * Enriches Postgres `records`, `artists`, and `artist_members` using MusicBrainz,
 * Wikimedia/Wikipedia, and free geocoding.
 */
import { getPool } from './database.service.js';
import { mbGet } from './musicbrainz.service.js';
import { parseBandMembersFromRelations } from './music-graph-musicbrainz.service.js';
import {
  enrichMemberBirthDatesFromMusicBrainz,
  formatMusicBrainzDate,
  isMissingArtistField
} from './music-research-musicbrainz.service.js';
import { wikimediaApiGet } from './music-research-wikimedia.service.js';
import { geocodeAddressFree } from './free-geocoding.service.js';

const geocodeCache = new Map();

const COUNTRY_ONLY_NAMES = new Set([
  'united states',
  'usa',
  'u.s.',
  'u.s.a.',
  'united kingdom',
  'uk',
  'england',
  'scotland',
  'wales',
  'canada',
  'australia',
  'germany',
  'france'
]);

const MONTH_PREFIX_RE = /^(january|february|march|april|may|june|july|august|september|october|november|december)\b/i;

/**
 * Geocode a place string once per process, returning { lat, lng } or null.
 * Skips bare country names so pins don't land on arbitrary country centroids.
 * @param {string} place
 * @returns {Promise<{ lat: number, lng: number } | null>}
 */
async function geocodePlaceCached(place) {
  const key = String(place || '').trim();
  if (!key || key === 'Unknown' || key === 'Not specified') return null;
  if (COUNTRY_ONLY_NAMES.has(key.toLowerCase())) return null;
  if (geocodeCache.has(key)) return geocodeCache.get(key);

  try {
    const res = await geocodeAddressFree(key);
    const coords =
      res && Number.isFinite(Number(res.latitude)) && Number.isFinite(Number(res.longitude))
        ? { lat: Number(res.latitude), lng: Number(res.longitude) }
        : null;
    geocodeCache.set(key, coords);
    return coords;
  } catch (err) {
    console.warn(`Geocoding failed for "${key}":`, err.message);
    geocodeCache.set(key, null);
    return null;
  }
}

export function clearEnrichmentCachesForTests() {
  geocodeCache.clear();
}

function normalizeYear(val) {
  if (!val) return null;
  const m = String(val).match(/\b(1[6-9]\d{2}|20\d{2})\b/);
  return m ? m[1] : null;
}

/**
 * Extract recording studio/city/country from MusicBrainz release relations.
 * @param {object} releaseDetail
 */
export function extractRecordingPlaceFromRelease(releaseDetail) {
  const relations = [
    ...(releaseDetail?.relations || []),
    ...((releaseDetail?.media || []).flatMap((m) =>
      (m.tracks || []).flatMap((t) => t.recording?.relations || [])
    ))
  ];

  for (const rel of relations) {
    const type = String(rel?.type || '').toLowerCase();
    if (!rel?.place && !type.includes('record')) continue;
    const place = rel.place;
    if (!place?.name) continue;

    const areaName = place.area?.name || '';
    const coords = place.coordinates;
    return {
      studio: place.name,
      city: areaName || null,
      country: place.area?.['iso-3166-1-codes']?.[0] || null,
      lat: coords?.latitude != null ? Number(coords.latitude) : null,
      lng: coords?.longitude != null ? Number(coords.longitude) : null
    };
  }
  return null;
}

/**
 * Extract producers/engineers and tracklist from a MusicBrainz release payload.
 */
export function extractProducersAndTracks(releaseDetail) {
  const producers = new Set();
  for (const rel of releaseDetail?.relations || []) {
    const t = String(rel?.type || '').toLowerCase();
    if ((t.includes('producer') || t.includes('engineer')) && rel.artist?.name) {
      producers.add(rel.artist.name);
    }
  }

  const tracks = [];
  for (const medium of releaseDetail?.media || []) {
    for (const tr of medium.tracks || []) {
      tracks.push({
        position: tr.number || tr.position || tracks.length + 1,
        title: tr.title || tr.recording?.title || 'Untitled',
        lengthMs: tr.length || tr.recording?.length || null
      });
      for (const rel of tr.recording?.relations || []) {
        const t = String(rel?.type || '').toLowerCase();
        if (t.includes('producer') && rel.artist?.name) {
          producers.add(rel.artist.name);
        }
      }
    }
  }

  return {
    producers: Array.from(producers).slice(0, 12),
    tracks: tracks.slice(0, 60)
  };
}

/**
 * Extract a "Recorded at ..." studio/city hint from Wikipedia summary/extract text.
 * Rejects month/year dates like "February 1970".
 * @param {string} text
 * @returns {{ studio: string|null, city: string|null } | null}
 */
export function parseRecordingLocationFromText(text) {
  if (!text) return null;
  const m = String(text).match(
    /\brecorded(?:\s+primarily|\s+mostly|\s+largely)?\s+at\s+([A-Z][A-Za-z0-9'&.\- ]{2,55})(?:,\s*([A-Z][A-Za-z.\- ]{2,40}))?/i
  );
  if (!m) return null;
  const rawPlace = m[1].replace(/\b(in|on|between|from|during|with|and)\b.*$/i, '').trim();
  const city = m[2] ? m[2].replace(/\b(in|on|between|from|during|and)\b.*$/i, '').trim() : null;
  if (!rawPlace || MONTH_PREFIX_RE.test(rawPlace) || /^\d/.test(rawPlace)) return null;
  return { studio: rawPlace, city };
}

/**
 * Parse `| studio = ...` from Wikipedia infobox wikitext.
 */
export function parseStudioFromWikitext(wikitext) {
  if (!wikitext) return null;
  const m = String(wikitext).match(/^\|\s*studio\s*=\s*(.+)$/im);
  if (!m) return null;
  let val = m[1]
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/<ref[^>]*\/>/gi, '')
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/''+/g, '')
    .split(/<br\s*\/?>|;|\n/i)[0]
    .replace(/^\*+\s*/, '')
    .trim();
  if (!val || MONTH_PREFIX_RE.test(val) || /^\d/.test(val)) return null;
  const parts = val.split(',').map((s) => s.trim()).filter(Boolean);
  return {
    studio: parts[0] || val,
    city: parts.length > 1 ? parts.slice(1).join(', ') : null
  };
}

async function fetchWikipediaStudioFromInfobox(pageTitle) {
  if (!pageTitle) return null;
  try {
    const res = await wikimediaApiGet('https://en.wikipedia.org/w/api.php', {
      params: {
        action: 'query',
        prop: 'revisions',
        rvprop: 'content',
        rvsection: 0,
        titles: pageTitle,
        format: 'json',
        formatversion: 2
      }
    });
    const content = res?.data?.query?.pages?.[0]?.revisions?.[0]?.content;
    return parseStudioFromWikitext(content);
  } catch {
    return null;
  }
}

async function fetchWikipediaSummary(title) {
  if (!title) return null;
  try {
    const slug = encodeURIComponent(String(title).trim().replace(/\s+/g, '_'));
    const res = await wikimediaApiGet(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`
    );
    if (res?.data?.type === 'disambiguation') return null;
    return {
      title: res.data?.title || title,
      extract: res.data?.extract || '',
      url: res.data?.content_urls?.desktop?.page || null
    };
  } catch {
    return null;
  }
}

async function fetchArtistEnrichment(artistName) {
  let hit = null;
  let detailed = null;
  try {
    const searchRes = await mbGet('/artist', { query: artistName, limit: 1 });
    hit = searchRes.data?.artists?.[0] || null;
    if (hit?.id) {
      const detailRes = await mbGet(`/artist/${hit.id}`, { inc: 'artist-rels+url-rels' });
      detailed = detailRes.data || hit;
    }
  } catch (err) {
    console.warn(`MusicBrainz artist lookup fallback for "${artistName}":`, err.message);
  }

  const wiki = await fetchWikipediaSummary(detailed?.name || artistName);
  if (!detailed) {
    if (!wiki) return null;
    return {
      name: artistName,
      mbid: null,
      type: 'Unknown',
      formedYear: null,
      birthDate: null,
      birthPlace: null,
      country: null,
      latitude: null,
      longitude: null,
      bio: wiki.extract || null,
      wikipediaUrl: wiki.url || null,
      members: []
    };
  }

  const birthPlace =
    detailed['begin-area']?.name || detailed.area?.name || hit?.['begin-area']?.name || hit?.area?.name || null;
  const birthDate = formatMusicBrainzDate(detailed['life-span']?.begin || hit?.['life-span']?.begin);
  const originCoords = birthPlace ? await geocodePlaceCached(birthPlace) : null;

  const rawMembers = parseBandMembersFromRelations(detailed);
  const membersWithDates = await enrichMemberBirthDatesFromMusicBrainz(rawMembers);

  const members = [];
  for (const m of membersWithDates) {
    const place = isMissingArtistField(m.birthPlace) ? null : m.birthPlace;
    const coords = place ? await geocodePlaceCached(place) : null;
    members.push({
      name: m.name,
      mbid: m.mbid || null,
      instrument: m.instrument || null,
      birthDate: isMissingArtistField(m.birthDate) ? null : m.birthDate,
      birthPlace: place,
      latitude: coords?.lat ?? null,
      longitude: coords?.lng ?? null,
      beginYear: normalizeYear(m.begin),
      endYear: normalizeYear(m.end)
    });
  }

  return {
    name: detailed.name || artistName,
    mbid: detailed.id,
    type: detailed.type || 'Unknown',
    formedYear: normalizeYear(birthDate),
    birthDate: isMissingArtistField(birthDate) ? null : birthDate,
    birthPlace: isMissingArtistField(birthPlace) ? null : birthPlace,
    country: detailed.country || detailed.area?.['iso-3166-1-codes']?.[0] || null,
    latitude: originCoords?.lat ?? null,
    longitude: originCoords?.lng ?? null,
    bio: wiki?.extract || null,
    wikipediaUrl: wiki?.url || null,
    members
  };
}

async function fetchAlbumEnrichment(artistName, albumTitle, existingMbid = null) {
  let releaseId = existingMbid || null;
  let releaseDate = null;
  let label = null;
  let releaseDetail = null;

  if (!releaseId) {
    try {
      const q = `release:"${albumTitle}" AND artist:"${artistName}"`;
      const searchRes = await mbGet('/release', { query: q, limit: 3 });
      const releases = searchRes.data?.releases || [];
      const best =
        releases.find((r) => r['label-info']?.length && r.date) ||
        releases[0] ||
        null;
      if (best) {
        releaseId = best.id;
        releaseDate = best.date || null;
        label = best['label-info']?.[0]?.label?.name || null;
      }
    } catch (err) {
      console.warn(`MusicBrainz release search failed for "${albumTitle}":`, err.message);
    }
  }

  if (releaseId) {
    try {
      const det = await mbGet(`/release/${releaseId}`, {
        inc: 'artist-rels+place-rels+labels+recordings'
      });
      releaseDetail = det.data;
      releaseDate = releaseDetail?.date || releaseDate;
      label = releaseDetail?.['label-info']?.[0]?.label?.name || label;
    } catch (err) {
      console.warn(`MusicBrainz release detail failed for ${releaseId}:`, err.message);
    }
  }

  let recording = extractRecordingPlaceFromRelease(releaseDetail);
  const { producers, tracks } = extractProducersAndTracks(releaseDetail);

  let wiki = await fetchWikipediaSummary(`${albumTitle} (${artistName} album)`);
  if (!wiki) {
    wiki = await fetchWikipediaSummary(`${albumTitle} (album)`);
  }
  if (!wiki) {
    wiki = await fetchWikipediaSummary(albumTitle);
  }

  if (!recording && wiki?.title) {
    const infoboxStudio = await fetchWikipediaStudioFromInfobox(wiki.title);
    if (infoboxStudio) {
      recording = {
        studio: infoboxStudio.studio,
        city: infoboxStudio.city,
        country: null,
        lat: null,
        lng: null
      };
    }
  }

  if (!recording && wiki?.extract) {
    const parsed = parseRecordingLocationFromText(wiki.extract);
    if (parsed) {
      recording = {
        studio: parsed.studio,
        city: parsed.city,
        country: null,
        lat: null,
        lng: null
      };
    }
  }

  if (recording && (recording.lat == null || recording.lng == null)) {
    const query = [recording.studio, recording.city, recording.country].filter(Boolean).join(', ');
    const coords = (await geocodePlaceCached(query)) || (recording.city ? await geocodePlaceCached(recording.city) : null);
    if (coords) {
      recording.lat = coords.lat;
      recording.lng = coords.lng;
    }
  }

  return {
    musicbrainzId: releaseId,
    releaseDate,
    label,
    recording,
    producers,
    tracks,
    wikipediaUrl: wiki?.url || null,
    summary: wiki?.extract || null
  };
}

async function upsertArtistAndMembers(pool, artistData) {
  if (!artistData?.name) return null;
  const artistRes = await pool.query(
    `INSERT INTO artists (name, mbid, formed_year, country, bio, birth_date, birth_place, latitude, longitude, wikipedia_url, enriched_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
     ON CONFLICT (name) DO UPDATE SET
       mbid = COALESCE(EXCLUDED.mbid, artists.mbid),
       formed_year = COALESCE(EXCLUDED.formed_year, artists.formed_year),
       country = COALESCE(EXCLUDED.country, artists.country),
       bio = COALESCE(EXCLUDED.bio, artists.bio),
       birth_date = COALESCE(EXCLUDED.birth_date, artists.birth_date),
       birth_place = COALESCE(EXCLUDED.birth_place, artists.birth_place),
       latitude = COALESCE(EXCLUDED.latitude, artists.latitude),
       longitude = COALESCE(EXCLUDED.longitude, artists.longitude),
       wikipedia_url = COALESCE(EXCLUDED.wikipedia_url, artists.wikipedia_url),
       enriched_at = NOW(),
       updated_at = NOW()
     RETURNING id`,
    [
      artistData.name,
      artistData.mbid,
      artistData.formedYear ? parseInt(artistData.formedYear, 10) : null,
      artistData.country,
      artistData.bio,
      artistData.birthDate,
      artistData.birthPlace,
      artistData.latitude,
      artistData.longitude,
      artistData.wikipediaUrl
    ]
  );

  const artistId = artistRes.rows[0].id;
  for (const m of artistData.members || []) {
    await pool.query(
      `INSERT INTO artist_members (
         artist_id, name, mbid, instrument, birth_date, birth_place,
         latitude, longitude, begin_year, end_year, source, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'musicbrainz',NOW())
       ON CONFLICT (artist_id, lower(name)) DO UPDATE SET
         mbid = COALESCE(EXCLUDED.mbid, artist_members.mbid),
         instrument = COALESCE(EXCLUDED.instrument, artist_members.instrument),
         birth_date = COALESCE(EXCLUDED.birth_date, artist_members.birth_date),
         birth_place = COALESCE(EXCLUDED.birth_place, artist_members.birth_place),
         latitude = COALESCE(EXCLUDED.latitude, artist_members.latitude),
         longitude = COALESCE(EXCLUDED.longitude, artist_members.longitude),
         begin_year = COALESCE(EXCLUDED.begin_year, artist_members.begin_year),
         end_year = COALESCE(EXCLUDED.end_year, artist_members.end_year),
         updated_at = NOW()`,
      [
        artistId,
        m.name,
        m.mbid,
        m.instrument,
        m.birthDate,
        m.birthPlace,
        m.latitude,
        m.longitude,
        m.beginYear,
        m.endYear
      ]
    );
  }
  return artistId;
}

/**
 * Enrich a single `records` row by ID.
 * @param {number} recordId
 * @param {{ dryRun?: boolean, force?: boolean, artistCache?: Map }} [options]
 */
export async function enrichRecordById(recordId, options = {}) {
  const pool = getPool();
  if (!pool) throw new Error('Database not available');

  const recRes = await pool.query('SELECT * FROM records WHERE id = $1', [recordId]);
  const record = recRes.rows[0];
  if (!record) throw new Error(`Record ${recordId} not found`);

  if (!options.force && record.enrichment_status === 'enriched') {
    return { recordId, status: 'skipped', reason: 'already_enriched' };
  }

  const artistKey = String(record.artist || '').trim().toLowerCase();
  let artistData = options.artistCache?.get(artistKey) || null;
  if (!artistData) {
    artistData = await fetchArtistEnrichment(record.artist);
    if (artistData && options.artistCache) {
      options.artistCache.set(artistKey, artistData);
    }
  }

  const albumData = await fetchAlbumEnrichment(
    record.artist,
    record.album,
    record.musicbrainz_id
  );

  const hasMembers = (artistData?.members?.length || 0) > 0;
  const hasStudio = Boolean(albumData?.recording?.studio || albumData?.recording?.city);
  const status = !artistData && !albumData?.musicbrainzId
    ? 'not_found'
    : hasMembers && hasStudio
      ? 'enriched'
      : 'partial';

  if (options.dryRun) {
    return {
      recordId,
      artist: record.artist,
      album: record.album,
      status,
      dryRun: true,
      artistMatched: Boolean(artistData),
      memberCount: artistData?.members?.length || 0,
      membersWithCoords: (artistData?.members || []).filter((m) => m.latitude != null).length,
      recordingStudio: albumData?.recording?.studio || null,
      recordingCity: albumData?.recording?.city || null,
      recordingCoords: albumData?.recording?.lat != null,
      trackCount: albumData?.tracks?.length || 0
    };
  }

  if (artistData) {
    await upsertArtistAndMembers(pool, artistData);
  }

  await pool.query(
    `UPDATE records SET
       musicbrainz_id = COALESCE(records.musicbrainz_id, $2),
       label = COALESCE(NULLIF(records.label, ''), $3),
       release_date = COALESCE($4, records.release_date),
       recording_studio = COALESCE($5, records.recording_studio),
       recording_city = COALESCE($6, records.recording_city),
       recording_country = COALESCE($7, records.recording_country),
       recording_latitude = COALESCE($8, records.recording_latitude),
       recording_longitude = COALESCE($9, records.recording_longitude),
       producers_json = CASE WHEN jsonb_array_length($10::jsonb) > 0 THEN $10::jsonb ELSE records.producers_json END,
       tracklist_json = CASE WHEN jsonb_array_length($11::jsonb) > 0 THEN $11::jsonb ELSE records.tracklist_json END,
       wikipedia_url = COALESCE($12, records.wikipedia_url),
       enriched_summary = COALESCE($13, records.enriched_summary),
       enrichment_status = $14,
       enrichment_source = 'musicbrainz+wikimedia',
       enriched_at = NOW(),
       updated_date = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [
      recordId,
      albumData?.musicbrainzId || null,
      albumData?.label || null,
      albumData?.releaseDate || null,
      albumData?.recording?.studio || null,
      albumData?.recording?.city || null,
      albumData?.recording?.country || null,
      albumData?.recording?.lat ?? null,
      albumData?.recording?.lng ?? null,
      JSON.stringify(albumData?.producers || []),
      JSON.stringify(albumData?.tracks || []),
      albumData?.wikipediaUrl || null,
      albumData?.summary || null,
      status
    ]
  );

  return {
    recordId,
    artist: record.artist,
    album: record.album,
    status,
    memberCount: artistData?.members?.length || 0,
    recordingStudio: albumData?.recording?.studio || null,
    trackCount: albumData?.tracks?.length || 0
  };
}

/**
 * Cycle through existing `records` rows and enrich them.
 */
export async function enrichAllRecords(options = {}) {
  const pool = getPool();
  if (!pool) throw new Error('Database not available');

  const conditions = [];
  const params = [];
  if (options.userId) {
    params.push(options.userId);
    conditions.push(`user_id = $${params.length}`);
  }
  if (options.artist) {
    params.push(`%${options.artist}%`);
    conditions.push(`artist ILIKE $${params.length}`);
  }
  if (!options.force) {
    conditions.push(`(enrichment_status IS NULL OR enrichment_status <> 'enriched')`);
  }

  let sql = `SELECT id, artist, album FROM records`;
  if (conditions.length) sql += ` WHERE ${conditions.join(' AND ')}`;
  sql += ` ORDER BY id ASC`;
  if (options.limit && Number.isFinite(Number(options.limit))) {
    params.push(Number(options.limit));
    sql += ` LIMIT $${params.length}`;
  }

  const rowsRes = await pool.query(sql, params);
  const artistCache = new Map();
  const results = [];

  for (const row of rowsRes.rows) {
    try {
      const r = await enrichRecordById(row.id, {
        dryRun: Boolean(options.dryRun),
        force: Boolean(options.force),
        artistCache
      });
      results.push(r);
      if (options.onProgress) options.onProgress(r);
    } catch (err) {
      const fail = {
        recordId: row.id,
        artist: row.artist,
        album: row.album,
        status: 'error',
        error: err.message
      };
      results.push(fail);
      if (options.onProgress) options.onProgress(fail);
    }
  }

  return {
    total: rowsRes.rows.length,
    enriched: results.filter((r) => r.status === 'enriched').length,
    partial: results.filter((r) => r.status === 'partial').length,
    notFound: results.filter((r) => r.status === 'not_found').length,
    errors: results.filter((r) => r.status === 'error').length,
    results
  };
}

/**
 * Fetch full Band Discovery payload for one record from Postgres.
 */
export async function getAlbumDiscoveryPayload(recordId) {
  const pool = getPool();
  if (!pool) throw new Error('Database not available');

  const recRes = await pool.query('SELECT * FROM records WHERE id = $1', [recordId]);
  const record = recRes.rows[0];
  if (!record) return null;

  const artistRes = await pool.query(
    'SELECT * FROM artists WHERE lower(name) = lower($1) LIMIT 1',
    [record.artist]
  );
  const artist = artistRes.rows[0] || null;

  let members = [];
  if (artist) {
    const memRes = await pool.query(
      `SELECT id, name, mbid, instrument, birth_date, birth_place,
              latitude, longitude, begin_year, end_year, wikipedia_url
       FROM artist_members
       WHERE artist_id = $1
       ORDER BY begin_year ASC NULLS LAST, name ASC`,
      [artist.id]
    );
    members = memRes.rows;
  }

  return {
    record: {
      id: record.id,
      user_id: record.user_id,
      artist: record.artist,
      album: record.album,
      year: record.year,
      release_date: record.release_date,
      genre: record.genre,
      label: record.label,
      cover_url: record.cover_url,
      musicbrainz_id: record.musicbrainz_id,
      recording_studio: record.recording_studio,
      recording_city: record.recording_city,
      recording_country: record.recording_country,
      recording_latitude: record.recording_latitude,
      recording_longitude: record.recording_longitude,
      producers: Array.isArray(record.producers_json) ? record.producers_json : [],
      tracklist: Array.isArray(record.tracklist_json) ? record.tracklist_json : [],
      wikipedia_url: record.wikipedia_url,
      enriched_summary: record.enriched_summary,
      enrichment_status: record.enrichment_status,
      enriched_at: record.enriched_at,
      discovery_latitude: record.latitude,
      discovery_longitude: record.longitude,
      discovery_label: record.location_label
    },
    artist: artist
      ? {
          id: artist.id,
          name: artist.name,
          mbid: artist.mbid,
          formed_year: artist.formed_year,
          country: artist.country,
          birth_date: artist.birth_date,
          birth_place: artist.birth_place,
          latitude: artist.latitude,
          longitude: artist.longitude,
          bio: artist.bio,
          wikipedia_url: artist.wikipedia_url
        }
      : null,
    members
  };
}
