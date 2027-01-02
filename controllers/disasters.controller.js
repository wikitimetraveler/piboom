/**
 * Development work by David Lane
 */
import crypto from 'node:crypto';
import { getPool } from '../services/database.service.js';
import {
  initDisastersSchema,
  upsertDisasters,
  normalizeFemaV2ToUnified,
  ingestFema,
  ingestFirmsNrt,
  ingestUsgsQuakes,
  ingestNwsCap,
  ingestNhc,
  ingestCaFireCameras,
  backfillDisasterGeocodes,
  pruneOldDisasters,
  getDisasterIngestStatus,
} from '../services/disasters.service.js';
import {
  ingestHazardWebcams,
  getHazardWebcamById,
  getHazardWebcamStats,
  resolveUsgsNimsLatestImage,
  resolveUsgsVolcanoLatestImage,
  resolveFaaWeatherCamLatestImage,
} from '../services/hazard-webcam-ingest.service.js';
import { geocodeCountyStateWithCache } from '../services/geocoding-cache.service.js';
import { geocodeAddressFree } from '../services/free-geocoding.service.js';
import { refreshDisasterImpactGraphFromCurrentData } from '../services/disaster-impact-graph.service.js';
import { syncGovernorDeclarationsFromOpenFema } from '../services/governor-declarations.service.js';
import { getAllLoans } from '../services/loan-pipeline.service.js';
import { batchAnalyzeRisk } from '../services/disaster-risk.service.js';
import {
  resolveCamerasNearPoint,
  resolveDisastersNearPoint,
  resolveLoansNearPoint
} from '../services/disaster-spatial.service.js';
import { buildDailyBriefing } from '../services/disaster-daily-briefing.service.js';
import { crawlDisasterWeb } from '../services/disaster-web-crawler.service.js';
import { analyzePropertySpreadsheet } from '../services/disaster-spreadsheet.service.js';
import {
  listActiveHurricanes,
  predictHurricaneImpact,
  analyzeHurricaneSpreadsheet,
  getSampleHurricaneTape,
  DECLARATION_DISCLAIMER,
} from '../services/hurricane-tracker.service.js';
import {
  buildDisasterLiveCacheKey,
  checkDisasterLiveRateLimit,
  getDisasterLiveCache,
  getRequestIp,
  setDisasterLiveCache,
} from '../lib/disaster-live-endpoint-guard.js';
import {
  isExcludedLenderState,
  sqlExcludeLenderStates,
} from '../lib/lender-footprint.js';
import { safeErrorDetails } from '../lib/disaster-http.js';
import { hasFinanceWriteSession } from '../lib/finance-session.js';
import { getBearerToken, isLocalDisasterRefreshRequest } from '../lib/disaster-refresh-auth.js';

// Ensure schema on startup (best-effort)
initDisastersSchema().catch(() => {});

/** US state FIPS codes (first 2 digits of county_fips) — Alaska (02) omitted from mortgage footprint */
const US_STATE_FIPS = ['01','04','05','06','08','09','10','11','12','13','15','16','17','18','19','20','21','22','23','24','25','26','27','28','29','30','31','32','33','34','35','36','37','38','39','40','41','42','44','45','46','47','48','49','50','51','53','54','55','56','60','66','69','72','78'];
/** US state abbreviations - for records with county_fips=00000 (FIPS lookup failed). Alaska excluded (no loans). */
const US_STATE_ABBR = ['AL','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','AS','GU','MP','PR','VI'];

const MAX_SPREADSHEET_PROPERTIES = 500;
const MAX_REFRESH_JOBS = 20;
const SNAPSHOT_CACHE_TTL_MS = 60_000;
const SNAPSHOT_CACHE_MAX = 500;

let refreshInProgress = false;
let cameraRefreshInProgress = false;
/** @type {Map<string, object>} */
const refreshJobs = new Map();
/** @type {string|null} */
let activeRefreshJobId = null;
/** @type {string|null} */
let latestRefreshJobId = null;
/** @type {Map<number, { expiresAt: number, data: object }>} */
const cameraSnapshotCache = new Map();

function canTriggerGeocodeOnGet(req) {
  const safeReq = { headers: req?.headers || {}, ip: req?.ip || '' };
  if (hasFinanceWriteSession(safeReq)) return true;
  if (isLocalDisasterRefreshRequest(safeReq)) return true;
  const configuredToken = String(process.env.DISASTER_REFRESH_TOKEN || '').trim();
  const providedToken = String(safeReq.headers['x-disaster-refresh-token'] || getBearerToken(safeReq) || '').trim();
  if (configuredToken && providedToken && providedToken.length === configuredToken.length) {
    return crypto.timingSafeEqual(Buffer.from(providedToken), Buffer.from(configuredToken));
  }
  return false;
}

function storeRefreshJob(job) {
  refreshJobs.set(job.id, job);
  latestRefreshJobId = job.id;
  if (refreshJobs.size > MAX_REFRESH_JOBS) {
    const oldestKey = refreshJobs.keys().next().value;
    if (oldestKey && oldestKey !== activeRefreshJobId) {
      refreshJobs.delete(oldestKey);
    }
  }
}

function setCachedSnapshot(id, data) {
  const now = Date.now();
  if (cameraSnapshotCache.size >= SNAPSHOT_CACHE_MAX) {
    for (const [k, v] of cameraSnapshotCache.entries()) {
      if (now > v.expiresAt) cameraSnapshotCache.delete(k);
    }
    if (cameraSnapshotCache.size >= SNAPSHOT_CACHE_MAX) {
      const oldestKey = cameraSnapshotCache.keys().next().value;
      if (oldestKey !== undefined) cameraSnapshotCache.delete(oldestKey);
    }
  }
  cameraSnapshotCache.set(id, { expiresAt: now + SNAPSHOT_CACHE_TTL_MS, data });
}

