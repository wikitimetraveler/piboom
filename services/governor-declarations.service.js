/**
 * Governor / federal disaster declarations desk — editable working list.
 * Federal DR/EM/FM rows come from live OpenFEMA (same cadence as the disaster feed).
 * Governor orders are staff-entered real executive orders (no static seed file).
 * Development work by David Lane
 */
import crypto from 'node:crypto';
import { getPool } from './database.service.js';
import { countLoansByAreaKey } from './disaster-policy.service.js';
import { fetchWithRetry } from '../lib/disaster-http.js';

export const DECLARATION_KINDS = Object.freeze([
  'governor_order',
  'federal_dr',
  'federal_em',
  'federal_fm',
]);

export const DECLARATION_SOURCES = Object.freeze(['openfema', 'manual']);

export const DECLARATION_STATUSES = Object.freeze([
  'active',
  'escalated',
  'expired',
  'rescinded',
]);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const OPENFEMA_PAGE_SIZE = 1000;
const OPENFEMA_MAX_PAGES = 10;
const POLICY_STATUS_RANK = { active: 0, draft: 1, ended: 2 };

let activeSyncPromise = null;
/** @type {object|null} */
let lastSyncMeta = null;

const CREATE_SQL = `
CREATE TABLE IF NOT EXISTS governor_disaster_declarations (
  id UUID PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('governor_order', 'federal_dr', 'federal_em', 'federal_fm')),
  state CHAR(2) NOT NULL,
  declared_date DATE NOT NULL,
  declaration_id TEXT,
  incident_title TEXT NOT NULL,
  incident_begin_date DATE,
  area_summary TEXT,
  source_url TEXT,
  notes TEXT,
  source TEXT NOT NULL DEFAULT 'manual'
    CHECK (source IN ('openfema', 'manual')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gov_decl_declared_date
  ON governor_disaster_declarations (declared_date DESC);
CREATE INDEX IF NOT EXISTS idx_gov_decl_state
  ON governor_disaster_declarations (state);
CREATE INDEX IF NOT EXISTS idx_gov_decl_kind
  ON governor_disaster_declarations (kind);
ALTER TABLE governor_disaster_declarations
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('openfema', 'manual')),
  ADD COLUMN IF NOT EXISTS incident_end_date DATE,
  ADD COLUMN IF NOT EXISTS incident_type TEXT,
  ADD COLUMN IF NOT EXISTS ia_filing_deadline DATE,
  ADD COLUMN IF NOT EXISTS areas JSONB,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'escalated', 'expired', 'rescinded')),
  ADD COLUMN IF NOT EXISTS expiration_date DATE,
  ADD COLUMN IF NOT EXISTS related_declaration_id TEXT,
  ADD COLUMN IF NOT EXISTS created_by TEXT,
  ADD COLUMN IF NOT EXISTS updated_by TEXT;

-- States number their orders independently, so an ID is only unique within a state.
DROP INDEX IF EXISTS idx_gov_decl_declaration_id_unique;
CREATE UNIQUE INDEX IF NOT EXISTS idx_gov_decl_state_declaration_id_unique
  ON governor_disaster_declarations (state, declaration_id)
  WHERE declaration_id IS NOT NULL AND declaration_id <> '';
`;

/** Row property → column, in insert order. */
const COLUMNS = Object.freeze({
  kind: 'kind',
  state: 'state',
  declaredDate: 'declared_date',
  declarationId: 'declaration_id',
  incidentTitle: 'incident_title',
  incidentType: 'incident_type',
  incidentBeginDate: 'incident_begin_date',
  incidentEndDate: 'incident_end_date',
  iaFilingDeadline: 'ia_filing_deadline',
  areaSummary: 'area_summary',
  areas: 'areas',
  sourceUrl: 'source_url',
  notes: 'notes',
  source: 'source',
  status: 'status',
  expirationDate: 'expiration_date',
  relatedDeclarationId: 'related_declaration_id',
  createdBy: 'created_by',
  updatedBy: 'updated_by',
});

function columnValues(row) {
  return Object.keys(COLUMNS).map((key) => {
    const value = row[key] ?? null;
    return key === 'areas' && value ? JSON.stringify(value) : value;
  });
}

/** @type {Map<string, object>} */
const memoryRows = new Map();
let memoryReady = false;

function declarationError(code) {
  const err = new Error(code);
  err.code = code;
  return err;
}

