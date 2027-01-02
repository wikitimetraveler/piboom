/**
 * Development work by David Lane
 *
 * Encompass TPO External Organizations service.
 * Fetches external orgs from ICE Developer Connect V3, resolves inherited parent
 * addresses, and caches forward-geocoded coordinates in Postgres (with in-memory fallback).
 */
import {
  assertSafePathParam,
  encompassJsonRequest,
  getApiServer,
} from './encompass-live-api.service.js';
import { encompassEnvStorage } from './encompass-auth.service.js';
import { getPool } from './database.service.js';
import { geocodeAddressFree } from './free-geocoding.service.js';

const MAX_QUERY_KEY_CHARS = 2048;
const DEFAULT_PAGE_LIMIT = 100;
const MAX_PAGE_LIMIT = 250;
const DEFAULT_MAX_ORGS = 2000;
const MAX_ORGS_CAP = 5000;
const MAX_PAGES = 50;
const DEFAULT_HYDRATE_CAP = 60;
const HYDRATE_CONCURRENCY = 5;
const LIST_CACHE_TTL_MS = 60 * 1000;
const MAX_GEOCODE_BATCH = 25;
const MAX_AUDIT_BATCH = 20;
const AUDIT_CONCURRENCY = 5;
const MAX_LIVE_UPDATE_BATCH = 20;
const MAX_DRY_RUN_ORGS = 5000;
const UPDATE_CONCURRENCY = 4;

/**
 * Strict allowlist mapping flat change keys to ICE V3 external org PATCH paths.
 */
export const EXTERNAL_ORG_PATCH_FIELDS = Object.freeze({
  isMfaEnabled: { type: 'boolean', path: ['isMfaEnabled'] },
  isLoginDisabled: { type: 'boolean', path: ['isLoginDisabled'] },
  brokerOptions: { type: 'string', path: ['brokerOptions'] },
  noAfterHourWires: { type: 'boolean', path: ['companyDetails', 'noAfterHourWires'] },
  canAcceptFirstPayments: { type: 'boolean', path: ['companyDetails', 'canAcceptFirstPayments'] },
  useParentInfo: { type: 'boolean', path: ['companyDetails', 'useParentInfo'] },
  timeZone: { type: 'string', path: ['companyDetails', 'timeZone'] },
  addToWatchlist: { type: 'boolean', path: ['basicInfo', 'approvalStatus', 'addToWatchlist'] },
  canFundInOwnName: { type: 'boolean', path: ['basicInfo', 'businessInformation', 'canFundInOwnName'] },
  canCloseInOwnName: { type: 'boolean', path: ['basicInfo', 'businessInformation', 'canCloseInOwnName'] },
  isLpaSponsored: { type: 'boolean', path: ['basicInfo', 'businessInformation', 'isLpaSponsored'] },
});

function parseTriBool(value) {
  if (value === true) return true;
  if (value === false) return false;
  return null;
}

function setNestedPath(target, pathParts, value) {
  let cursor = target;
  for (let i = 0; i < pathParts.length - 1; i += 1) {
    const key = pathParts[i];
    if (!cursor[key] || typeof cursor[key] !== 'object') {
      cursor[key] = {};
    }
    cursor = cursor[key];
  }
  cursor[pathParts[pathParts.length - 1]] = value;
}

function makeBadRequest(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

/**
 * Build a validated nested ICE V3 PATCH payload from allowlisted flat changes.
 */
export function buildSafeExternalOrgPatch(changes) {
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
    throw makeBadRequest('changes must be a plain object');
  }
  const payload = {};
  let fieldCount = 0;

  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined) continue;
    const spec = EXTERNAL_ORG_PATCH_FIELDS[key];
    if (!spec) {
      throw makeBadRequest(`Unsupported field in external org patch: ${key}`);
    }
    if (spec.type === 'boolean') {
      if (typeof value !== 'boolean') {
        throw makeBadRequest(`Field "${key}" must be a boolean`);
      }
      setNestedPath(payload, spec.path, value);
      fieldCount += 1;
    } else if (spec.type === 'string') {
      if (typeof value !== 'string' || !value.trim()) {
        throw makeBadRequest(`Field "${key}" must be a non-empty string`);
      }
      setNestedPath(payload, spec.path, value.trim());
      fieldCount += 1;
    }
  }

  if (fieldCount === 0) {
    throw makeBadRequest('At least one field change is required');
  }
  return payload;
}

const memoryGeocodeCache = new Map();
const listCache = new Map();
let tableEnsured = false;

function cleanStr(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\s+/g, ' ').trim();
}

function normalizeZip5(zip) {
  const s = cleanStr(zip);
  if (!s) return '';
  const m = s.match(/^(\d{5})/);
  return m ? m[1] : s;
}

function toStringArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((entry) => {
        if (typeof entry === 'string') return cleanStr(entry);
        if (entry && typeof entry === 'object') {
          return cleanStr(entry.name || entry.entityName || entry.value || entry.type || '');
        }
        return '';
      })
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((s) => cleanStr(s))
      .filter(Boolean);
  }
  return [];
}

/**
 * Canonical cache key for an address object.
 * Normalizes [street1, city, state, zip5]. Returns '' if no usable location.
 */
