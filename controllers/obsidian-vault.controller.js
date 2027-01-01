/**
 * Obsidian Vault API controller — thin wrapper over the folder or Postgres vault store
 * Development work by David Lane
 */
import { canEditVault, vaultStore } from '../lib/obsidian-vault-access.js';

function statusFor(code) {
  switch (code) {
    case 'INVALID_PATH':
    case 'INVALID_CONTENT':
    case 'UNSUPPORTED_EXTENSION':
      return 400;
    case 'FORBIDDEN_PATH':
      return 403;
    case 'NOTE_NOT_FOUND':
    case 'VAULT_NOT_FOUND':
      return 404;
    case 'CONFLICT':
      return 409;
    case 'FILE_TOO_LARGE':
      return 413;
    case 'VAULT_NOT_CONFIGURED':
      return 503;
    default:
      return 500;
  }
}

function sendError(res, err) {
  const code = err?.code || 'VAULT_ERROR';
  const payload = {
    success: false,
    error: err?.message || 'Obsidian vault request failed',
    code,
  };
  if (err?.currentVersion) payload.currentVersion = err.currentVersion;
  if (err?.currentMtimeMs) payload.currentMtimeMs = err.currentMtimeMs;
  return res.status(statusFor(code)).json(payload);
}

export async function status(req, res) {
  try {
    const info = await vaultStore().getVaultStatus();
    const canEdit = canEditVault(req);
    return res.json({
      success: true,
      ...info,
      writable: info.writable && canEdit,
      signInToEdit: info.writable && !canEdit,
    });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function tree(_req, res) {
  try {
    const data = await vaultStore().getVaultTree();
    return res.json({ success: true, ...data });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function graph(_req, res) {
  try {
    const data = await vaultStore().getVaultGraph();
    return res.json({ success: true, ...data });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function search(req, res) {
  try {
    const data = await vaultStore().searchVault(req.query.q || '', { limit: req.query.limit });
    return res.json({ success: true, ...data });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function getNote(req, res) {
  try {
    const note = await vaultStore().readNote(req.query.path || '');
    return res.json({ success: true, note });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function postNote(req, res) {
  try {
    const note = await vaultStore().createNote({
      path: req.body?.path || '',
      content: req.body?.content,
    });
    return res.status(201).json({ success: true, note });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function putNote(req, res) {
  try {
    const note = await vaultStore().updateNote({
      path: req.body?.path || '',
      content: req.body?.content,
      expectedVersion: req.body?.expectedVersion,
    });
    return res.json({ success: true, note });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function postFolder(req, res) {
  try {
    const folder = await vaultStore().createFolder(req.body?.path || '');
    return res.status(201).json({ success: true, folder });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function patchRename(req, res) {
  try {
    const result = await vaultStore().renameEntry({
      from: req.body?.from || '',
      to: req.body?.to || '',
    });
    return res.json({ success: true, ...result });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function deleteNote(req, res) {
  try {
    const result = await vaultStore().deleteEntry(req.query.path || req.body?.path || '');
    return res.json({ success: true, ...result });
  } catch (err) {
    return sendError(res, err);
  }
}
