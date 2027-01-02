/**
 * Disaster Policy Desk API
 * Development work by David Lane
 */
import {
  createPolicyEvent,
  listPolicyEvents,
  getPolicyEvent,
  appendPolicyAreas,
  setPolicyStatus,
  updatePolicyEvent,
  deletePolicyEvent,
  removePolicyArea,
  updatePolicyAreas,
  findImpactedLoans,
  previewImpactedLoans,
  listFemaCountiesByDisasterNumber,
} from '../services/disaster-policy.service.js';
import { safeErrorDetails } from '../lib/disaster-http.js';

function statusFor(code) {
  if (
    code === 'KIND_INVALID' ||
    code === 'STATUS_INVALID' ||
    code === 'EVENT_NAME_REQUIRED' ||
    code === 'AREAS_REQUIRED' ||
    code === 'AREA_INVALID' ||
    code === 'AREA_NOT_FOUND' ||
    code === 'ZIP_INVALID' ||
    code === 'DATE_INVALID' ||
    code === 'AREA_PATCH_EMPTY' ||
    code === 'END_BEFORE_BEGIN'
  ) {
    return 400;
  }
  return 500;
}

function messageFor(code) {
  switch (code) {
    case 'KIND_INVALID':
      return 'kind must be declared or pending';
    case 'STATUS_INVALID':
      return 'status must be draft, active, or ended';
    case 'EVENT_NAME_REQUIRED':
      return 'eventName is required';
    case 'AREAS_REQUIRED':
      return 'Select at least one county (or ZIP) area';
    case 'AREA_INVALID':
      return 'Each area needs state, countyCode (FIPS), and countyName';
    case 'AREA_NOT_FOUND':
      return 'Area not found on this event';
    case 'ZIP_INVALID':
      return 'zipCode must be a 5-digit ZIP Code';
    case 'DATE_INVALID':
      return 'Dates must be YYYY-MM-DD';
    case 'AREA_PATCH_EMPTY':
      return 'Send incidentEndDate and/or inspectionRequiredAppraisalsOnOrBefore';
    case 'END_BEFORE_BEGIN':
      return 'Incident Period End Date cannot be before the Incident Period Begin Date';
    default:
      return 'Disaster policy request failed';
  }
}

export async function createEvent(req, res) {
  try {
    const event = await createPolicyEvent(req.body || {});
    return res.status(201).json({ success: true, event });
  } catch (err) {
    const code = err?.code || 'CREATE_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function listEvents(req, res) {
  try {
    const events = await listPolicyEvents({
      kind: req.query.kind,
      status: req.query.status,
    });
    return res.json({ success: true, events, count: events.length });
  } catch (err) {
    console.error('disaster-policy listEvents:', err.message);
    return res.status(500).json({ success: false, error: 'List failed', details: safeErrorDetails(err) });
  }
}

export async function getEvent(req, res) {
  try {
    const event = await getPolicyEvent(req.params.id);
    if (!event) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, event });
  } catch (err) {
    console.error('disaster-policy getEvent:', err.message);
    return res.status(500).json({ success: false, error: 'Get failed', details: safeErrorDetails(err) });
  }
}

export async function updateEvent(req, res) {
  try {
    const event = await updatePolicyEvent(req.params.id, req.body || {});
    if (!event) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, event });
  } catch (err) {
    const code = err?.code || 'UPDATE_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function deleteEvent(req, res) {
  try {
    const result = await deletePolicyEvent(req.params.id);
    if (!result) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('disaster-policy deleteEvent:', err.message);
    return res.status(500).json({ success: false, error: 'Delete failed', details: safeErrorDetails(err) });
  }
}

export async function appendAreas(req, res) {
  try {
    const event = await appendPolicyAreas(req.params.id, req.body?.areas || []);
    if (!event) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, event });
  } catch (err) {
    const code = err?.code || 'APPEND_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function deleteArea(req, res) {
  try {
    const event = await removePolicyArea(req.params.id, req.params.areaId);
    if (!event) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, event });
  } catch (err) {
    const code = err?.code || 'AREA_DELETE_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function patchAreas(req, res) {
  try {
    const event = await updatePolicyAreas(req.params.id, req.body || {});
    if (!event) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, event });
  } catch (err) {
    const code = err?.code || 'AREA_UPDATE_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function patchStatus(req, res) {
  try {
    const event = await setPolicyStatus(req.params.id, req.body?.status);
    if (!event) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, event });
  } catch (err) {
    const code = err?.code || 'STATUS_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function impactedLoans(req, res) {
  try {
    const result = await findImpactedLoans(req.params.id);
    if (!result.event) return res.status(404).json({ success: false, error: 'Not found' });
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('disaster-policy impactedLoans:', err.message);
    return res.status(500).json({ success: false, error: 'Impact query failed', details: safeErrorDetails(err) });
  }
}

export async function impactPreview(req, res) {
  try {
    const result = await previewImpactedLoans(req.body?.areas || []);
    return res.json({ success: true, ...result });
  } catch (err) {
    const code = err?.code || 'PREVIEW_FAILED';
    return res.status(statusFor(code)).json({
      success: false,
      error: messageFor(code),
      code,
    });
  }
}

export async function femaCounties(req, res) {
  try {
    const result = await listFemaCountiesByDisasterNumber(req.params.disasterNumber);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('disaster-policy femaCounties:', err.message);
    return res.status(500).json({ success: false, error: 'FEMA counties query failed', details: safeErrorDetails(err) });
  }
}