export function buildGeocodeKey(address) {
  if (!address || typeof address !== 'object') return '';
  const street1 = cleanStr(address.street1 || address.street || address.address || '');
  const city = cleanStr(address.city || '');
  const state = cleanStr(address.state || '').toUpperCase();
  const zip = normalizeZip5(address.zip || address.postalCode || '');
  if (!street1 && !city && !state && !zip) return '';
  const raw = [street1, city, state, zip].filter(Boolean).join(', ').toLowerCase();
  const normalized = raw.replace(/\s+/g, ' ').trim();
  return normalized.length > MAX_QUERY_KEY_CHARS
    ? normalized.slice(0, MAX_QUERY_KEY_CHARS)
    : normalized;
}

function formatAddressParts(street1, street2, city, state, zip) {
  const street = [street1, street2].filter(Boolean).join(' ').trim();
  const cityState = [city, state].filter(Boolean).join(', ').trim();
  const tail = [cityState, zip].filter(Boolean).join(' ').trim();
  return [street, tail].filter(Boolean).join(', ');
}

function extractRawAddress(obj) {
  if (!obj || typeof obj !== 'object') return {};
  const street1 = cleanStr(obj.street1 || obj.street || obj.address1 || obj.addressLine1 || '');
  const street2 = cleanStr(obj.street2 || obj.address2 || obj.addressLine2 || '');
  const city = cleanStr(obj.city || '');
  const state = cleanStr(obj.state || obj.stateCode || '').toUpperCase();
  const zip = cleanStr(obj.zip || obj.zipCode || obj.postalCode || '');
  const hasAddress = Boolean(street1 || city || state || zip);
  const formatted = hasAddress ? formatAddressParts(street1, street2, city, state, zip) : '';
  return { street1, street2, city, state, zip, formatted, hasAddress };
}

/**
 * Normalize a single Encompass external organization record (V3 companyDetails or flat legacy).
 */
export function normalizeExternalOrg(raw = {}) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const details = raw.companyDetails || raw.orgDetails || {};
  const businessInfo = raw.basicInfo?.businessInformation || {};
  const primaryAeUser = raw.primarySalesRepAe?.user || raw.primarySalesRepAe || {};

  const addrCandidate =
    details.address ||
    raw.address ||
    details.billingAddress ||
    raw.billingAddress ||
    {};
  const addrInfo = extractRawAddress(addrCandidate);

  const id = cleanStr(
    raw.id ??
      raw.entityId ??
      raw.externalOrganizationId ??
      details.organizationId ??
      raw.organizationId ??
      '',
  );
  const name = cleanStr(
    raw.name ||
      raw.entityName ||
      raw.companyName ||
      details.companyLegalName ||
      details.organizationName ||
      id ||
      'Unnamed Organization',
  );
  const legalName = cleanStr(details.companyLegalName || raw.companyLegalName || raw.legalName || '');
  const organizationId = cleanStr(details.organizationId || raw.organizationId || '');
  const orgType = cleanStr(
    details.type || raw.orgType || raw.organizationType || raw.type || 'Company',
  );
  const parentId = cleanStr(
    raw.parent?.entityId ||
      raw.parentOrgId ||
      raw.parentId ||
      raw.parent?.id ||
      '',
  );
  const parentName = cleanStr(
    raw.parent?.entityName ||
      raw.parentOrgName ||
      raw.parentName ||
      '',
  );
  const channels = toStringArray(details.channels || raw.channels);
  const underwritingTypes = toStringArray(details.underwritingTypes || raw.underwritingTypes);
  const isMfaEnabled = parseTriBool(raw.isMfaEnabled ?? details.isMfaEnabled);
  const isLoginDisabled = parseTriBool(raw.isLoginDisabled ?? details.isLoginDisabled);
  const disabled = Boolean(raw.disabled ?? raw.isDisabled ?? (isLoginDisabled === true));
  const useParentInfo = Boolean(details.useParentInfo ?? raw.useParentInfo ?? false);
  const brokerOptions = cleanStr(raw.brokerOptions || '');
  const noAfterHourWires = parseTriBool(details.noAfterHourWires ?? raw.noAfterHourWires);
  const canAcceptFirstPayments = parseTriBool(
    details.canAcceptFirstPayments ?? raw.canAcceptFirstPayments,
  );
  const addToWatchlist = parseTriBool(raw.basicInfo?.approvalStatus?.addToWatchlist);
  const canFundInOwnName = parseTriBool(businessInfo.canFundInOwnName);
  const canCloseInOwnName = parseTriBool(businessInfo.canCloseInOwnName);
  const isLpaSponsored = parseTriBool(businessInfo.isLpaSponsored);
  const auditHydrated = Boolean(isMfaEnabled !== null || raw.basicInfo);
  const ownerName = cleanStr(details.companyOwnerName || raw.companyOwnerName || raw.ownerName || '');
  const phone = cleanStr(details.phone || raw.phone || '');
  const email = cleanStr(details.email || raw.email || '');
  const website = cleanStr(details.website || raw.website || '');
  const timeZone = cleanStr(details.timeZone || raw.timeZone || '');
  const nmlsId = cleanStr(businessInfo.nmlsId || details.nmlsId || raw.nmlsId || '');
  const primaryAe = cleanStr(
    primaryAeUser.entityName || primaryAeUser.name || primaryAeUser.entityId || '',
  );

  const address = {
    street1: addrInfo.street1,
    street2: addrInfo.street2,
    city: addrInfo.city,
    state: addrInfo.state,
    zip: addrInfo.zip,
    formatted: addrInfo.formatted,
    hasAddress: addrInfo.hasAddress,
    inheritedFromParent: false,
    inheritedFromName: null,
  };

  return {
    id,
    name,
    legalName,
    organizationId,
    orgType,
    parentId,
    parentName,
    channels,
    underwritingTypes,
    isMfaEnabled,
    isLoginDisabled,
    disabled,
    useParentInfo,
    brokerOptions,
    noAfterHourWires,
    canAcceptFirstPayments,
    addToWatchlist,
    canFundInOwnName,
    canCloseInOwnName,
    isLpaSponsored,
    auditHydrated,
    ownerName,
    phone,
    email,
    website,
    timeZone,
    nmlsId,
    primaryAe,
    address,
    geocodeKey: buildGeocodeKey(address),
    lat: null,
    lng: null,
    geocodeStatus: address.hasAddress ? 'pending' : 'no_address',
    geocodeSource: null,
    geocodePrecision: null,
  };
}

