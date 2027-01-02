/**
 * Governor / federal disaster declarations API
 * Development work by David Lane
 */
import {
  listGovernorDeclarations,
  attachLoanCounts,
  attachPolicyHoldMatches,
  getLastGovernorSyncMeta,
  buildGovernorDeclarationsCsv,
  getGovernorDeclaration,
  createGovernorDeclaration,
  updateGovernorDeclaration,
  deleteGovernorDeclaration,
  syncGovernorDeclarationsFromOpenFema,
  threeMonthsAgoIso,
} from '../services/governor-declarations.service.js';
import { isExcludedLenderState } from '../lib/lender-footprint.js';
import { getFinanceWriteUser } from '../lib/finance-session.js';
import { getBearerToken } from '../lib/disaster-refresh-auth.js';
import { safeErrorDetails } from '../lib/disaster-http.js';

function resolveActor(req) {
  const user = getFinanceWriteUser(req);
  if (user) return user;
  if (req?.headers?.['x-disaster-refresh-token'] || getBearerToken(req)) return 'api-token';
  return null;
}

function statusFor(code) {
  if (
    code === 'KIND_INVALID' ||
    code === 'STATE_INVALID' ||
    code === 'DATE_INVALID' ||
    code === 'TITLE_REQUIRED' ||
    code === 'SOURCE_URL_INVALID' ||
    code === 'END_BEFORE_BEGIN' ||
    code === 'AREA_INVALID' ||
    code === 'STATUS_INVALID'
  ) {
    return 400;
  }
  if (code === 'DUPLICATE_ID' || code === 'FEMA_ROW_READONLY') return 409;
  return 500;
}

function messageFor(code) {
  switch (code) {
    case 'KIND_INVALID':
      return 'kind must be governor_order, federal_dr, federal_em, or federal_fm';
    case 'STATE_INVALID':
      return 'state must be a two-letter code';
    case 'DATE_INVALID':
      return 'Dates must be YYYY-MM-DD';
    case 'END_BEFORE_BEGIN':
      return 'Incident end date cannot be before the incident begin date';
    case 'AREA_INVALID':
      return 'Each area needs a name and, when specified, a 5-digit county FIPS code';
    case 'STATUS_INVALID':
      return 'status must be active, escalated, expired, or rescinded';
    case 'TITLE_REQUIRED':
      return 'incidentTitle is required';
    case 'SOURCE_URL_INVALID':
      return 'Source URL must be a full web address starting with https:// or http://';
    case 'DUPLICATE_ID':
      return 'This state already has a declaration with that ID';
    case 'FEMA_ROW_READONLY':
      return 'This row comes from FEMA. Only its notes can be changed.';
    default:
      return 'Governor declarations request failed';
  }
}

const TERRITORIES = new Set(['AS', 'GU', 'MP', 'PR', 'VI']);

function applySecondaryFilters(rows, query = {}) {
  let out = rows;
  const q = String(query.q || '').trim().toLowerCase();
  if (q) {
    out = out.filter((r) => {
      const areasText = (r.areas || []).map((a) => a.name).join(' ');
      const hay = [r.declarationId, r.incidentTitle, r.incidentType, r.areaSummary, areasText, r.notes, r.state]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }
  if (query.loansOnly === '1' || query.loansOnly === 'true') {
    out = out.filter((r) => (r.loanCount || 0) > 0);
  }
  if (query.iaOnly === '1' || query.iaOnly === 'true') {
    out = out.filter((r) => (r.assistance?.individual || 0) > 0);
  }
  if (query.inFootprint === '1' || query.inFootprint === 'true') {
    out = out.filter((r) => !isExcludedLenderState(r.state) && !TERRITORIES.has(String(r.state || '').toUpperCase()));
  }
  if (query.needsPolicy === '1' || query.needsPolicy === 'true') {
    out = out.filter((r) => (r.loanCount || 0) > 0 && !r.policyHold);
  }
  return out;
}

async function hydrateDeclarations(rows) {
  const withLoans = await attachLoanCounts(rows);
  return attachPolicyHoldMatches(withLoans);
}

export async function listDeclarations(req, res) {
  try {
    const sinceQuery = req.query.since;
    const rows = await listGovernorDeclarations({
      since: sinceQuery === undefined ? undefined : sinceQuery,
      state: req.query.state,
      kind: req.query.kind,
    });
    const hydrated = await hydrateDeclarations(rows);
    const declarations = applySecondaryFilters(hydrated, req.query);
    return res.json({
      success: true,
      declarations,
      count: declarations.length,
      defaultSince: threeMonthsAgoIso(),
      lastSync: getLastGovernorSyncMeta(),
    });
  } catch (err) {
    const code = err?.code || 'LIST_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function exportCsv(req, res) {
  try {
    const sinceQuery = req.query.since;
    const rows = await listGovernorDeclarations({
      since: sinceQuery === undefined ? undefined : sinceQuery,
      state: req.query.state,
      kind: req.query.kind,
    });
    const hydrated = await hydrateDeclarations(rows);
    const declarations = applySecondaryFilters(hydrated, req.query);
    const csv = buildGovernorDeclarationsCsv(declarations);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="governor-declarations.csv"');
    return res.send(csv);
  } catch (err) {
    const code = err?.code || 'EXPORT_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function getDeclaration(req, res) {
  try {
    const row = await getGovernorDeclaration(req.params.id);
    if (!row) return res.status(404).json({ success: false, error: 'Not found' });
    const [declaration] = await hydrateDeclarations([row]);
    return res.json({ success: true, declaration });
  } catch (err) {
    console.error('governor-declarations getDeclaration:', err.message);
    return res.status(500).json({ success: false, error: 'Get failed', details: safeErrorDetails(err) });
  }
}

export async function createDeclaration(req, res) {
  try {
    const declaration = await createGovernorDeclaration(req.body || {}, { actor: resolveActor(req) });
    return res.status(201).json({ success: true, declaration });
  } catch (err) {
    const code = err?.code || 'CREATE_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function updateDeclaration(req, res) {
  try {
    const declaration = await updateGovernorDeclaration(req.params.id, req.body || {}, { actor: resolveActor(req) });
    if (!declaration) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, declaration });
  } catch (err) {
    const code = err?.code || 'UPDATE_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function deleteDeclaration(req, res) {
  try {
    const ok = await deleteGovernorDeclaration(req.params.id);
    if (!ok) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true });
  } catch (err) {
    const code = err?.code || 'DELETE_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function syncFromOpenFema(req, res) {
  try {
    const since = req.body?.since || req.query?.since;
    const result = await syncGovernorDeclarationsFromOpenFema(since ? { since } : {});
    if (result.error) {
      return res.status(502).json({
        success: false,
        error: result.error,
        result,
      });
    }
    return res.json({ success: true, result });
  } catch (err) {
    console.error('governor-declarations syncFromOpenFema:', err.message);
    return res.status(500).json({ success: false, error: 'Sync failed', details: safeErrorDetails(err) });
  }
}
