/**
 * Development work by David Lane
 *
 * Thin HTTP controller for Encompass TPO External Organizations endpoints.
 */
import {
  auditExternalOrgsBatch,
  fetchAllExternalOrgs,
  geocodeExternalOrgBatch,
  massUpdateExternalOrgs,
} from '../services/encompass-tpo.service.js';

function sendError(res, error, fallback) {
  const status = error.statusCode || error.response?.status || 500;
  const safeStatus = status >= 400 && status < 600 ? status : 500;
  const upstream = error.upstream || error.response?.data || null;
  console.error(fallback, error.message, upstream ? { upstream } : '');
  return res.status(safeStatus).json({
    error: fallback,
    details: error.message,
    upstream: upstream
      ? {
          summary: upstream.summary,
          details: upstream.details,
          errors: upstream.errors,
          message: upstream.message,
        }
      : null,
  });
}

export async function getExternalOrgs(req, res) {
  try {
    const result = await fetchAllExternalOrgs({
      orgTypes: req.query.orgTypes,
      parentOrgId: req.query.parentOrgId,
      tpoId: req.query.tpoId,
      isRecursive: req.query.isRecursive,
      limit: req.query.limit,
      maxOrgs: req.query.maxOrgs,
      refresh: req.query.refresh === 'true' || req.query.refresh === '1',
    });
    res.set('Cache-Control', 'no-store');
    return res.json(result);
  } catch (error) {
    return sendError(res, error, 'Failed to fetch Encompass external organizations');
  }
}

export async function postGeocodeExternalOrgs(req, res) {
  try {
    const addresses = req.body?.addresses;
    if (!Array.isArray(addresses)) {
      return res.status(400).json({ error: 'Request body must include an addresses array' });
    }
    if (addresses.length === 0) {
      return res.json({ results: {} });
    }
    if (addresses.length > 25) {
      return res.status(400).json({ error: 'Maximum 25 addresses per geocode batch' });
    }
    const result = await geocodeExternalOrgBatch(addresses);
    return res.json(result);
  } catch (error) {
    return sendError(res, error, 'Failed to geocode external organization addresses');
  }
}

export async function postAuditExternalOrgs(req, res) {
  try {
    const orgIds = req.body?.orgIds;
    if (!Array.isArray(orgIds)) {
      return res.status(400).json({ error: 'Request body must include an orgIds array' });
    }
    const result = await auditExternalOrgsBatch(orgIds);
    return res.json(result);
  } catch (error) {
    return sendError(res, error, 'Failed to audit external organizations');
  }
}

export async function postMassUpdateExternalOrgs(req, res) {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Request body must be a JSON object' });
    }
    if (!Array.isArray(body.orgIds)) {
      return res.status(400).json({ error: 'Request body must include an orgIds array' });
    }
    if (!body.changes || typeof body.changes !== 'object' || Array.isArray(body.changes)) {
      return res.status(400).json({ error: 'Request body must include a changes object' });
    }
    const result = await massUpdateExternalOrgs({
      orgIds: body.orgIds,
      changes: body.changes,
      dryRun: body.dryRun !== false,
      confirm: body.confirm === true,
    });
    return res.json(result);
  } catch (error) {
    return sendError(res, error, 'Failed to mass update external organizations');
  }
}