function csvEscapeCell(value) {
  let str = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildDisasterFilterSql(query = {}) {
  const { state, county, source, sources, event, since, usOnly } = query;
  const clauses = [];
  const values = [];
  const filterUsOnly = usOnly !== 'false' && usOnly !== '0';
  if (filterUsOnly) {
    const fipsList = US_STATE_FIPS.map((f) => `'${f}'`).join(',');
    const abbrList = US_STATE_ABBR.map((a) => `'${a}'`).join(',');
    clauses.push(`(LEFT(county_fips, 2) IN (${fipsList}) OR (UPPER(TRIM(COALESCE(state_abbr,''))) IN (${abbrList})))`);
  }
  clauses.push(sqlExcludeLenderStates({ stateCol: 'state_abbr', fipsCol: 'county_fips' }));
  if (state) {
    values.push(state);
    clauses.push(`UPPER(TRIM(state_abbr)) = UPPER($${values.length})`);
  }
  if (county) {
    values.push(`%${county}%`);
    clauses.push(`county_name ILIKE $${values.length}`);
  }
  const rawSourceParam = sources || source;
  let normalizedSources = [];
  if (rawSourceParam) {
    normalizedSources = String(rawSourceParam)
      .split(',')
      .map((s) => s.toLowerCase().trim())
      .filter(Boolean);
    if (normalizedSources.length === 1) {
      values.push(normalizedSources[0]);
      clauses.push(`source = $${values.length}`);
    } else if (normalizedSources.length > 1) {
      values.push(normalizedSources);
      clauses.push(`source = ANY($${values.length}::text[])`);
    }
  }
  if (event) {
    values.push(event);
    clauses.push(`event_type = $${values.length}`);
  }
  if (since) {
    values.push(since);
    clauses.push(`start_time >= $${values.length}`);
  }
  return {
    clauses,
    values,
    where: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '',
    normalizedSources,
  };
}

export async function listDisasters(req, res) {
  try {
    const { state, county, source, sources, event, since, usOnly } = req.query;
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    const DEFAULT_LIMIT = 1000;
    const MAX_LIMIT = 5000;
    const parsedLimit = parseInt(req.query.limit, 10);
    const parsedOffset = parseInt(req.query.offset, 10);
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, MAX_LIMIT)
      : DEFAULT_LIMIT;
    const offset = Number.isFinite(parsedOffset) && parsedOffset >= 0 ? parsedOffset : 0;

    if (isExcludedLenderState(state)) {
      return res.json({
        success: true,
        data: {
          disasters: [],
          pagination: { total: 0, limit, offset, hasMore: false },
          excluded: true,
          reason: 'State is outside the lending footprint (no loans originated there).',
        },
      });
    }

    const clauses = [];
    const values = [];
    // Default: US-only (excludes international e.g. USGS Tibet earthquakes)
    // Include: county_fips starts with US state FIPS, OR state_abbr is a US state (relaxed for records with odd county_fips)
    const filterUsOnly = usOnly !== 'false' && usOnly !== '0';
    if (filterUsOnly) {
      const fipsList = US_STATE_FIPS.map(f => `'${f}'`).join(',');
      const abbrList = US_STATE_ABBR.map(a => `'${a}'`).join(',');
      clauses.push(`(LEFT(county_fips, 2) IN (${fipsList}) OR (UPPER(TRIM(COALESCE(state_abbr,''))) IN (${abbrList})))`);
    }
    // Always hide out-of-footprint states (Alaska) even when usOnly=false or state omitted.
    clauses.push(sqlExcludeLenderStates({ stateCol: 'state_abbr', fipsCol: 'county_fips' }));
    if (state) { values.push(state); clauses.push(`UPPER(TRIM(state_abbr)) = UPPER($${values.length})`); }
    if (county) { values.push(county); clauses.push(`county_name ILIKE $${values.length}`); values[values.length-1] = `%${county}%`; }
    const rawSourceParam = sources || source;
    let normalizedSources = [];
    if (rawSourceParam) {
      normalizedSources = String(rawSourceParam)
        .split(',')
        .map((s) => s.toLowerCase().trim())
        .filter(Boolean);
      if (normalizedSources.length === 1) {
        values.push(normalizedSources[0]);
        clauses.push(`source = $${values.length}`);
        console.log(`📊 Source filter: "${rawSourceParam}" → normalized to "${normalizedSources[0]}"`);
      } else if (normalizedSources.length > 1) {
        values.push(normalizedSources);
        clauses.push(`source = ANY($${values.length}::text[])`);
        console.log(`📊 Batched source filter: [${normalizedSources.join(', ')}]`);
      }
    }
    if (event) { values.push(event); clauses.push(`event_type = $${values.length}`); }
    if (since) { values.push(since); clauses.push(`start_time >= $${values.length}`); }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const countSql = `SELECT COUNT(*)::int AS total FROM disasters ${where}`;
    const countRes = await pool.query(countSql, values);
    const totalCount = countRes.rows[0]?.total || 0;
    let rows;
    if (normalizedSources.length > 1 && offset === 0) {
      // Per-source cap so one high-volume feed (e.g. NWS/FIRMS) does not starve FEMA/USGS/NHC
      const sql = `
        SELECT * FROM (
          SELECT *, ROW_NUMBER() OVER (PARTITION BY source ORDER BY start_time DESC) AS _rn
          FROM disasters ${where}
        ) sub
        WHERE _rn <= $${values.length + 1}
        ORDER BY start_time DESC
      `;
      const queryValues = values.concat([limit]);
      console.log('📊 Querying batched disasters:', sql.replace(/\s+/g, ' ').trim(), 'Values:', queryValues);
      rows = (await pool.query(sql, queryValues)).rows.map(({ _rn, ...rest }) => rest);
    } else {
      const sql = `SELECT * FROM disasters ${where} ORDER BY start_time DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`;
      const queryValues = values.concat([limit, offset]);
      console.log('📊 Querying disasters:', sql, 'Values:', queryValues);
      rows = (await pool.query(sql, queryValues)).rows;
    }

    // Optional: geocode rows missing lat/lng but with county+state (authorized callers only to prevent abuse)
    const doGeocode = (req.query.geocode === 'true' || req.query.geocode === '1') && canTriggerGeocodeOnGet(req);
    if (doGeocode && rows.length > 0) {
      const needsGeocode = (r) => {
        const hasCoords = (r.lat != null && r.lng != null && !isNaN(parseFloat(r.lat)) && !isNaN(parseFloat(r.lng)));
        const hasLocation = (r.county_name || '').trim() && (r.state_abbr || '').trim();
        return !hasCoords && hasLocation;
      };
      const toGeocode = rows.filter(needsGeocode);
      const uniqueKeys = new Set();
      const coordCache = new Map();
      const maxGeocodes = 40;
      let geocodeCount = 0;

      for (const r of toGeocode) {
        if (geocodeCount >= maxGeocodes) break;
        const county = (r.county_name || '').replace(/\s*County$/i, '').trim();
        const state = (r.state_abbr || '').trim().toUpperCase();
        if (!county || !state) continue;
        const key = `${county}|${state}`;
        if (uniqueKeys.has(key)) continue;
        uniqueKeys.add(key);

        try {
          const coords = await geocodeCountyStateWithCache(county, state);
          if (coords?.latitude != null && coords?.longitude != null) {
            coordCache.set(key, { lat: coords.latitude, lng: coords.longitude });
            geocodeCount++;
            if (!coords?.cached) {
              await new Promise(resolve => setTimeout(resolve, 1100));
              await pool.query(
                `UPDATE disasters SET lat = $1, lng = $2 WHERE LOWER(REPLACE(COALESCE(county_name,''), ' County', '')) = $3 AND UPPER(TRIM(COALESCE(state_abbr,''))) = $4 AND (lat IS NULL OR lng IS NULL)`,
                [coords.latitude, coords.longitude, county.toLowerCase(), state]
              );
            }
          }
        } catch (e) {
          console.warn(`⚠️  Geocode failed for ${county}, ${state}:`, e.message);
        }
      }

      rows = rows.map(r => {
        if (needsGeocode(r)) {
          const county = (r.county_name || '').replace(/\s*County$/i, '').trim();
          const state = (r.state_abbr || '').trim().toUpperCase();
          const key = `${county}|${state}`;
          const coords = coordCache.get(key);
          if (coords) {
            return { ...r, lat: coords.lat, lng: coords.lng };
          }
        }
        return r;
      });
      if (geocodeCount > 0) {
        console.log(`📍 Geocoded ${geocodeCount} unique county/state locations for map display`);
      }
    }

    // Debug: Show source breakdown for FIRMS debugging
    if (source) {
      const sourceBreakdown = rows.reduce((acc, r) => {
        acc[r.source] = (acc[r.source] || 0) + 1;
        return acc;
      }, {});
      console.log(`📊 Found ${rows.length} disasters (source breakdown:`, sourceBreakdown, ')');
    } else {
      console.log(`📊 Found ${rows.length} disasters in database`);
    }
    res.json({
      success: true,
      data: {
        disasters: rows,
        count: rows.length,
        total: totalCount,
        pagination: {
          limit,
          offset,
          returned: rows.length,
          total: totalCount,
          hasMore: offset + rows.length < totalCount
        }
      }
    });
  } catch (e) {
    console.error('❌ Error listing disasters:', e);
    res.status(500).json({ success: false, error: 'Failed to list disasters', details: safeErrorDetails(e) });
  }
}