/**
 * For orgs without their own address, walk up parentId chain (cycle-safe) and copy
 * the nearest ancestor's address. Recomputes geocodeKey and geocodeStatus.
 */
export function resolveInheritedAddresses(orgs = []) {
  const byId = new Map();
  for (const org of orgs) {
    if (org && org.id) {
      byId.set(org.id, org);
    }
  }

  for (const org of orgs) {
    if (!org) continue;
    if (!org.address?.hasAddress && org.parentId) {
      const visited = new Set(org.id ? [org.id] : []);
      let currentParentId = org.parentId;
      while (currentParentId && !visited.has(currentParentId)) {
        visited.add(currentParentId);
        const parent = byId.get(currentParentId);
        if (!parent) break;
        if (parent.address?.hasAddress && !parent.address.inheritedFromParent) {
          org.address = {
            street1: parent.address.street1,
            street2: parent.address.street2,
            city: parent.address.city,
            state: parent.address.state,
            zip: parent.address.zip,
            formatted: parent.address.formatted,
            hasAddress: true,
            inheritedFromParent: true,
            inheritedFromName: parent.name || parent.id || null,
          };
          break;
        }
        currentParentId = parent.parentId;
      }
    }
    org.geocodeKey = buildGeocodeKey(org.address);
    if (!org.address?.hasAddress || !org.geocodeKey) {
      org.geocodeStatus = 'no_address';
    } else if (org.geocodeStatus === 'no_address') {
      org.geocodeStatus = 'pending';
    }
  }

  return orgs;
}

/**
 * Extract array of items from varied Encompass list response shapes.
 */
export function extractListItems(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (typeof payload !== 'object') return [];
  const candidate =
    payload.items ??
    payload.externalOrganizations ??
    payload.tpos ??
    payload.data ??
    payload.results;
  return Array.isArray(candidate) ? candidate : [];
}

function getCurrentEnv() {
  return encompassEnvStorage.getStore()?.env === 'retail' ? 'retail' : 'correspondent';
}

function buildFilterKey(options = {}) {
  return JSON.stringify({
    orgTypes: options.orgTypes || '',
    parentOrgId: options.parentOrgId || '',
    tpoId: options.tpoId || '',
    isRecursive: options.isRecursive === undefined ? 'true' : String(options.isRecursive),
    limit: options.limit || DEFAULT_PAGE_LIMIT,
    maxOrgs: options.maxOrgs || DEFAULT_MAX_ORGS,
  });
}

function buildUpstreamError(label, status, data) {
  const detail =
    (typeof data === 'string' && data.trim()) ||
    data?.details ||
    data?.summary ||
    data?.message ||
    data?.error ||
    `HTTP ${status}`;
  const err = new Error(`${label}: ${detail}`);
  err.statusCode = status >= 400 && status < 600 ? status : 502;
  err.upstream = data;
  return err;
}

function buildUrl(apiServer, pathname, query = {}) {
  const url = new URL(pathname, `${apiServer.replace(/\/+$/, '')}/`);
  Object.entries(query).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    url.searchParams.set(k, String(v));
  });
  return url.toString();
}

