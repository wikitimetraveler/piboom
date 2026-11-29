/**
 * File a parsed UAD PDF into the desk folder and the Encompass eFolder.
 * Development work by David Lane
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import axios from 'axios';
import { clearEncompassTokenCache, ensureEncompassToken } from './encompass-auth.service.js';
import { getEadSessionPdf } from './ead-appraisal.service.js';

const API_BASE_URL = process.env.ENCOMPASS_API_BASE || 'https://concept.api.elliemae.com/encompass/v1';
const LOAN_GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function eadFolderDir() {
  return process.env.EAD_FOLDER_DIR || path.join(process.cwd(), 'data', 'ead-folder');
}

export function encompassApiRoot() {
  return API_BASE_URL.replace(/\/encompass\/v\d+\/?$/i, '');
}

function httpError(message, statusCode, code) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

function upstreamError(err, fallback) {
  const status = err?.response?.status;
  if (!status) return err;
  const data = err.response.data;
  let detail = '';
  if (typeof data === 'string' && data.trim()) detail = data.trim().slice(0, 300);
  else if (data && typeof data === 'object') {
    detail = String(data.details || data.message || data.error_description || data.error || '').slice(0, 300);
  }
  const error = httpError(
    `${fallback} (HTTP ${status})${detail ? `: ${detail}` : ''}`,
    status >= 400 && status < 500 ? status : 502,
    'ENCOMPASS_UPSTREAM'
  );
  error.upstreamStatus = status;
  return error;
}

export function safeStoredPdfName(loanRef, originalName, when = new Date()) {
  const day = when.toISOString().slice(0, 10).replace(/-/g, '');
  const loan = String(loanRef || 'loan')
    .replace(/[^\w.-]+/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 40) || 'loan';
  let base = path.basename(String(originalName || 'appraisal.pdf')).replace(/[^\w.-]+/g, '_');
  if (!base.toLowerCase().endsWith('.pdf')) base = `${base}.pdf`;
  return `${day}-${loan}-${base}`;
}

async function uniqueStoredName(dir, name) {
  const ext = path.extname(name);
  const stem = name.slice(0, name.length - ext.length);
  let candidate = name;
  let n = 2;
  for (;;) {
    try {
      await fs.access(path.join(dir, candidate));
      candidate = `${stem}-${n}${ext}`;
      n += 1;
    } catch {
      return candidate;
    }
  }
}

export async function savePdfToFolder({ buffer, fileName, loanRef, folderDir, when }) {
  if (!buffer || !buffer.length) {
    throw httpError('Appraisal PDF is empty.', 400, 'PDF_REQUIRED');
  }
  const dir = folderDir || eadFolderDir();
  await fs.mkdir(dir, { recursive: true });
  const storedName = await uniqueStoredName(dir, safeStoredPdfName(loanRef, fileName, when));
  const full = path.join(dir, storedName);
  await fs.writeFile(full, buffer);
  return {
    name: storedName,
    bytes: buffer.length,
    downloadUrl: `/api/ead/folder/${encodeURIComponent(storedName)}`,
  };
}

export async function listEadFolder(folderDir) {
  const dir = folderDir || eadFolderDir();
  let names = [];
  try {
    names = await fs.readdir(dir);
  } catch (err) {
    if (err && err.code === 'ENOENT') return [];
    throw err;
  }
  const files = [];
  for (const name of names) {
    if (!name.toLowerCase().endsWith('.pdf')) continue;
    if (name !== path.basename(name) || name.includes('..')) continue;
    const full = path.join(dir, name);
    const st = await fs.stat(full);
    if (!st.isFile()) continue;
    files.push({
      name,
      bytes: st.size,
      savedAt: st.mtime.toISOString(),
      downloadUrl: `/api/ead/folder/${encodeURIComponent(name)}`,
    });
  }
  files.sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1));
  return files;
}

export async function readEadFolderFile(name, folderDir) {
  const safe = path.basename(String(name || ''));
  if (!safe || safe !== String(name || '') || !safe.toLowerCase().endsWith('.pdf') || safe.includes('..')) {
    return null;
  }
  const dir = folderDir || eadFolderDir();
  try {
    const buffer = await fs.readFile(path.join(dir, safe));
    return { buffer, fileName: safe, contentType: 'application/pdf' };
  } catch (err) {
    if (err && err.code === 'ENOENT') return null;
    throw err;
  }
}

async function resolveLoanId(loanRef, { http, token, apiRoot }) {
  const ref = String(loanRef || '').trim();
  if (!ref) throw httpError('Enter an Encompass loan number or loan id.', 400, 'LOAN_REQUIRED');
  if (LOAN_GUID.test(ref)) return ref;
  let res;
  try {
    res = await http.post(
      `${apiRoot}/encompass/v3/loanPipeline?limit=5`,
      {
        filter: { canonicalName: 'Loan.LoanNumber', value: ref, matchType: 'exact' },
        fields: ['Loan.LoanNumber'],
      },
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    throw upstreamError(err, 'Encompass loan lookup failed');
  }
  const rows = Array.isArray(res.data) ? res.data : [];
  const hit = rows.find((row) => row && row.loanId);
  if (!hit) throw httpError(`No Encompass loan found for ${ref}.`, 404, 'LOAN_NOT_FOUND');
  return hit.loanId;
}

async function uploadPdf(loanId, fileName, buffer, { http, token, apiRoot }) {
  let created;
  try {
    created = await http.post(
      `${apiRoot}/encompass/v3/loans/${encodeURIComponent(loanId)}/attachmentUploadUrl`,
      {
        file: { contentType: 'application/pdf', name: fileName, size: buffer.length },
        title: 'Appraisal Report',
      },
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    throw upstreamError(err, 'Encompass attachment URL request failed');
  }
  const upload = created.data || {};
  if (!upload.uploadUrl || !upload.attachmentId) {
    throw httpError('Encompass did not return an attachment upload URL.', 502, 'ENCOMPASS_UPLOAD');
  }
  try {
    await http.put(upload.uploadUrl, buffer, {
      headers: {
        Authorization: upload.authorizationHeader,
        'Content-Type': 'application/pdf',
      },
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });
  } catch (err) {
    throw upstreamError(err, 'Encompass PDF upload failed');
  }
  return upload.attachmentId;
}

async function placeInAppraisalFolder(loanId, attachmentId, { http, token, apiRoot }) {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  let docs = [];
  try {
    const listed = await http.get(`${apiRoot}/encompass/v3/loans/${encodeURIComponent(loanId)}/documents`, {
      headers,
    });
    docs = Array.isArray(listed.data) ? listed.data : [];
  } catch (err) {
    throw upstreamError(err, 'Encompass document list failed');
  }
  let documentId = (docs.find((doc) => /appraisal/i.test(doc?.title || '')) || {}).id || null;
  if (!documentId) {
    try {
      const created = await http.post(
        `${apiRoot}/encompass/v3/loans/${encodeURIComponent(loanId)}/documents?action=add&view=entity`,
        [{ title: 'Appraisal', description: 'UAD 3.6 URAR filed from the EAD desk' }],
        { headers }
      );
      const body = created.data;
      documentId = (Array.isArray(body) ? body[0] : body)?.id || null;
    } catch (err) {
      throw upstreamError(err, 'Encompass appraisal folder create failed');
    }
  }
  if (!documentId) return null;
  try {
    await http.patch(
      `${apiRoot}/encompass/v3/loans/${encodeURIComponent(loanId)}/documents/${encodeURIComponent(documentId)}/attachments?action=add`,
      [{ entityId: attachmentId, entityType: 'Attachment' }],
      { headers }
    );
  } catch (err) {
    throw upstreamError(err, 'Encompass appraisal folder assign failed');
  }
  return documentId;
}

async function fileToEncompass(loanRef, fileName, buffer, deps) {
  const http = deps.http || axios;
  const apiRoot = deps.apiRoot || encompassApiRoot();
  const getToken = deps.getToken || (() => ensureEncompassToken());
  const clearToken = deps.clearToken || clearEncompassTokenCache;

  const once = async (token) => {
    const loanId = await resolveLoanId(loanRef, { http, token, apiRoot });
    const attachmentId = await uploadPdf(loanId, fileName, buffer, { http, token, apiRoot });
    let documentId = null;
    let documentWarning = null;
    try {
      documentId = await placeInAppraisalFolder(loanId, attachmentId, { http, token, apiRoot });
    } catch (err) {
      documentWarning = err.message || 'PDF is in the eFolder but not inside the Appraisal document.';
    }
    return { filed: true, loanId, attachmentId, documentId, documentWarning };
  };

  try {
    const token = await getToken();
    return await once(token);
  } catch (err) {
    if (err?.upstreamStatus === 401 || err?.response?.status === 401) {
      clearToken();
      const token = await getToken();
      return once(token);
    }
    throw err;
  }
}

/**
 * Copy the session PDF into data/ead-folder, then upload it to the loan eFolder.
 * The folder copy is kept even when Encompass credentials or the loan lookup fail.
 */
export async function fileEadAppraisalPdf({ sessionId, loanRef, folderDir, when } = {}, deps = {}) {
  const getPdf = deps.getPdf || getEadSessionPdf;
  const pdf = await getPdf(sessionId);
  if (!pdf) throw httpError('Parse a package with a PDF before filing it.', 404, 'PDF_NOT_FOUND');
  const folder = await savePdfToFolder({
    buffer: pdf.buffer,
    fileName: pdf.fileName,
    loanRef,
    folderDir,
    when,
  });

  let encompass;
  try {
    encompass = await fileToEncompass(loanRef, pdf.fileName, pdf.buffer, deps);
  } catch (err) {
    const missingCreds = /Missing Encompass credentials/i.test(err?.message || '');
    encompass = {
      filed: false,
      error: err.message || 'Encompass filing failed',
      code: err.code || (missingCreds ? 'ENCOMPASS_NOT_CONFIGURED' : 'ENCOMPASS_FILE_FAILED'),
    };
  }

  return { folder, encompass };
}