async function runDisasterRefreshPipeline({ includeCameras, skipFema, onProgress } = {}) {
  const results = {};
  const pipeline = {
    mode: 'live_api_to_postgres',
    table: 'disasters',
    sources: [
      { id: 'fema', endpoint: 'https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries', enabled: skipFema !== '1' && skipFema !== 'true' },
      { id: 'firms', endpoint: 'https://firms.modaps.eosdis.nasa.gov/api/' },
      { id: 'usgs', endpoint: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson' },
      { id: 'nws', endpoint: 'https://api.weather.gov/alerts/active' },
      { id: 'nhc', endpoint: 'NWS CAP (hurricane/tropical filter)' },
    ],
  };

  if (skipFema !== '1' && skipFema !== 'true') {
    onProgress?.('fema', 'Pulling FEMA disaster declarations…', 10);
    results.fema = await ingestFema();
    onProgress?.('governorDeclarations', 'Syncing Governor Declarations (OpenFEMA)…', 24);
    results.governorDeclarations = await syncGovernorDeclarationsFromOpenFema();
  } else {
    results.fema = { inserted: 0, skipped: 'skipped' };
    results.governorDeclarations = { skipped: 'skipped with FEMA' };
  }

  onProgress?.('firms', 'Pulling NASA FIRMS wildfire detections…', 38);
  results.firms = await ingestFirmsNrt();
  if (results.firms?.error) {
    console.warn('⚠️  FIRMS ingest error:', results.firms.error);
  } else {
    console.log(`🔥 FIRMS combined pull: ${results.firms.likelyFire ?? 0} likely fires, ${results.firms.inserted ?? 0} inserted`);
  }

  onProgress?.('usgs', 'Pulling USGS earthquake feed…', 52);
  results.usgs = await ingestUsgsQuakes();

  onProgress?.('nws', 'Pulling NOAA/NWS weather alerts…', 64);
  results.nws = await ingestNwsCap();

  onProgress?.('nhc', 'Pulling NHC tropical alerts…', 74);
  results.nhc = await ingestNhc();

  onProgress?.('geocodeBackfill', 'Backfilling missing geocodes…', 82);
  results.geocodeBackfill = await backfillDisasterGeocodes();

  onProgress?.('prune', 'Pruning expired rows…', 88);
  await pruneOldDisasters();
  results.prune = { ok: true };

  // Align UI Pull with scripts/refresh-disasters.js & 6 AM scheduler: refresh loan ops-triage scores
  if (skipFema !== '1' && skipFema !== 'true') {
    onProgress?.('loanRisk', 'Refreshing loan ops-triage scores…', 92);
    try {
      const loans = await getAllLoans();
      if (Array.isArray(loans) && loans.length > 0) {
        const loanResults = await batchAnalyzeRisk(loans);
        const withDeclarations = loanResults.filter((r) => (r.disasterCount || 0) > 0).length;
        results.loanRisk = { analyzed: loanResults.length, withDeclarations };
        console.log(`🏠 Loan FEMA ops triage refresh complete: ${loanResults.length} loans (${withDeclarations} with active 90d declarations)`);
      } else {
        results.loanRisk = { analyzed: 0, withDeclarations: 0 };
      }
    } catch (loanErr) {
      console.warn('⚠️  Loan ops triage refresh skipped/failed:', loanErr.message);
      results.loanRisk = { analyzed: 0, error: loanErr.message };
    }
  } else {
    results.loanRisk = { skipped: 'skipped with FEMA' };
  }

  // Camera feed only if explicitly requested (manual review)
  if (includeCameras === 'true' || includeCameras === '1') {
    console.log('📹 Camera feed requested for manual review');
    onProgress?.('cameras', 'Refreshing CA fire cameras…', 94);
    results.cameras = await ingestCaFireCameras();
  }

  onProgress?.('graph', 'Refreshing impact graph…', 96);
  const graph = await refreshDisasterImpactGraphFromCurrentData();
  const enabledSourceKeys = ['fema', 'firms', 'usgs', 'nws', 'nhc'].filter(
    (k) => results[k] && results[k].skipped !== 'skipped'
  );
  const failedSources = enabledSourceKeys
    .filter((k) => Boolean(results[k]?.error))
    .map((k) => ({ source: k, error: String(results[k].error) }));
  const allFailed = enabledSourceKeys.length > 0 && failedSources.length === enabledSourceKeys.length;
  const hasErrors = failedSources.length > 0;
  const message = allFailed
    ? `All disaster source pulls failed (${failedSources.map((f) => f.source.toUpperCase()).join(', ')})`
    : hasErrors
      ? `Partial disaster pull: ${failedSources.map((f) => f.source.toUpperCase()).join(', ')} failed`
      : 'Live disaster APIs ingested into Postgres';

  return {
    httpStatus: allFailed ? 502 : 200,
    payload: {
      success: !allFailed,
      partial: hasErrors && !allFailed,
      hasErrors,
      failedSources,
      message,
      ...(allFailed ? { error: message } : {}),
      data: { ...results, failedSources, hasErrors, graph, pipeline },
    },
  };
}

export async function refreshDisasters(req, res) {
  const isAsync = req.query?.async === '1' || req.query?.async === 'true' || req.body?.async === true;
  if (refreshInProgress) {
    const activeJob = activeRefreshJobId ? refreshJobs.get(activeRefreshJobId) : null;
    return res.status(409).json({
      success: false,
      code: 'REFRESH_IN_PROGRESS',
      error: 'A disaster refresh is already running. Please wait for it to finish.',
      ...(activeJob ? { jobId: activeJob.id, statusUrl: `/api/disasters/refresh/status/${activeJob.id}` } : {}),
    });
  }

  const { includeCameras, skipFema } = req.query || {};
  refreshInProgress = true;

  if (isAsync) {
    const job = {
      id: crypto.randomUUID(),
      status: 'running',
      startedAt: new Date().toISOString(),
      finishedAt: null,
      step: 'starting',
      message: 'Starting disaster refresh…',
      progressPct: 5,
      result: null,
      error: null,
    };
    activeRefreshJobId = job.id;
    storeRefreshJob(job);

    void runDisasterRefreshPipeline({
      includeCameras,
      skipFema,
      onProgress: (step, message, progressPct) => {
        job.step = step;
        job.message = message;
        job.progressPct = progressPct;
      },
    })
      .then(({ payload }) => {
        job.status = payload.success ? 'completed' : 'failed';
        job.step = 'done';
        job.message = payload.message;
        job.progressPct = 100;
        job.result = payload;
        job.error = payload.success ? null : payload.error || payload.message;
      })
      .catch((err) => {
        job.status = 'failed';
        job.step = 'error';
        job.progressPct = 100;
        job.error = err.message || 'Refresh failed';
        job.message = job.error;
      })
      .finally(() => {
        job.finishedAt = new Date().toISOString();
        refreshInProgress = false;
        activeRefreshJobId = null;
      });

    return res.status(202).json({
      success: true,
      async: true,
      jobId: job.id,
      status: job.status,
      statusUrl: `/api/disasters/refresh/status/${job.id}`,
    });
  }

  try {
    const { httpStatus, payload } = await runDisasterRefreshPipeline({ includeCameras, skipFema });
    return res.status(httpStatus).json(payload);
  } catch (e) {
    return res.status(500).json({ success: false, error: 'Failed to refresh disasters', details: safeErrorDetails(e) });
  } finally {
    refreshInProgress = false;
  }
}

export function getRefreshStatus(req, res) {
  const requestedId = req.params?.jobId ? String(req.params.jobId).trim() : null;
  if (requestedId) {
    const job = refreshJobs.get(requestedId);
    if (!job) {
      return res.status(404).json({ success: false, error: 'Refresh job not found' });
    }
    return res.json({ success: true, active: job.status === 'running', job });
  }
  const job = (activeRefreshJobId && refreshJobs.get(activeRefreshJobId))
    || (latestRefreshJobId && refreshJobs.get(latestRefreshJobId))
    || null;
  return res.json({ success: true, active: refreshInProgress, job });
}

export async function refreshCameras(req, res) {
  if (cameraRefreshInProgress) {
    return res.status(409).json({
      success: false,
      code: 'CAMERA_REFRESH_IN_PROGRESS',
      error: 'A webcam refresh is already running. Please wait for it to finish.',
    });
  }
  cameraRefreshInProgress = true;
  try {
    const sources = req.query.sources || req.body?.sources || 'all';
    console.log('📹 Manual hazard webcam refresh requested:', sources);
    const result = await ingestHazardWebcams({ sources });
    cameraSnapshotCache.clear();
    res.json({
      success: true,
      message: 'Hazard webcam catalog refreshed',
      data: result,
      warning: 'Camera ingest can upsert many records. Use sparingly; not part of daily disaster refresh.',
    });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to refresh camera feed', details: safeErrorDetails(e) });
  } finally {
    cameraRefreshInProgress = false;
  }
}

function mapCameraRow(row) {
  const hazardTypes = row.hazard_types;
  return {
    id: row.id,
    source: row.source || 'alertcalifornia',
    event_type: 'camera',
    source_id: row.source_id,
    title: row.name,
    name: row.name,
    county_name: row.county_name,
    state_abbr: row.state_abbr,
    lat: row.lat,
    lng: row.lng,
    camera_url: row.camera_url,
    network_url: row.network_url,
    image_url: row.image_url,
    media_type: row.media_type,
    refresh_minutes: row.refresh_minutes,
    hazard_types: hazardTypes,
    severity: row.status,
    status: row.status,
    last_image_at: row.last_image_at,
    raw: row.raw,
    start_time: row.updated_at,
    updated_at: row.updated_at,
  };
}

export async function cameraStats(req, res) {
  try {
    const stats = await getHazardWebcamStats();
    res.json({ success: true, data: stats });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to get camera stats', details: e.message });
  }
}

export async function cameraSnapshot(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ success: false, error: 'Invalid camera id' });
    }
    const cached = cameraSnapshotCache.get(id);
    if (cached && Date.now() <= cached.expiresAt) {
      return res.json({ success: true, data: cached.data, cached: true });
    }
    const row = await getHazardWebcamById(id);
    if (!row) {
      return res.status(404).json({ success: false, error: 'Camera not found' });
    }

    let imageUrl = row.image_url;
    if (row.source === 'usgs_nims') {
      try {
        const latest = await resolveUsgsNimsLatestImage(row);
        if (latest) imageUrl = latest;
      } catch (e) {
        console.warn('USGS NIMS snapshot failed:', e.message);
      }
    }

    if (row.source === 'usgs_volcano') {
      try {
        const latest = await resolveUsgsVolcanoLatestImage(row);
        if (latest) imageUrl = latest;
      } catch (e) {
        console.warn('USGS volcano snapshot failed:', e.message);
      }
    }

    if (row.source === 'faa_weathercam') {
      try {
        const latest = await resolveFaaWeatherCamLatestImage(row);
        if (latest) imageUrl = latest;
      } catch (e) {
        console.warn('FAA WeatherCam snapshot failed:', e.message);
      }
    }

    if (!imageUrl && row.media_type === 'still_image') {
      return res.status(404).json({ success: false, error: 'No snapshot available for this camera' });
    }

    const payload = {
      id: row.id,
      source: row.source,
      image_url: imageUrl,
      camera_url: row.camera_url,
      media_type: row.media_type,
      refresh_minutes: row.refresh_minutes,
      attribution: row.raw?.attribution || null,
    };
    setCachedSnapshot(id, payload);
    res.json({
      success: true,
      data: payload,
    });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to get camera snapshot', details: safeErrorDetails(e) });
  }
}