function mergeOrgDetail(baseOrg, detailRaw) {
  const detailOrg = normalizeExternalOrg(detailRaw);
  if (!detailOrg) return baseOrg;
  const pickTri = (nextVal, prevVal) => (nextVal !== null && nextVal !== undefined ? nextVal : prevVal);
  const isLoginDisabled = pickTri(detailOrg.isLoginDisabled, baseOrg.isLoginDisabled);
  return {
    ...baseOrg,
    name: detailOrg.name !== 'Unnamed Organization' ? detailOrg.name : baseOrg.name,
    legalName: detailOrg.legalName || baseOrg.legalName,
    organizationId: detailOrg.organizationId || baseOrg.organizationId,
    orgType: detailOrg.orgType || baseOrg.orgType,
    parentId: detailOrg.parentId || baseOrg.parentId,
    parentName: detailOrg.parentName || baseOrg.parentName,
    channels: detailOrg.channels.length ? detailOrg.channels : baseOrg.channels,
    underwritingTypes: detailOrg.underwritingTypes.length
      ? detailOrg.underwritingTypes
      : baseOrg.underwritingTypes,
    isMfaEnabled: pickTri(detailOrg.isMfaEnabled, baseOrg.isMfaEnabled),
    isLoginDisabled,
    disabled: Boolean(isLoginDisabled === true ? true : isLoginDisabled === false ? false : detailOrg.disabled),
    useParentInfo: detailOrg.useParentInfo,
    brokerOptions: detailOrg.brokerOptions || baseOrg.brokerOptions,
    noAfterHourWires: pickTri(detailOrg.noAfterHourWires, baseOrg.noAfterHourWires),
    canAcceptFirstPayments: pickTri(
      detailOrg.canAcceptFirstPayments,
      baseOrg.canAcceptFirstPayments,
    ),
    addToWatchlist: pickTri(detailOrg.addToWatchlist, baseOrg.addToWatchlist),
    canFundInOwnName: pickTri(detailOrg.canFundInOwnName, baseOrg.canFundInOwnName),
    canCloseInOwnName: pickTri(detailOrg.canCloseInOwnName, baseOrg.canCloseInOwnName),
    isLpaSponsored: pickTri(detailOrg.isLpaSponsored, baseOrg.isLpaSponsored),
    auditHydrated: true,
    ownerName: detailOrg.ownerName || baseOrg.ownerName,
    phone: detailOrg.phone || baseOrg.phone,
    email: detailOrg.email || baseOrg.email,
    website: detailOrg.website || baseOrg.website,
    timeZone: detailOrg.timeZone || baseOrg.timeZone,
    nmlsId: detailOrg.nmlsId || baseOrg.nmlsId,
    primaryAe: detailOrg.primaryAe || baseOrg.primaryAe,
    address: detailOrg.address.hasAddress ? detailOrg.address : baseOrg.address,
    geocodeKey: detailOrg.address.hasAddress ? detailOrg.geocodeKey : baseOrg.geocodeKey,
    geocodeStatus: detailOrg.address.hasAddress ? 'pending' : baseOrg.geocodeStatus,
  };
}