function asDate(v) {
  if (v == null || v === '') return null;
  const s = String(v).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

function dateOnly(v) {
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return null;
    const pad = (n) => String(n).padStart(2, '0');
    return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`;
  }
  return asDate(v);
}

function normalizeState(v) {
  const s = String(v || '')
    .trim()
    .toUpperCase();
  if (!/^[A-Z]{2}$/.test(s)) return null;
  return s;
}

function normalizeKind(v) {
  const k = String(v || '')
    .trim()
    .toLowerCase();
  return DECLARATION_KINDS.includes(k) ? k : null;
}

function trimOrNull(v) {
  if (v == null) return null;
  const s = String(v).trim();
  return s || null;
}

/** Links are rendered as anchors, so only web addresses are accepted. */
function webUrlOrNull(v) {
  const s = trimOrNull(v);
  if (!s) return null;
  let url;
  try {
    url = new URL(s);
  } catch {
    throw declarationError('SOURCE_URL_INVALID');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw declarationError('SOURCE_URL_INVALID');
  return s;
}

function requireTitle(v) {
  const t = String(v || '').trim();
  if (!t) throw declarationError('TITLE_REQUIRED');
  return t;
}

function normalizeSource(v, fallback = 'manual') {
  const s = String(v || '')
    .trim()
    .toLowerCase();
  return DECLARATION_SOURCES.includes(s) ? s : fallback;
}

function normalizeStatus(v, fallback = 'active') {
  if (v == null || v === '') return fallback;
  const s = String(v).trim().toLowerCase();
  return DECLARATION_STATUSES.includes(s) ? s : null;
}

function formatAreaSummary(areas = []) {
  const areaList = areas.map((a) => a.name).filter(Boolean);
  if (areaList.length === 1) return areaList[0];
  if (areaList.length > 1) {
    const shown = areaList.slice(0, 3).join(', ');
    const more = areaList.length - 3;
    return more > 0 ? `${areaList.length} areas including ${shown} and ${more} more` : shown;
  }
  return null;
}

function normalizeManualAreas(rawAreas) {
  if (rawAreas == null) return null;
  if (!Array.isArray(rawAreas)) throw declarationError('AREA_INVALID');
  const seen = new Set();
  const out = [];
  for (const item of rawAreas) {
    if (!item || typeof item !== 'object') throw declarationError('AREA_INVALID');
    const statewide = Boolean(item.statewide);
    const name = trimOrNull(item.name) || (statewide ? 'Statewide' : null);
    if (!name) throw declarationError('AREA_INVALID');
    let countyFips = null;
    if (!statewide && item.countyFips != null && String(item.countyFips).trim() !== '') {
      const f = String(item.countyFips).trim();
      if (!/^\d{5}$/.test(f)) throw declarationError('AREA_INVALID');
      countyFips = f;
    }
    const key = statewide ? 'statewide' : `${countyFips || ''}:${name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      name,
      countyFips,
      statewide,
      ia: Boolean(item.ia),
      pa: Boolean(item.pa),
    });
  }
  return out.length ? out.sort((a, b) => a.name.localeCompare(b.name)) : null;
}

/** How many designated areas have Individual and Public Assistance; FEMA sets both per county. */
function summarizeAssistance(areas) {
  if (!areas?.length) return null;
  return {
    areas: areas.length,
    individual: areas.filter((a) => a.ia).length,
    public: areas.filter((a) => a.pa).length,
  };
}

function mapRow(row) {
  if (!row) return null;
  const areas = Array.isArray(row.areas) ? row.areas : null;
  return {
    id: row.id,
    kind: row.kind,
    state: row.state,
    declaredDate: dateOnly(row.declared_date ?? row.declaredDate),
    declarationId: row.declaration_id ?? row.declarationId ?? null,
    incidentTitle: row.incident_title ?? row.incidentTitle,
    incidentType: row.incident_type ?? row.incidentType ?? null,
    incidentBeginDate: dateOnly(row.incident_begin_date ?? row.incidentBeginDate),
    incidentEndDate: dateOnly(row.incident_end_date ?? row.incidentEndDate),
    iaFilingDeadline: dateOnly(row.ia_filing_deadline ?? row.iaFilingDeadline),
    areaSummary: row.area_summary ?? row.areaSummary ?? null,
    areas,
    assistance: summarizeAssistance(areas),
    sourceUrl: row.source_url ?? row.sourceUrl ?? null,
    notes: row.notes ?? null,
    source: normalizeSource(row.source, 'manual'),
    status: normalizeStatus(row.status, 'active') || 'active',
    expirationDate: dateOnly(row.expiration_date ?? row.expirationDate),
    relatedDeclarationId: row.related_declaration_id ?? row.relatedDeclarationId ?? null,
    createdBy: row.created_by ?? row.createdBy ?? null,
    updatedBy: row.updated_by ?? row.updatedBy ?? null,
    createdAt: row.created_at ?? row.createdAt ?? null,
    updatedAt: row.updated_at ?? row.updatedAt ?? null,
  };
}