export async function listCameras(req, res) {
  try {
    const { state, county, limit = 100, offset = 0, nearLat, nearLng, radiusMiles, source, hazard, mediaType } = req.query;
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');

    const DEFAULT_LIMIT = 1000;
    const MAX_LIMIT = 5000;
    const GEO_DEFAULT_LIMIT = 20;
    const parsedLimit = parseInt(limit, 10);
    const parsedOffset = parseInt(offset, 10);
    const parsedNearLat = parseFloat(nearLat);
    const parsedNearLng = parseFloat(nearLng);
    const hasGeo = Number.isFinite(parsedNearLat) && Number.isFinite(parsedNearLng);
    let parsedRadius = parseFloat(radiusMiles);
    if (!Number.isFinite(parsedRadius) || parsedRadius < 1) {
      parsedRadius = 50;
    } else if (parsedRadius > 500) {
      parsedRadius = 500;
    }

    const rowLimit = Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, MAX_LIMIT)
      : (hasGeo ? GEO_DEFAULT_LIMIT : DEFAULT_LIMIT);
    const rowOffset = Number.isFinite(parsedOffset) && parsedOffset >= 0 ? parsedOffset : 0;

    const clauses = [];
    const values = [];
    if (state) {
      values.push(String(state).trim().toUpperCase());
      clauses.push(`UPPER(TRIM(COALESCE(state_abbr,''))) = $${values.length}`);
    }
    if (county) {
      values.push(`%${String(county).trim()}%`);
      clauses.push(`county_name ILIKE $${values.length}`);
    }
    if (source) {
      values.push(String(source).trim().toLowerCase());
      clauses.push(`LOWER(TRIM(source)) = $${values.length}`);
    }
    if (hazard) {
      values.push(JSON.stringify([String(hazard).trim().toLowerCase()]));
      clauses.push(`hazard_types @> $${values.length}::jsonb`);
    }
    if (mediaType) {
      values.push(String(mediaType).trim().toLowerCase());
      clauses.push(`LOWER(TRIM(COALESCE(media_type,''))) = $${values.length}`);
    }
    if (hasGeo) {
      clauses.push('lat IS NOT NULL AND lng IS NOT NULL');
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    let cameras;
    let total;

    if (hasGeo) {
      const spatial = await resolveCamerasNearPoint({
        lat: parsedNearLat,
        lng: parsedNearLng,
        radiusMiles: parsedRadius,
        limit: rowLimit,
        offset: rowOffset,
        filters: {
          state,
          county,
          source,
          hazard,
          mediaType
        }
      });
      cameras = spatial.rows.map(mapCameraRow);
      total = spatial.total;
    } else {
      const countResult = await pool.query(
        `SELECT COUNT(*)::int AS total FROM fire_cameras ${where}`,
        values
      );

      const camerasResult = await pool.query(
        `SELECT
          id, source, source_id, name, county_name, state_abbr, lat, lng,
          camera_url, network_url, image_url, status, media_type, refresh_minutes,
          hazard_types, last_image_at, raw, updated_at
        FROM fire_cameras
        ${where}
        ORDER BY name ASC NULLS LAST
        LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
        values.concat([rowLimit, rowOffset])
      );

      cameras = camerasResult.rows.map(mapCameraRow);
      total = countResult.rows[0]?.total || 0;
    }

    res.json({
      success: true,
      data: {
        cameras,
        count: cameras.length,
        total,
        limit: rowLimit,
        offset: rowOffset,
        ...(hasGeo ? {
          nearLat: parsedNearLat,
          nearLng: parsedNearLng,
          radiusMiles: parsedRadius
        } : {})
      }
    });
  } catch (e) {
    console.error('❌ Error listing cameras:', e);
    res.status(500).json({ success: false, error: 'Failed to list cameras', details: e.message });
  }
}

export async function listNear(req, res) {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({
        success: false,
        error: 'Query parameters lat and lng are required numeric values'
      });
    }

    let radiusMiles = parseFloat(req.query.radiusMiles);
    if (!Number.isFinite(radiusMiles) || radiusMiles < 1) {
      radiusMiles = 50;
    } else if (radiusMiles > 500) {
      radiusMiles = 500;
    }

    const parsedLimit = parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 500)
      : 100;

    const typeParam = String(req.query.types || 'disasters,cameras,loans');
    const types = new Set(
      typeParam.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
    );

    const payload = {
      lat,
      lng,
      radiusMiles,
      limit,
      disasters: [],
      cameras: [],
      loans: [],
      counts: { disasters: 0, cameras: 0, loans: 0 }
    };

    if (types.has('disasters')) {
      const result = await resolveDisastersNearPoint({ lat, lng, radiusMiles, limit });
      payload.disasters = result.rows;
      payload.counts.disasters = result.total;
    }
    if (types.has('cameras')) {
      const result = await resolveCamerasNearPoint({ lat, lng, radiusMiles, limit });
      payload.cameras = result.rows.map(mapCameraRow);
      payload.counts.cameras = result.total;
    }
    if (types.has('loans')) {
      const result = await resolveLoansNearPoint({ lat, lng, radiusMiles, limit, lite: true });
      payload.loans = result.rows;
      payload.counts.loans = result.total;
    }

    res.json({ success: true, data: payload });
  } catch (e) {
    console.error('❌ Error listing nearby disaster entities:', e);
    res.status(500).json({ success: false, error: 'Failed to list nearby entities', details: e.message });
  }
}

export async function dailyBriefing(req, res) {
  const endpoint = 'daily-briefing';
  try {
    const ip = getRequestIp(req);
    const rate = checkDisasterLiveRateLimit(ip, endpoint);
    if (!rate.ok) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      return res.status(429).json({
        success: false,
        error: 'Rate limit exceeded for daily briefing',
        retryAfterSec: rate.retryAfterSec,
      });
    }

    const days = parseInt(req.query.days, 10);
    const minMagnitude = parseFloat(req.query.minMagnitude);
    const includeFirms = req.query.includeFirms !== 'false' && req.query.includeFirms !== '0';
    const includeWebCrawl = req.query.includeWebCrawl === 'true' || req.query.includeWebCrawl === '1';
    const crawlMaxAgeHours = parseInt(req.query.crawlMaxAgeHours, 10);
    const cacheParams = {
      days: Number.isFinite(days) ? days : 7,
      minMagnitude: Number.isFinite(minMagnitude) ? minMagnitude : 2.5,
      includeFirms,
      includeWebCrawl,
      crawlMaxAgeHours: Number.isFinite(crawlMaxAgeHours) ? crawlMaxAgeHours : 72,
    };
    const cacheKey = buildDisasterLiveCacheKey(endpoint, cacheParams);
    const cached = getDisasterLiveCache(endpoint, cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const data = await buildDailyBriefing(cacheParams);
    setDisasterLiveCache(endpoint, cacheKey, data);
    res.json({ success: true, data });
  } catch (e) {
    console.error('❌ Daily disaster briefing error:', e);
    res.status(500).json({ success: false, error: 'Failed to build daily briefing', details: e.message });
  }
}

export async function webCrawl(req, res) {
  const endpoint = 'web-crawl';
  try {
    const ip = getRequestIp(req);
    const rate = checkDisasterLiveRateLimit(ip, endpoint);
    if (!rate.ok) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      return res.status(429).json({
        success: false,
        error: 'Rate limit exceeded for disaster web crawl',
        retryAfterSec: rate.retryAfterSec,
      });
    }

    const maxAgeHours = parseInt(req.query.maxAgeHours, 10);
    const includeGdelt = req.query.includeGdelt !== 'false' && req.query.includeGdelt !== '0';
    const feedIds = req.query.feedIds
      ? String(req.query.feedIds).split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;
    const cacheParams = {
      maxAgeHours: Number.isFinite(maxAgeHours) ? maxAgeHours : 72,
      includeGdelt,
      feedIds: feedIds?.join(',') || '',
    };
    const cacheKey = buildDisasterLiveCacheKey(endpoint, cacheParams);
    const cached = getDisasterLiveCache(endpoint, cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const data = await crawlDisasterWeb({
      maxAgeHours: cacheParams.maxAgeHours,
      feedIds,
      includeGdelt,
    });
    setDisasterLiveCache(endpoint, cacheKey, data);
    res.json({ success: true, data });
  } catch (e) {
    console.error('❌ Disaster web crawl error:', e);
    res.status(500).json({ success: false, error: 'Failed to crawl disaster web feeds', details: e.message });
  }
}

export async function statsDisasters(req, res) {
  try {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    const windowDays = 90;
    const sinceIso = new Date(Date.now() - windowDays * 24 * 3600 * 1000).toISOString();
    const footprintWhere = `WHERE ${sqlExcludeLenderStates({ stateCol: 'state_abbr', fipsCol: 'county_fips' })} AND start_time >= $1`;
    const bySource = await pool.query(
      `SELECT source, COUNT(*) as count FROM disasters ${footprintWhere} GROUP BY source ORDER BY count DESC`,
      [sinceIso]
    );
    const byEvent = await pool.query(
      `SELECT event_type, COUNT(*) as count FROM disasters ${footprintWhere} GROUP BY event_type ORDER BY count DESC`,
      [sinceIso]
    );
    const byState = await pool.query(
      `SELECT state_abbr, COUNT(*) as count FROM disasters ${footprintWhere} GROUP BY state_abbr ORDER BY count DESC`,
      [sinceIso]
    );
    const sourceHealth = typeof getDisasterIngestStatus === 'function'
      ? await getDisasterIngestStatus()
      : [];
    const healthBySource = new Map(
      (sourceHealth || []).map((row) => [String(row.source || '').toLowerCase(), row])
    );
    const bySourceWithHealth = bySource.rows.map((row) => {
      const h = healthBySource.get(String(row.source || '').toLowerCase());
      return h
        ? {
            ...row,
            last_success_at: h.last_success_at || null,
            last_attempt_at: h.last_attempt_at || null,
            last_error: h.last_error || null,
            last_inserted: h.last_inserted ?? null,
            last_fetched: h.last_fetched ?? null,
          }
        : row;
    });
    res.json({
      success: true,
      data: {
        windowDays,
        bySource: bySourceWithHealth,
        byEvent: byEvent.rows,
        byState: byState.rows,
        sourceHealth: sourceHealth || [],
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to get stats', details: e.message });
  }
}

/** Per-county event counts for a state (90-day window) — geo picker badges. */
export async function countySummaryByState(req, res) {
  try {
    const state = String(req.query.state || '').trim().toUpperCase();
    if (!state) {
      return res.status(400).json({ success: false, error: 'state query parameter is required' });
    }
    if (isExcludedLenderState(state)) {
      return res.json({
        success: true,
        data: {
          state,
          counties: [],
          excluded: true,
          reason: 'State is outside the lending footprint (no loans originated there).',
        },
      });
    }
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    const sinceIso = new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString();
    const { rows } = await pool.query(
      `SELECT county_name,
              COUNT(*)::int AS event_count,
              array_agg(DISTINCT source) AS sources
       FROM disasters
       WHERE UPPER(TRIM(COALESCE(state_abbr, ''))) = $1
         AND start_time >= $2
         AND COALESCE(TRIM(county_name), '') <> ''
       GROUP BY county_name
       ORDER BY county_name`,
      [state, sinceIso]
    );
    res.json({ success: true, data: { state, counties: rows } });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to get county summary', details: e.message });
  }
}

/** Per-county fire_cameras counts — hazard-lens “sightedness” choropleth. */
export async function cameraCountySummaryByState(req, res) {
  try {
    const state = String(req.query.state || '').trim().toUpperCase();
    if (!state) {
      return res.status(400).json({ success: false, error: 'state query parameter is required' });
    }
    if (isExcludedLenderState(state)) {
      return res.json({
        success: true,
        data: {
          state,
          counties: [],
          excluded: true,
          reason: 'State is outside the lending footprint (no loans originated there).',
        },
      });
    }
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    const { rows } = await pool.query(
      `SELECT county_name,
              COUNT(*)::int AS camera_count
       FROM fire_cameras
       WHERE UPPER(TRIM(COALESCE(state_abbr, ''))) = $1
         AND COALESCE(TRIM(county_name), '') <> ''
       GROUP BY county_name
       ORDER BY county_name`,
      [state]
    );
    res.json({ success: true, data: { state, counties: rows } });
  } catch (e) {
    res.status(500).json({
      success: false,
      error: 'Failed to get camera county summary',
      details: e.message
    });
  }
}

export async function exportCsv(req, res) {
  try {
    const pool = getPool();
    if (!pool) throw new Error('Database not initialized');
    if (isExcludedLenderState(req.query?.state)) {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="disasters.csv"');
      return res.send('source,event_type,county_name,state_abbr,start_time,end_time,title,lat,lng\r\n');
    }
    const { where, values } = buildDisasterFilterSql(req.query || {});
    const { rows } = await pool.query(
      `SELECT source,event_type,county_name,state_abbr,start_time,end_time,title,lat,lng
       FROM disasters
       ${where}
       ORDER BY start_time DESC LIMIT 5000`,
      values
    );
    const header = 'source,event_type,county_name,state_abbr,start_time,end_time,title,lat,lng';
    const csvRows = rows.map((r) =>
      [
        r.source || '',
        r.event_type || '',
        r.county_name || '',
        r.state_abbr || '',
        r.start_time ? new Date(r.start_time).toISOString() : '',
        r.end_time ? new Date(r.end_time).toISOString() : '',
        r.title || '',
        r.lat ?? '',
        r.lng ?? '',
      ]
        .map(csvEscapeCell)
        .join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="disasters.csv"');
    res.send([header, ...csvRows].join('\r\n') + '\r\n');
  } catch (e) {
    res.status(500).json({ success: false, error: 'Failed to export CSV', details: e.message });
  }
}

export async function geocodeAddress(req, res) {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      return res.status(400).json({ success: false, error: 'Query parameter q is required' });
    }
    const result = await geocodeAddressFree(q);
    const lat = result?.latitude;
    const lng = result?.longitude;
    if (lat == null || lng == null || Number.isNaN(+lat) || Number.isNaN(+lng)) {
      return res.status(404).json({ success: false, error: 'No coordinates found', query: q });
    }
    res.json({
      success: true,
      query: q,
      latitude: +lat,
      longitude: +lng,
      label: result.display_name || q,
    });
  } catch (e) {
    console.error('❌ Disaster geocode error:', e);
    res.status(500).json({ success: false, error: 'Geocoding failed', details: e.message });
  }
}

export async function analyzeSpreadsheet(req, res) {
  try {
    const properties = req.body?.properties || req.body?.rows;
    if (!Array.isArray(properties) || properties.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Request body must include a non-empty properties array',
      });
    }
    if (properties.length > MAX_SPREADSHEET_PROPERTIES) {
      return res.status(400).json({
        success: false,
        error: `Spreadsheet analysis is limited to ${MAX_SPREADSHEET_PROPERTIES} properties per request.`,
      });
    }
    const radiusMiles = req.body?.radiusMiles;
    const disasters = Array.isArray(req.body?.disasters) ? req.body.disasters : undefined;
    const data = await analyzePropertySpreadsheet(properties, { radiusMiles, disasters });
    res.json({ success: true, data });
  } catch (e) {
    console.error('❌ Spreadsheet risk analysis error:', e);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze property spreadsheet',
      details: e.message,
    });
  }
}

/**
 * GET /api/disasters/hurricanes/active
 * Live NHC cyclones + replay catalog. Governor SoE timing is state-specific.
 */
export async function listHurricanesActive(req, res) {
  try {
    const mode = String(req.query.mode || 'auto').toLowerCase();
    const data = await listActiveHurricanes({ mode });
    res.json({ success: true, data });
  } catch (e) {
    console.error('❌ Hurricane active list error:', e);
    res.status(500).json({
      success: false,
      error: 'Failed to list active hurricanes',
      details: e.message,
      disclaimer: DECLARATION_DISCLAIMER,
    });
  }
}

/**
 * GET /api/disasters/hurricanes/predict
 * County impact + Governor SoE (varies by state) + FEMA EM/DR windows.
 */
export async function predictHurricanes(req, res) {
  try {
    const stormId = req.query.stormId || req.query.id || null;
    const mode = String(req.query.mode || 'auto').toLowerCase();
    const advisoryIndex = parseInt(req.query.advisoryIndex ?? req.query.advisory ?? '0', 10);
    const data = await predictHurricaneImpact({
      stormId,
      mode,
      advisoryIndex: Number.isFinite(advisoryIndex) ? advisoryIndex : 0,
    });
    if (!data.success) {
      return res.status(404).json(data);
    }
    res.json({ success: true, data });
  } catch (e) {
    console.error('❌ Hurricane predict error:', e);
    res.status(500).json({
      success: false,
      error: 'Failed to predict hurricane county impacts',
      details: e.message,
      disclaimer: DECLARATION_DISCLAIMER,
    });
  }
}

/**
 * POST /api/disasters/hurricanes/analyze-spreadsheet
 * Body: { properties[], stormId?, mode?, advisoryIndex?, useSample? }
 */
export async function analyzeHurricaneSpreadsheetHandler(req, res) {
  try {
    let properties = req.body?.properties || req.body?.rows;
    if (req.body?.useSample === true || req.query?.sample === '1') {
      properties = getSampleHurricaneTape();
    }
    if (!Array.isArray(properties) || properties.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Request body must include a non-empty properties array (or useSample: true)',
      });
    }
    if (properties.length > MAX_SPREADSHEET_PROPERTIES) {
      return res.status(400).json({
        success: false,
        error: `Hurricane spreadsheet analysis is limited to ${MAX_SPREADSHEET_PROPERTIES} properties per request.`,
      });
    }
    const data = await analyzeHurricaneSpreadsheet({
      properties,
      stormId: req.body?.stormId || req.query?.stormId,
      mode: req.body?.mode || req.query?.mode || 'auto',
      advisoryIndex: req.body?.advisoryIndex ?? req.query?.advisoryIndex ?? 0,
    });
    if (!data.success) {
      return res.status(404).json(data);
    }
    res.json({ success: true, data });
  } catch (e) {
    console.error('❌ Hurricane spreadsheet analysis error:', e);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze hurricane spreadsheet',
      details: e.message,
      disclaimer: DECLARATION_DISCLAIMER,
    });
  }
}

export default {
  listDisasters,
  refreshDisasters,
  getRefreshStatus,
  refreshCameras,
  listCameras,
  listNear,
  cameraStats,
  cameraSnapshot,
  dailyBriefing,
  webCrawl,
  statsDisasters,
  countySummaryByState,
  cameraCountySummaryByState,
  exportCsv,
  geocodeAddress,
  analyzeSpreadsheet,
  listHurricanesActive,
  predictHurricanes,
  analyzeHurricaneSpreadsheetHandler,
};


