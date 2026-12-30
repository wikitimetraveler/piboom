/**
 * Obsidian Vault API controller — thin wrapper over services/obsidian-vault.service.js
 * Development work by David Lane
 */
import {
  getVaultStatus,
  getVaultTree,
  readNote,
  createNote,
  updateNote,
  createFolder,
  renameEntry,
  deleteEntry,
  searchVault,
} from '../services/obsidian-vault.service.js';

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

export async function status(_req, res) {
  try {
    const info = await getVaultStatus();
    return res.json({ success: true, ...info });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function tree(_req, res) {
  try {
    const data = await getVaultTree();
    return res.json({ success: true, ...data });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function search(req, res) {
  try {
    const data = await searchVault(req.query.q || '', { limit: req.query.limit });
    return res.json({ success: true, ...data });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function getNote(req, res) {
  try {
    const note = await readNote(req.query.path || '');
    return res.json({ success: true, note });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function postNote(req, res) {
  try {
    const note = await createNote({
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
    const note = await updateNote({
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
    const folder = await createFolder(req.body?.path || '');
    return res.status(201).json({ success: true, folder });
  } catch (err) {
    return sendError(res, err);
  }
}

export async function patchRename(req, res) {
  try {
    const result = await renameEntry({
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
    const result = await deleteEntry(req.query.path || req.body?.path || '');
    return res.json({ success: true, ...result });
  } catch (err) {
    return sendError(res, err);
  }
}