function normalizeInput(body = {}, { partial = false } = {}) {
  const out = {};

  if (!partial || body.kind !== undefined) {
    const kind = normalizeKind(body.kind);
    if (!kind) throw declarationError('KIND_INVALID');
    out.kind = kind;
  }

  if (!partial || body.state !== undefined) {
    const state = normalizeState(body.state);
    if (!state) throw declarationError('STATE_INVALID');
    out.state = state;
  }

  if (!partial || body.declaredDate !== undefined) {
    const declaredDate = asDate(body.declaredDate);
    if (!declaredDate) throw declarationError('DATE_INVALID');
    out.declaredDate = declaredDate;
  }

  if (!partial || body.incidentTitle !== undefined) {
    out.incidentTitle = requireTitle(body.incidentTitle);
  }

  if (!partial || body.incidentType !== undefined) {
    out.incidentType = trimOrNull(body.incidentType);
  }

  if (!partial || body.declarationId !== undefined) {
    out.declarationId = trimOrNull(body.declarationId);
  }

  if (!partial || body.relatedDeclarationId !== undefined) {
    out.relatedDeclarationId = trimOrNull(body.relatedDeclarationId);
  }

  if (!partial || body.status !== undefined) {
    const status = normalizeStatus(body.status, 'active');
    if (!status) throw declarationError('STATUS_INVALID');
    out.status = status;
  }

  for (const key of ['incidentBeginDate', 'incidentEndDate', 'expirationDate']) {
    if (partial && body[key] === undefined) continue;
    const blank = body[key] == null || body[key] === '';
    const date = blank ? null : asDate(body[key]);
    if (!blank && !date) throw declarationError('DATE_INVALID');
    out[key] = date;
  }

  if (out.incidentBeginDate && out.incidentEndDate && out.incidentEndDate < out.incidentBeginDate) {
    throw declarationError('END_BEFORE_BEGIN');
  }

  if (!partial || body.areas !== undefined) {
    out.areas = normalizeManualAreas(body.areas);
  }

  if (!partial || body.areaSummary !== undefined) {
    out.areaSummary = trimOrNull(body.areaSummary);
  }
  if (out.areas?.length && !out.areaSummary && (!partial || body.areaSummary === undefined || !trimOrNull(body.areaSummary))) {
    out.areaSummary = formatAreaSummary(out.areas);
  }

  if (!partial || body.sourceUrl !== undefined) {
    out.sourceUrl = webUrlOrNull(body.sourceUrl);
  }
  if (!partial || body.notes !== undefined) {
    out.notes = trimOrNull(body.notes);
  }

  return out;
}

function ensureMemoryReady() {
  memoryReady = true;
}

export async function initGovernorDeclarationsSchema() {
  const pool = getPool();
  if (!pool) {
    console.warn('⚠️  Database pool not initialized; governor_disaster_declarations schema skipped (memory mode)');
    ensureMemoryReady();
    return { mode: 'memory', count: memoryRows.size };
  }
  await pool.query(CREATE_SQL);
  const countRes = await pool.query('SELECT COUNT(*)::int AS n FROM governor_disaster_declarations');
  const n = countRes.rows[0]?.n ?? 0;
  console.log(`✅ Governor declarations schema ensured (${n} rows)`);
  return { mode: 'postgres', count: n };
}

/**
 * List declarations. Filters: since (YYYY-MM-DD), state, kind.
 * Default since = three months before today when since is omitted.
 */