async function ensureGeocodeCacheTable(pool) {
  if (!pool || tableEnsured) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tpo_org_geocode_cache (
        query_key VARCHAR(2048) PRIMARY KEY,
        latitude DOUBLE PRECISION,
        longitude DOUBLE PRECISION,
        display_name TEXT,
        source VARCHAR(64),
        precision VARCHAR(32),
        is_miss BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_tpo_org_geocode_updated ON tpo_org_geocode_cache (updated_at DESC)
    `);
    tableEnsured = true;
  } catch {
    /* optional cache table creation */
  }
}

async function getCachedGeocodeMap(keys, deps = {}) {
  const result = new Map();
  const uniqueKeys = [...new Set(keys.filter(Boolean))];
  if (uniqueKeys.length === 0) return result;

  const missing = [];
  for (const k of uniqueKeys) {
    if (memoryGeocodeCache.has(k)) {
      result.set(k, memoryGeocodeCache.get(k));
    } else {
      missing.push(k);
    }
  }

  if (missing.length === 0) return result;

  const pool = deps.pool !== undefined ? deps.pool : getPool();
  if (!pool) return result;

  await ensureGeocodeCacheTable(pool);
  try {
    const { rows } = await pool.query(
      `SELECT query_key, latitude, longitude, display_name, source, precision, is_miss
       FROM tpo_org_geocode_cache
       WHERE query_key = ANY($1::varchar[])`,
      [missing],
    );
    for (const row of rows || []) {
      const entry = row.is_miss
        ? {
            lat: null,
            lng: null,
            displayName: null,
            source: row.source || 'miss',
            precision: null,
            isMiss: true,
          }
        : {
            lat: row.latitude != null ? parseFloat(row.latitude) : NaN,
            lng: row.longitude != null ? parseFloat(row.longitude) : NaN,
            displayName: row.display_name || null,
            source: row.source || 'postgres-cache',
            precision: row.precision || 'street',
            isMiss: false,
          };
      if (!entry.isMiss && (Number.isNaN(entry.lat) || Number.isNaN(entry.lng))) {
        continue;
      }
      memoryGeocodeCache.set(row.query_key, entry);
      result.set(row.query_key, entry);
    }
  } catch {
    /* cache lookup is best-effort */
  }

  return result;
}

async function saveGeocodeCacheEntry(key, entry, deps = {}) {
  if (!key) return;
  memoryGeocodeCache.set(key, entry);

  const pool = deps.pool !== undefined ? deps.pool : getPool();
  if (!pool) return;

  await ensureGeocodeCacheTable(pool);
  try {
    await pool.query(
      `INSERT INTO tpo_org_geocode_cache (query_key, latitude, longitude, display_name, source, precision, is_miss, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       ON CONFLICT (query_key) DO UPDATE SET
         latitude = EXCLUDED.latitude,
         longitude = EXCLUDED.longitude,
         display_name = EXCLUDED.display_name,
         source = EXCLUDED.source,
         precision = EXCLUDED.precision,
         is_miss = EXCLUDED.is_miss,
         updated_at = NOW()`,
      [
        key,
        entry.isMiss ? null : entry.lat,
        entry.isMiss ? null : entry.lng,
        entry.isMiss ? null : entry.displayName || null,
        String(entry.source || (entry.isMiss ? 'miss' : 'forward-geocode')),
        entry.isMiss ? null : entry.precision || null,
        Boolean(entry.isMiss),
      ],
    );
  } catch {
    /* cache persist is best-effort */
  }
}

async function hydrateDetails(orgs, { apiServer, request, hydrateCap, basePath }) {
  const toHydrate = orgs.filter((o) => o && o.id).slice(0, hydrateCap);
  let hydrated = 0;
  let index = 0;

  async function worker() {
    while (index < toHydrate.length) {
      const org = toHydrate[index++];
      const url = buildUrl(apiServer, `${basePath}/${encodeURIComponent(org.id)}`);
      try {
        const res = await request({ method: 'get', url });
        if (res.status >= 200 && res.status < 300 && res.data && typeof res.data === 'object') {
          const merged = mergeOrgDetail(org, res.data);
          Object.assign(org, merged);
          hydrated += 1;
        }
      } catch {
        /* skip failed individual detail lookup */
      }
    }
  }

  const workers = [];
  const count = Math.min(HYDRATE_CONCURRENCY, toHydrate.length);
  for (let i = 0; i < count; i += 1) {
    workers.push(worker());
  }
  await Promise.all(workers);

  return {
    detailsHydrated: hydrated,
    detailsTruncated: orgs.filter((o) => o && o.id).length > hydrateCap,
  };
}

function summarizeCounts(items) {
  let geocodedCount = 0;
  let pendingGeocodeCount = 0;
  let missCount = 0;
  let noAddressCount = 0;
  let mfaEnabledCount = 0;
  let mfaDisabledCount = 0;
  let mfaUnknownCount = 0;
  for (const org of items) {
    if (org.geocodeStatus === 'cached' && Number.isFinite(org.lat) && Number.isFinite(org.lng)) {
      geocodedCount += 1;
    } else if (org.geocodeStatus === 'pending') {
      pendingGeocodeCount += 1;
    } else if (org.geocodeStatus === 'miss') {
      missCount += 1;
    } else {
      noAddressCount += 1;
    }
    if (org.isMfaEnabled === true) mfaEnabledCount += 1;
    else if (org.isMfaEnabled === false) mfaDisabledCount += 1;
    else mfaUnknownCount += 1;
  }
  return {
    geocodedCount,
    pendingGeocodeCount,
    missCount,
    noAddressCount,
    mfaEnabledCount,
    mfaDisabledCount,
    mfaUnknownCount,
  };
}

/**
 * Fetch all external organizations from Encompass V3 with defensive fallbacks,
 * pagination guards, optional detail hydration, parent address inheritance, and
 * cached geocode attachment.
 */
export async function fetchAllExternalOrgs(options = {}, deps = {}) {
  const encompassEnv = getCurrentEnv();
  const filterKey = buildFilterKey(options);
  const cacheKey = `${encompassEnv}|${filterKey}`;
  const bypassCache = options.refresh === true || options.refresh === 'true' || Boolean(deps.request);

  if (!bypassCache) {
    const cached = listCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      // Re-attach fresh geocode cache state so newly geocoded pins appear immediately.
      const items = cached.items.map((org) => ({ ...org, address: { ...org.address } }));
      const geocodeMap = await getCachedGeocodeMap(
        items.map((o) => o.geocodeKey).filter(Boolean),
        deps,
      );
      applyGeocodeMapToOrgs(items, geocodeMap);
      const counts = summarizeCounts(items);
      return {
        encompassEnv,
        count: items.length,
        ...counts,
        truncated: cached.truncated,
        detailsHydrated: cached.detailsHydrated,
        detailsTruncated: cached.detailsTruncated,
        items,
      };
    }
  }

  const request = deps.request || encompassJsonRequest;
  const apiServer = deps.apiServer || getApiServer();
  const rawLimit = Number(options.limit);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0
    ? Math.min(Math.floor(rawLimit), MAX_PAGE_LIMIT)
    : DEFAULT_PAGE_LIMIT;
  const rawMax = Number(options.maxOrgs);
  const maxOrgs = Number.isFinite(rawMax) && rawMax > 0
    ? Math.min(Math.floor(rawMax), MAX_ORGS_CAP)
    : DEFAULT_MAX_ORGS;
  const hydrateCap = Number.isFinite(Number(options.hydrateCap))
    ? Math.max(0, Math.floor(Number(options.hydrateCap)))
    : DEFAULT_HYDRATE_CAP;
  const isRecursive = options.isRecursive === undefined ? 'true' : String(options.isRecursive);

  const baseQuery = { isRecursive };
  if (options.orgTypes) baseQuery.orgTypes = cleanStr(options.orgTypes);
  if (options.parentOrgId) baseQuery.parentOrgId = cleanStr(options.parentOrgId);
  if (options.tpoId) baseQuery.tpoId = cleanStr(options.tpoId);

  let basePath = '/encompass/v3/settings/externalOrganizations/tpos';
  let entitiesParam = { entities: 'companyDetails' };
  let start = 0;
  let pageCount = 0;
  let truncated = false;
  const seenIds = new Set();
  const rawItems = [];

  while (pageCount < MAX_PAGES && rawItems.length < maxOrgs) {
    const query = { ...baseQuery, ...entitiesParam, start, limit };
    let res = await request({ method: 'get', url: buildUrl(apiServer, basePath, query) });

    if (pageCount === 0 && res.status === 400 && entitiesParam.entities) {
      // Retry with capitalized Entities param.
      entitiesParam = { Entities: 'companyDetails' };
      res = await request({
        method: 'get',
        url: buildUrl(apiServer, basePath, { ...baseQuery, ...entitiesParam, start, limit }),
      });
      if (res.status === 400) {
        // Retry without entities param.
        entitiesParam = {};
        res = await request({
          method: 'get',
          url: buildUrl(apiServer, basePath, { ...baseQuery, start, limit }),
        });
      }
    }

    if (pageCount === 0 && res.status === 404 && basePath.includes('/settings/')) {
      // Fall back to legacy route.
      basePath = '/encompass/v3/externalOrganizations/tpos';
      entitiesParam = {};
      res = await request({
        method: 'get',
        url: buildUrl(apiServer, basePath, { ...baseQuery, start, limit }),
      });
    }

    if (res.status < 200 || res.status >= 300) {
      throw buildUpstreamError(`Encompass GET ${basePath}`, res.status, res.data);
    }

    const pageItems = extractListItems(res.data);
    if (pageItems.length === 0) break;

    let added = 0;
    for (const item of pageItems) {
      const id = cleanStr(
        item?.id ??
          item?.entityId ??
          item?.externalOrganizationId ??
          item?.companyDetails?.organizationId ??
          item?.organizationId ??
          '',
      );
      if (id) {
        if (seenIds.has(id)) continue;
        seenIds.add(id);
      }
      rawItems.push(item);
      added += 1;
      if (rawItems.length >= maxOrgs) {
        truncated = true;
        break;
      }
    }

    pageCount += 1;
    if (added === 0) break;
    if (pageItems.length < limit) break;
    start += limit;
    if (pageCount >= MAX_PAGES && rawItems.length < maxOrgs) {
      truncated = true;
    }
  }

  const orgs = rawItems.map(normalizeExternalOrg).filter(Boolean);

  let detailsHydrated = 0;
  let detailsTruncated = false;
  if (orgs.length > 0 && orgs.every((o) => !o.address.hasAddress) && hydrateCap > 0) {
    const hydration = await hydrateDetails(orgs, { apiServer, request, hydrateCap, basePath });
    detailsHydrated = hydration.detailsHydrated;
    detailsTruncated = hydration.detailsTruncated;
  }

  resolveInheritedAddresses(orgs);

  if (!deps.request) {
    listCache.set(cacheKey, {
      expiresAt: Date.now() + LIST_CACHE_TTL_MS,
      items: orgs.map((o) => ({
        ...o,
        address: { ...o.address },
        lat: null,
        lng: null,
        geocodeStatus: o.address?.hasAddress && o.geocodeKey ? 'pending' : 'no_address',
        geocodeSource: null,
        geocodePrecision: null,
      })),
      truncated,
      detailsHydrated,
      detailsTruncated,
    });
  }

  const geocodeMap = await getCachedGeocodeMap(
    orgs.map((o) => o.geocodeKey).filter(Boolean),
    deps,
  );
  applyGeocodeMapToOrgs(orgs, geocodeMap);

  const counts = summarizeCounts(orgs);
  return {
    encompassEnv,
    count: orgs.length,
    ...counts,
    truncated,
    detailsHydrated,
    detailsTruncated,
    items: orgs,
  };
}

function applyGeocodeMapToOrgs(orgs, geocodeMap) {
  for (const org of orgs) {
    if (!org.address?.hasAddress || !org.geocodeKey) {
      org.lat = null;
      org.lng = null;
      org.geocodeStatus = 'no_address';
      org.geocodeSource = null;
      org.geocodePrecision = null;
      continue;
    }
    const entry = geocodeMap.get(org.geocodeKey);
    if (!entry) {
      org.lat = null;
      org.lng = null;
      org.geocodeStatus = 'pending';
      org.geocodeSource = null;
      org.geocodePrecision = null;
    } else if (entry.isMiss) {
      org.lat = null;
      org.lng = null;
      org.geocodeStatus = 'miss';
      org.geocodeSource = entry.source || 'miss';
      org.geocodePrecision = null;
    } else {
      org.lat = entry.lat;
      org.lng = entry.lng;
      org.geocodeStatus = 'cached';
      org.geocodeSource = entry.source || 'cache';
      org.geocodePrecision = entry.precision || 'street';
    }
  }
}

/**
 * Forward-geocode a batch of up to 25 deduplicated addresses with street-then-city/ZIP fallback.
 */
export async function geocodeExternalOrgBatch(addresses = [], deps = {}) {
  if (!Array.isArray(addresses) || addresses.length === 0) {
    return { results: {} };
  }

  const geocode = deps.geocode || geocodeAddressFree;
  const deduped = new Map();
  for (const item of addresses.slice(0, MAX_GEOCODE_BATCH)) {
    if (!item || typeof item !== 'object') continue;
    const key = cleanStr(item.key) ? cleanStr(item.key).toLowerCase() : buildGeocodeKey(item);
    if (!key || deduped.has(key)) continue;
    deduped.set(key, {
      key,
      street1: cleanStr(item.street1 || ''),
      city: cleanStr(item.city || ''),
      state: cleanStr(item.state || '').toUpperCase(),
      zip: cleanStr(item.zip || ''),
      formatted: cleanStr(item.formatted || ''),
    });
  }

  const keys = [...deduped.keys()];
  const cachedMap = await getCachedGeocodeMap(keys, deps);
  const results = {};

  for (const [key, addr] of deduped.entries()) {
    const cached = cachedMap.get(key);
    if (cached) {
      results[key] = cached.isMiss
        ? {
            lat: null,
            lng: null,
            status: 'miss',
            source: cached.source || 'miss',
            precision: null,
            displayName: null,
            cached: true,
          }
        : {
            lat: cached.lat,
            lng: cached.lng,
            status: 'ok',
            source: cached.source || 'cache',
            precision: cached.precision || 'street',
            displayName: cached.displayName || null,
            cached: true,
          };
      continue;
    }

    const zip5 = normalizeZip5(addr.zip);
    const fullQueryParts = [addr.street1, addr.city, addr.state, addr.zip].filter(Boolean);
    const fullQuery = fullQueryParts.length
      ? `${fullQueryParts.join(', ')}, USA`
      : addr.formatted
        ? `${addr.formatted}, USA`
        : '';

    let hit = null;
    let precision = null;

    if (fullQuery) {
      try {
        const res = await geocode(fullQuery, addr.state || null);
        if (res && Number.isFinite(res.latitude) && Number.isFinite(res.longitude)) {
          hit = res;
          precision = addr.street1 ? 'street' : 'city_zip';
        }
      } catch {
        hit = null;
      }
    }

    if (!hit && ((addr.city && addr.state) || zip5)) {
      const fallbackQuery = addr.city && addr.state
        ? [addr.city, addr.state, zip5, 'USA'].filter(Boolean).join(', ')
        : [zip5, addr.state, 'USA'].filter(Boolean).join(', ');
      if (fallbackQuery && fallbackQuery !== fullQuery) {
        try {
          const res = await geocode(fallbackQuery, addr.state || null);
          if (res && Number.isFinite(res.latitude) && Number.isFinite(res.longitude)) {
            hit = res;
            precision = 'city_zip';
          }
        } catch {
          hit = null;
        }
      }
    }

    if (hit) {
      const entry = {
        lat: hit.latitude,
        lng: hit.longitude,
        displayName: hit.display_name || null,
        source: hit.source || 'nominatim',
        precision: precision || 'street',
        isMiss: false,
      };
      await saveGeocodeCacheEntry(key, entry, deps);
      results[key] = {
        lat: entry.lat,
        lng: entry.lng,
        status: 'ok',
        source: entry.source,
        precision: entry.precision,
        displayName: entry.displayName,
        cached: false,
      };
    } else {
      const missEntry = {
        lat: null,
        lng: null,
        displayName: null,
        source: 'miss',
        precision: null,
        isMiss: true,
      };
      await saveGeocodeCacheEntry(key, missEntry, deps);
      results[key] = {
        lat: null,
        lng: null,
        status: 'miss',
        source: 'miss',
        precision: null,
        displayName: null,
        cached: false,
      };
    }
  }

  return { results };
}

function validateAndDedupeOrgIds(orgIds, maxCount) {
  if (!Array.isArray(orgIds) || orgIds.length === 0) {
    throw makeBadRequest('orgIds must be a non-empty array');
  }
  const seen = new Set();
  const cleanIds = [];
  for (const rawId of orgIds) {
    const safeId = assertSafePathParam('orgId', rawId);
    if (!seen.has(safeId)) {
      seen.add(safeId);
      cleanIds.push(safeId);
    }
  }
  if (cleanIds.length === 0) {
    throw makeBadRequest('orgIds must contain at least one valid organization ID');
  }
  if (maxCount && cleanIds.length > maxCount) {
    throw makeBadRequest(`Too many organizations in batch (${cleanIds.length} > max ${maxCount})`);
  }
  return cleanIds;
}

function extractUpstreamErrorMessage(data, status) {
  return (
    (typeof data === 'string' && data.trim()) ||
    data?.details ||
    data?.summary ||
    data?.message ||
    data?.error ||
    `HTTP ${status}`
  );
}

/**
 * Live audit (GET full org detail) for up to 20 external organizations per batch.
 * Preserves partial failures without aborting the batch.
 */
export async function auditExternalOrgsBatch(orgIds = [], deps = {}) {
  const cleanIds = validateAndDedupeOrgIds(orgIds, MAX_AUDIT_BATCH);
  const encompassEnv = getCurrentEnv();
  const request = deps.request || encompassJsonRequest;
  const apiServer = deps.apiServer || getApiServer();
  const results = new Array(cleanIds.length);
  let nextIdx = 0;
  let okCount = 0;
  let errorCount = 0;

  async function worker() {
    while (nextIdx < cleanIds.length) {
      const idx = nextIdx++;
      const id = cleanIds[idx];
      const primaryUrl = buildUrl(
        apiServer,
        `/encompass/v3/settings/externalOrganizations/tpos/${encodeURIComponent(id)}`,
      );
      try {
        let res = await request({ method: 'get', url: primaryUrl });
        if (res.status === 404) {
          const legacyUrl = buildUrl(
            apiServer,
            `/encompass/v3/externalOrganizations/tpos/${encodeURIComponent(id)}`,
          );
          res = await request({ method: 'get', url: legacyUrl });
        }
        if (res.status >= 200 && res.status < 300 && res.data && typeof res.data === 'object') {
          const org = normalizeExternalOrg(res.data);
          if (org) {
            if (!org.id) org.id = id;
            org.auditHydrated = true;
          }
          okCount += 1;
          results[idx] = { id, ok: true, status: res.status, error: null, org };
        } else {
          errorCount += 1;
          results[idx] = {
            id,
            ok: false,
            status: res.status,
            error: extractUpstreamErrorMessage(res.data, res.status),
            org: null,
          };
        }
      } catch (err) {
        errorCount += 1;
        results[idx] = {
          id,
          ok: false,
          status: err?.statusCode || 502,
          error: err?.message || 'Request failed',
          org: null,
        };
      }
    }
  }

  const workers = [];
  const count = Math.min(AUDIT_CONCURRENCY, cleanIds.length);
  for (let i = 0; i < count; i += 1) {
    workers.push(worker());
  }
  await Promise.all(workers);

  return {
    encompassEnv,
    checkedCount: cleanIds.length,
    okCount,
    errorCount,
    results,
  };
}

/**
 * Dry-run preview or live bulk PATCH of external organizations.
 * Live writes require confirm: true and are capped at 20 organizations per request.
 */
export async function massUpdateExternalOrgs(
  { orgIds, changes, dryRun = true, confirm = false } = {},
  deps = {},
) {
  const encompassEnv = getCurrentEnv();
  const isDryRun = dryRun !== false;
  const maxIds = isDryRun ? MAX_DRY_RUN_ORGS : MAX_LIVE_UPDATE_BATCH;
  const cleanIds = validateAndDedupeOrgIds(orgIds, maxIds);
  const patchPayload = buildSafeExternalOrgPatch(changes);

  if (isDryRun) {
    return {
      encompassEnv,
      dryRun: true,
      targetCount: cleanIds.length,
      orgIds: cleanIds,
      patchPayload,
      results: [],
    };
  }

  if (confirm !== true) {
    throw makeBadRequest('Confirmation required for live mass update (set confirm: true)');
  }

  const request = deps.request || encompassJsonRequest;
  const apiServer = deps.apiServer || getApiServer();
  const results = new Array(cleanIds.length);
  let nextIdx = 0;
  let updatedCount = 0;
  let failedCount = 0;

  async function worker() {
    while (nextIdx < cleanIds.length) {
      const idx = nextIdx++;
      const id = cleanIds[idx];
      const url = buildUrl(
        apiServer,
        `/encompass/v3/settings/externalOrganizations/tpos/${encodeURIComponent(id)}`,
        { view: 'entity' },
      );
      try {
        const res = await request({ method: 'patch', url, data: patchPayload });
        if (res.status >= 200 && res.status < 300) {
          let org = null;
          if (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
            org = normalizeExternalOrg(res.data);
            if (org) {
              if (!org.id) org.id = id;
              org.auditHydrated = true;
            }
          }
          updatedCount += 1;
          results[idx] = { id, ok: true, status: res.status, error: null, org };
        } else {
          failedCount += 1;
          results[idx] = {
            id,
            ok: false,
            status: res.status,
            error: extractUpstreamErrorMessage(res.data, res.status),
            org: null,
          };
        }
      } catch (err) {
        failedCount += 1;
        results[idx] = {
          id,
          ok: false,
          status: err?.statusCode || 502,
          error: err?.message || 'Request failed',
          org: null,
        };
      }
    }
  }

  const workers = [];
  const count = Math.min(UPDATE_CONCURRENCY, cleanIds.length);
  for (let i = 0; i < count; i += 1) {
    workers.push(worker());
  }
  await Promise.all(workers);

  if (updatedCount > 0) {
    const prefix = `${encompassEnv}|`;
    for (const key of [...listCache.keys()]) {
      if (key.startsWith(prefix)) listCache.delete(key);
    }
  }

  return {
    encompassEnv,
    dryRun: false,
    targetCount: cleanIds.length,
    updatedCount,
    failedCount,
    patchPayload,
    results,
  };
}

export function clearExternalOrgsCache() {
  listCache.clear();
  memoryGeocodeCache.clear();
  tableEnsured = false;
}

export default {
  EXTERNAL_ORG_PATCH_FIELDS,
  buildGeocodeKey,
  buildSafeExternalOrgPatch,
  normalizeExternalOrg,
  resolveInheritedAddresses,
  extractListItems,
  fetchAllExternalOrgs,
  geocodeExternalOrgBatch,
  auditExternalOrgsBatch,
  massUpdateExternalOrgs,
  clearExternalOrgsCache,
};