export async function listGovernorDeclarations(filters = {}) {
  const pool = getPool();
  const since =
    filters.since === null || filters.since === ''
      ? null
      : filters.since
        ? asDate(filters.since)
        : threeMonthsAgoIso();
  if (filters.since && !since && filters.since !== null && filters.since !== '') {
    throw declarationError('DATE_INVALID');
  }
  const state = filters.state ? normalizeState(filters.state) : null;
  if (filters.state && !state) throw declarationError('STATE_INVALID');
  const kind = filters.kind ? normalizeKind(filters.kind) : null;
  if (filters.kind && !kind) throw declarationError('KIND_INVALID');

  if (!pool) {
    ensureMemoryReady();
    let rows = [...memoryRows.values()].map(mapRow);
    if (since) rows = rows.filter((r) => r.declaredDate >= since);
    if (state) rows = rows.filter((r) => r.state === state);
    if (kind) rows = rows.filter((r) => r.kind === kind);
    rows.sort((a, b) => {
      const d = String(b.declaredDate).localeCompare(String(a.declaredDate));
      if (d) return d;
      return String(b.id).localeCompare(String(a.id));
    });
    return rows;
  }

  const clauses = [];
  const params = [];
  if (since) {
    params.push(since);
    clauses.push(`declared_date >= $${params.length}`);
  }
  if (state) {
    params.push(state);
    clauses.push(`state = $${params.length}`);
  }
  if (kind) {
    params.push(kind);
    clauses.push(`kind = $${params.length}`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const res = await pool.query(
    `SELECT * FROM governor_disaster_declarations ${where}
     ORDER BY declared_date DESC, id DESC`,
    params
  );
  return res.rows.map(mapRow);
}

export async function getGovernorDeclaration(id) {
  const key = String(id || '').trim();
  if (!key) return null;
  const pool = getPool();
  if (!pool) {
    ensureMemoryReady();
    return mapRow(memoryRows.get(key) || null);
  }
  if (!UUID_RE.test(key)) return null;
  const res = await pool.query('SELECT * FROM governor_disaster_declarations WHERE id = $1', [key]);
  return mapRow(res.rows[0] || null);
}

function normalizeFemaMatchKey(value) {
  const s = String(value || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!s) return null;
  const m = /^(DR|EM|FM|FS)-?(\d+)/.exec(s);
  if (m) return `${m[1]}-${m[2]}`;
  if (/^\d+$/.test(s)) return s;
  return s;
}

/**
 * Attach matching Policy Desk event info (`policyHold`) onto declarations when Postgres is active.
 * Never throws if Policy Desk tables are absent.
 */
export async function attachPolicyHoldMatches(declarations = []) {
  if (!declarations.length) return [];
  const pool = getPool();
  if (!pool) {
    return declarations.map((d) => ({ ...d, policyHold: null }));
  }

  let policyRows = [];
  try {
    const res = await pool.query(
      `SELECT e.id, e.kind, e.status, e.event_name, e.fema_declaration_number,
              array_agg(DISTINCT a.state) FILTER (WHERE a.state IS NOT NULL) AS states
       FROM disaster_policy_events e
       LEFT JOIN disaster_policy_areas a ON a.event_id = e.id
       GROUP BY e.id`
    );
    policyRows = res.rows || [];
  } catch (err) {
    console.warn('⚠️  Governor declarations policy hold lookup unavailable:', err.message);
    return declarations.map((d) => ({ ...d, policyHold: null }));
  }

  const byFema = new Map();
  const byStateTitle = new Map();

  const preferBetter = (existing, candidate) => {
    if (!existing) return candidate;
    const rankA = POLICY_STATUS_RANK[existing.status] ?? 99;
    const rankB = POLICY_STATUS_RANK[candidate.status] ?? 99;
    return rankB < rankA ? candidate : existing;
  };

  for (const row of policyRows) {
    const summary = {
      id: row.id,
      kind: row.kind,
      status: row.status,
      eventName: row.event_name,
      femaDeclarationNumber: row.fema_declaration_number || null,
    };
    const femaKey = normalizeFemaMatchKey(row.fema_declaration_number);
    if (femaKey) {
      byFema.set(femaKey, preferBetter(byFema.get(femaKey), summary));
    }
    const titleKey = String(row.event_name || '').trim().toLowerCase();
    const states = Array.isArray(row.states) ? row.states : [];
    if (titleKey) {
      for (const st of states) {
        const key = `${String(st).trim().toUpperCase()}|${titleKey}`;
        byStateTitle.set(key, preferBetter(byStateTitle.get(key), summary));
      }
    }
  }

  return declarations.map((d) => {
    const femaKey = normalizeFemaMatchKey(d.declarationId);
    const titleKey = `${String(d.state || '').trim().toUpperCase()}|${String(d.incidentTitle || '').trim().toLowerCase()}`;
    const policyHold =
      (femaKey && byFema.get(femaKey)) ||
      (d.incidentTitle ? byStateTitle.get(titleKey) : null) ||
      null;
    return { ...d, policyHold };
  });
}

export function getLastGovernorSyncMeta() {
  return lastSyncMeta ? { ...lastSyncMeta } : null;
}

function csvEscapeCell(value) {
  let str = value == null ? '' : String(value);
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** RFC-4180 + formula-safe CSV builder for Governor Declarations exports. */
export function buildGovernorDeclarationsCsv(declarations = []) {
  const headers = [
    'Declared Date',
    'State',
    'Kind',
    'Status',
    'Declaration ID',
    'Incident Type',
    'Incident Title',
    'Incident Begin',
    'Incident End',
    'IA Areas',
    'PA Areas',
    'Total Areas',
    'IA Filing Deadline',
    'Areas Summary',
    'Loans Exposed',
    'Policy Hold',
    'Source',
    'Source URL',
    'Notes',
  ];
  const lines = [headers.map(csvEscapeCell).join(',')];
  for (const r of declarations) {
    const hold = r.policyHold ? `${r.policyHold.kind}:${r.policyHold.status}` : '';
    lines.push(
      [
        r.declaredDate || '',
        r.state || '',
        r.kind || '',
        r.status || 'active',
        r.declarationId || '',
        r.incidentType || '',
        r.incidentTitle || '',
        r.incidentBeginDate || '',
        r.incidentEndDate || '',
        r.assistance ? r.assistance.individual : '',
        r.assistance ? r.assistance.public : '',
        r.assistance ? r.assistance.areas : (r.areas?.length || ''),
        r.iaFilingDeadline || '',
        r.areaSummary || '',
        r.loanCount == null ? '' : r.loanCount,
        hold,
        r.source || '',
        r.sourceUrl || '',
        r.notes || '',
      ]
        .map(csvEscapeCell)
        .join(',')
    );
  }
  return `${lines.join('\r\n')}\r\n`;
}

/**
 * Add the number of pipeline loans in each declaration's areas. loanCount is null when it cannot be
 * known: no county list (governor orders), only tribal areas, or no loan data.
 */
export async function attachLoanCounts(declarations = []) {
  const lookups = declarations.flatMap((d) =>
    (d.areas || [])
      .filter((a) => a.statewide || a.countyFips)
      .map((a) => ({
        key: d.id,
        state: d.state,
        countyFips: a.countyFips,
        countyName: countyMatchName(a.name),
        statewide: a.statewide,
      }))
  );
  let counts = null;
  try {
    counts = await countLoansByAreaKey(lookups);
  } catch (err) {
    console.warn('⚠️  Governor declarations loan counts unavailable:', err.message);
  }
  const countable = new Set(lookups.map((l) => l.key));
  return declarations.map((d) => ({
    ...d,
    loanCount: counts && countable.has(d.id) ? counts.get(d.id) || 0 : null,
  }));
}

async function insertRow(fields) {
  const now = new Date().toISOString();
  const row = { ...fields, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
  await assertIdAvailable(row);
  const pool = getPool();
  if (!pool) {
    ensureMemoryReady();
    memoryRows.set(row.id, row);
    return mapRow(row);
  }
  const columns = Object.values(COLUMNS);
  await writeOrDuplicate(() =>
    pool.query(
      `INSERT INTO governor_disaster_declarations (id, ${columns.join(', ')})
       VALUES ($1, ${columns.map((_, i) => `$${i + 2}`).join(', ')})`,
      [row.id, ...columnValues(row)]
    )
  );
  return getGovernorDeclaration(row.id);
}

async function saveRow(next) {
  await assertIdAvailable(next);
  const pool = getPool();
  if (!pool) {
    memoryRows.set(next.id, { ...next, updatedAt: new Date().toISOString() });
    return mapRow(memoryRows.get(next.id));
  }
  await writeOrDuplicate(() =>
    pool.query(
      `UPDATE governor_disaster_declarations SET
        ${Object.values(COLUMNS).map((c, i) => `${c} = $${i + 2}`).join(', ')},
        updated_at = NOW()
       WHERE id = $1`,
      [next.id, ...columnValues(next)]
    )
  );
  return getGovernorDeclaration(next.id);
}

async function assertIdAvailable(row) {
  const holder = await findByDeclarationId(row.state, row.declarationId);
  if (holder && holder.id !== row.id) throw declarationError('DUPLICATE_ID');
}

/** The unique index still decides when two saves race past assertIdAvailable. */
async function writeOrDuplicate(write) {
  try {
    await write();
  } catch (err) {
    if (err?.code === '23505') throw declarationError('DUPLICATE_ID');
    throw err;
  }
}

/** Staff entry. Only the OpenFEMA sync may create rows marked as FEMA's. */
export async function createGovernorDeclaration(body = {}, { actor = null } = {}) {
  const cleanActor = trimOrNull(actor);
  return insertRow({
    ...normalizeInput(body),
    source: 'manual',
    createdBy: cleanActor,
    updatedBy: cleanActor,
  });
}

/**
 * Staff edit. FEMA's rows are refreshed on every sync, so only their notes can be changed here.
 */
export async function updateGovernorDeclaration(id, body = {}, { actor = null } = {}) {
  const existing = await getGovernorDeclaration(id);
  if (!existing) return null;
  const patch = normalizeInput(body, { partial: true });
  if (existing.source === 'openfema' && Object.keys(patch).some((key) => key !== 'notes')) {
    throw declarationError('FEMA_ROW_READONLY');
  }
  const merged = { ...existing, ...patch, updatedBy: trimOrNull(actor) || existing.updatedBy || null };
  if (merged.incidentBeginDate && merged.incidentEndDate && merged.incidentEndDate < merged.incidentBeginDate) {
    throw declarationError('END_BEFORE_BEGIN');
  }
  return saveRow(merged);
}

export async function deleteGovernorDeclaration(id) {
  const existing = await getGovernorDeclaration(id);
  if (!existing) return false;
  if (existing.source === 'openfema') throw declarationError('FEMA_ROW_READONLY');
  const pool = getPool();
  if (!pool) {
    memoryRows.delete(existing.id);
    return true;
  }
  await pool.query('DELETE FROM governor_disaster_declarations WHERE id = $1', [existing.id]);
  return true;
}

export function threeMonthsAgoIso(from = new Date()) {
  const d = new Date(from);
  d.setMonth(d.getMonth() - 3);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function kindFromFemaType(declarationType) {
  const t = String(declarationType || '')
    .trim()
    .toUpperCase();
  if (t === 'DR') return 'federal_dr';
  if (t === 'EM') return 'federal_em';
  if (t === 'FM' || t === 'FS') return 'federal_fm';
  return null;
}

function titleCaseWords(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

/** County name as the loans table writes it; null for places a loan's county cannot name. */
function countyMatchName(name) {
  if (/\(city\)\s*$/i.test(name)) return null;
  return (
    String(name)
      .replace(/\s*\([^)]*\)\s*$/, '')
      .replace(/\s+(County|Parish|Borough|Census Area|Municipality|Municipio)$/i, '')
      .trim() || null
  );
}

/** One designated area. Tribal and other non-county areas have no FIPS (county code 000). */
function openFemaArea(item, name) {
  const stateFips = String(item.fipsStateCode ?? '').trim();
  const countyFips = String(item.fipsCountyCode ?? '').trim();
  const isCounty = stateFips && countyFips && !/^0+$/.test(countyFips);
  return {
    name,
    countyFips: isCounty ? `${stateFips.padStart(2, '0')}${countyFips.padStart(3, '0')}` : null,
    statewide: /^statewide$/i.test(name),
    // FEMA now reports Individual Assistance as the Individuals and Households (IH) program.
    ia: Boolean(item.iaProgramDeclared || item.ihProgramDeclared),
    pa: Boolean(item.paProgramDeclared),
  };
}

function laterDate(a, b) {
  if (!a || !b) return a || b || null;
  return a > b ? a : b;
}

/**
 * Collapse OpenFEMA county rows into one desk row per declaration.
 * Exported for unit tests.
 */
export function aggregateOpenFemaDeclarations(rows = []) {
  /** @type {Map<string, object>} */
  const byId = new Map();
  for (const item of rows) {
    const declarationId =
      trimOrNull(item.femaDeclarationString) ||
      (item.disasterNumber != null && item.state
        ? `${String(item.declarationType || 'DR').toUpperCase()}-${item.disasterNumber}-${String(item.state).toUpperCase()}`
        : null);
    if (!declarationId) continue;
    const kind = kindFromFemaType(item.declarationType);
    if (!kind) continue;
    const state = normalizeState(item.state);
    if (!state) continue;
    const declaredDate = asDate(item.declarationDate);
    if (!declaredDate) continue;

    const titleRaw = trimOrNull(item.declarationTitle) || trimOrNull(item.incidentType) || 'Disaster declaration';
    const incidentTitle = titleCaseWords(titleRaw);
    const incidentBeginDate = asDate(item.incidentBeginDate);
    const areaName =
      trimOrNull(item.designatedArea) ||
      (trimOrNull(item.county) ? `${trimOrNull(item.county)} County` : null);
    const disasterNumber = item.disasterNumber != null ? String(item.disasterNumber) : null;
    const sourceUrl = disasterNumber ? `https://www.fema.gov/disaster/${disasterNumber}` : null;

    let agg = byId.get(declarationId);
    if (!agg) {
      agg = {
        kind,
        state,
        declaredDate,
        declarationId,
        incidentTitle,
        incidentType: trimOrNull(item.incidentType),
        incidentBeginDate,
        incidentEndDate: null,
        iaFilingDeadline: null,
        areas: new Map(),
        sourceUrl,
      };
      byId.set(declarationId, agg);
    } else {
      if (declaredDate < agg.declaredDate) agg.declaredDate = declaredDate;
      if (incidentBeginDate && (!agg.incidentBeginDate || incidentBeginDate < agg.incidentBeginDate)) {
        agg.incidentBeginDate = incidentBeginDate;
      }
      if (incidentTitle && incidentTitle.length > (agg.incidentTitle || '').length) {
        agg.incidentTitle = incidentTitle;
      }
    }
    agg.incidentEndDate = laterDate(agg.incidentEndDate, asDate(item.incidentEndDate));
    agg.iaFilingDeadline = laterDate(agg.iaFilingDeadline, asDate(item.lastIAFilingDate));
    if (areaName) {
      const area = openFemaArea(item, areaName);
      const seen = agg.areas.get(areaName);
      agg.areas.set(areaName, seen ? { ...seen, ia: seen.ia || area.ia, pa: seen.pa || area.pa } : area);
    }
  }

  return [...byId.values()].map((agg) => {
    const areas = [...agg.areas.values()].sort((a, b) => a.name.localeCompare(b.name));
    const areaSummary = formatAreaSummary(areas);
    return {
      kind: agg.kind,
      state: agg.state,
      declaredDate: agg.declaredDate,
      declarationId: agg.declarationId,
      incidentTitle: agg.incidentTitle,
      incidentType: agg.incidentType,
      incidentBeginDate: agg.incidentBeginDate,
      incidentEndDate: agg.incidentEndDate,
      iaFilingDeadline: areas.some((a) => a.ia) ? agg.iaFilingDeadline : null,
      areaSummary,
      areas,
      sourceUrl: agg.sourceUrl,
      notes: null,
      source: 'openfema',
      status: 'active',
    };
  });
}

async function findByDeclarationId(state, declarationId) {
  const key = trimOrNull(declarationId);
  if (!key) return null;
  const pool = getPool();
  if (!pool) {
    ensureMemoryReady();
    for (const row of memoryRows.values()) {
      if (row.state === state && row.declarationId === key) return mapRow(row);
    }
    return null;
  }
  const res = await pool.query(
    `SELECT * FROM governor_disaster_declarations WHERE state = $1 AND declaration_id = $2 LIMIT 1`,
    [state, key]
  );
  return mapRow(res.rows[0] || null);
}

/** Write FEMA's version of a declaration, keeping staff notes. Returns true when it was new. */
async function upsertFederalFromSync(payload) {
  const existing = await findByDeclarationId(payload.state, payload.declarationId);
  if (!existing) {
    await insertRow(payload);
    return true;
  }
  await saveRow({ ...existing, ...payload, notes: existing.notes });
  return false;
}

async function recordGovernorSyncStatus(summary) {
  lastSyncMeta = {
    at: new Date().toISOString(),
    fetched: summary.fetched ?? 0,
    unique: summary.unique ?? 0,
    inserted: summary.inserted ?? 0,
    updated: summary.updated ?? 0,
    removed: summary.removed ?? 0,
    pages: summary.pages ?? 0,
    complete: Boolean(summary.complete),
    since: summary.since || null,
    error: summary.error || null,
  };
  const pool = getPool();
  if (!pool) return;
  try {
    if (summary.error) {
      await pool.query(
        `INSERT INTO disaster_ingest_status (source, last_attempt_at, last_error, updated_at)
         VALUES ('openfema_governor', NOW(), $1, NOW())
         ON CONFLICT (source) DO UPDATE SET
           last_attempt_at = NOW(),
           last_error = EXCLUDED.last_error,
           updated_at = NOW()`,
        [String(summary.error).slice(0, 500)]
      );
    } else {
      await pool.query(
        `INSERT INTO disaster_ingest_status (source, last_attempt_at, last_success_at, last_error, last_inserted, last_fetched, updated_at)
         VALUES ('openfema_governor', NOW(), NOW(), NULL, $1, $2, NOW())
         ON CONFLICT (source) DO UPDATE SET
           last_attempt_at = NOW(),
           last_success_at = NOW(),
           last_error = NULL,
           last_inserted = EXCLUDED.last_inserted,
           last_fetched = EXCLUDED.last_fetched,
           updated_at = NOW()`,
        [Number(summary.inserted || 0), Number(summary.fetched || 0)]
      );
    }
  } catch {
    // Table may not exist in minimal setups or unit tests.
  }
}

async function runOpenFemaSync(options = {}) {
  const since = asDate(options.since) || threeMonthsAgoIso();
  const isCustomFetch = Boolean(options.fetchImpl);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    const out = { fetched: 0, unique: 0, inserted: 0, updated: 0, removed: 0, pages: 0, complete: false, since, error: 'fetch unavailable' };
    await recordGovernorSyncStatus(out);
    return out;
  }

  const baseUrl = 'https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries';
  // Match disasters.service ingestFema OData style (unquoted YYYY-MM-DD).
  const filter = `declarationDate ge ${since}`;
  const maxPages = Number.isFinite(options.maxPages) && options.maxPages > 0 ? options.maxPages : OPENFEMA_MAX_PAGES;
  const pageSize = Number.isFinite(options.pageSize) && options.pageSize > 0 ? options.pageSize : OPENFEMA_PAGE_SIZE;

  const rows = [];
  let pages = 0;
  let complete = false;

  try {
    console.log(`📣 Governor declarations: syncing live OpenFEMA since ${since}`);
    for (let page = 0; page < maxPages; page += 1) {
      const skip = page * pageSize;
      const url = `${baseUrl}?$filter=${encodeURIComponent(filter)}&$top=${pageSize}&$skip=${skip}&$orderby=${encodeURIComponent('declarationDate desc,id asc')}`;
      const fetchOpts = {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'DevConnectLabs-GovernorDeclarations/1.0',
        },
      };
      const resp = isCustomFetch
        ? await fetchImpl(url, fetchOpts)
        : await fetchWithRetry(url, fetchOpts, { timeoutMs: 20_000, retries: 2 });
      if (!resp.ok) {
        throw new Error(`OpenFEMA ${resp.status} ${resp.statusText}`);
      }
      const data = await resp.json();
      const pageRows = Array.isArray(data?.DisasterDeclarationsSummaries)
        ? data.DisasterDeclarationsSummaries
        : [];
      rows.push(...pageRows);
      pages += 1;
      if (pageRows.length < pageSize) {
        complete = true;
        break;
      }
    }
  } catch (err) {
    console.warn('⚠️  Governor declarations OpenFEMA sync failed:', err.message);
    const out = { fetched: rows.length, unique: 0, inserted: 0, updated: 0, removed: 0, pages, complete: false, since, error: err.message };
    await recordGovernorSyncStatus(out);
    return out;
  }

  const aggregated = aggregateOpenFemaDeclarations(rows);
  const syncedIds = new Set(aggregated.map((r) => r.declarationId));
  let inserted = 0;
  let updated = 0;

  for (const payload of aggregated) {
    if (await upsertFederalFromSync(payload)) inserted += 1;
    else updated += 1;
  }

  // Only prune expired OpenFEMA rows when pagination completed cleanly AND returned data.
  // Never wipe rows on an empty or truncated upstream response.
  let removed = 0;
  if (complete && syncedIds.size > 0) {
    const pool = getPool();
    if (!pool) {
      ensureMemoryReady();
      for (const [id, row] of [...memoryRows.entries()]) {
        if (
          row.source === 'openfema' &&
          ['federal_dr', 'federal_em', 'federal_fm'].includes(row.kind) &&
          row.declarationId &&
          !row.notes &&
          !syncedIds.has(row.declarationId)
        ) {
          memoryRows.delete(id);
          removed += 1;
        }
      }
    } else {
      const res = await pool.query(
        `DELETE FROM governor_disaster_declarations
         WHERE source = 'openfema'
           AND kind IN ('federal_dr', 'federal_em', 'federal_fm')
           AND declaration_id IS NOT NULL
           AND notes IS NULL
           AND (declared_date < $2::date OR NOT (declaration_id = ANY($1::text[])))`,
        [[...syncedIds], since]
      );
      removed = res.rowCount || 0;
    }
  }

  const summary = {
    fetched: rows.length,
    unique: aggregated.length,
    inserted,
    updated,
    removed,
    pages,
    complete,
    since,
  };
  await recordGovernorSyncStatus(summary);
  console.log(
    `📣 Governor declarations: OpenFEMA sync complete (pages ${summary.pages}, complete=${summary.complete}, fetched ${summary.fetched}, unique ${summary.unique}, inserted ${summary.inserted}, updated ${summary.updated}, removed ${summary.removed})`
  );
  return summary;
}

/**
 * Pull live OpenFEMA DisasterDeclarationsSummaries for the last ~3 months and upsert
 * federal DR/EM/FM rows. Preserves staff governor_order rows and existing notes.
 * Runs with the disaster feed refresh (daily scheduler, refresh script, POST /refresh).
 * Uses a single-flight lock for live syncs so concurrent callers share one run.
 */
export async function syncGovernorDeclarationsFromOpenFema(options = {}) {
  if (options.fetchImpl) {
    return runOpenFemaSync(options);
  }
  if (activeSyncPromise) {
    return activeSyncPromise;
  }
  activeSyncPromise = runOpenFemaSync(options).finally(() => {
    activeSyncPromise = null;
  });
  return activeSyncPromise;
}

export function resetGovernorDeclarationsMemoryForTests() {
  memoryRows.clear();
  memoryReady = false;
  lastSyncMeta = null;
  activeSyncPromise = null;
}

export default {
  initGovernorDeclarationsSchema,
  listGovernorDeclarations,
  getGovernorDeclaration,
  attachLoanCounts,
  attachPolicyHoldMatches,
  getLastGovernorSyncMeta,
  buildGovernorDeclarationsCsv,
  createGovernorDeclaration,
  updateGovernorDeclaration,
  deleteGovernorDeclaration,
  syncGovernorDeclarationsFromOpenFema,
  aggregateOpenFemaDeclarations,
  threeMonthsAgoIso,
  resetGovernorDeclarationsMemoryForTests,
  DECLARATION_KINDS,
  DECLARATION_SOURCES,
  DECLARATION_STATUSES,
};
