/**
 * Governor Disaster Declarations — editable list UI
 * Anyone can read the list; Add, Edit, Delete and Sync appear only after sign-in.
 * Development work by David Lane
 */
(function () {
  'use strict';

  const API = '/api/governor-declarations';
  const COLUMN_COUNT = 10;

  const KIND_LABELS = {
    governor_order: 'Governor order',
    federal_dr: 'Federal DR',
    federal_em: 'Federal EM',
    federal_fm: 'Fire FM',
  };

  const els = {
    since: document.getElementById('gdSince'),
    state: document.getElementById('gdState'),
    kind: document.getElementById('gdKind'),
    status: document.getElementById('gdStatus'),
    tbody: document.getElementById('gdTableBody'),
    refreshBtn: document.getElementById('gdRefreshBtn'),
    syncBtn: document.getElementById('gdSyncBtn'),
    addBtn: document.getElementById('gdAddBtn'),
    signInBtn: document.getElementById('gdSignInBtn'),
    form: document.getElementById('gdEditForm'),
    modalLabel: document.getElementById('gdEditModalLabel'),
    femaNote: document.getElementById('gdEditFemaNote'),
    editId: document.getElementById('gdEditId'),
    editKind: document.getElementById('gdEditKind'),
    editState: document.getElementById('gdEditState'),
    editDeclared: document.getElementById('gdEditDeclared'),
    editDeclId: document.getElementById('gdEditDeclId'),
    editBegin: document.getElementById('gdEditBegin'),
    editEnd: document.getElementById('gdEditEnd'),
    editTitle: document.getElementById('gdEditTitle'),
    editAreas: document.getElementById('gdEditAreas'),
    editSource: document.getElementById('gdEditSource'),
    editNotes: document.getElementById('gdEditNotes'),
    editError: document.getElementById('gdEditError'),
    saveBtn: document.getElementById('gdSaveBtn'),
  };

  /** Everything FEMA owns on a synced row; notes stay editable. */
  const FEMA_LOCKED = [
    els.editKind,
    els.editState,
    els.editDeclared,
    els.editDeclId,
    els.editBegin,
    els.editEnd,
    els.editTitle,
    els.editAreas,
    els.editSource,
  ];

  const modalEl = document.getElementById('gdEditModal');
  const modal = modalEl ? new bootstrap.Modal(modalEl) : null;

  /** @type {Map<string, object>} */
  const byId = new Map();
  let canEdit = false;

  function escapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isoDay(d) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function threeMonthsAgoIso() {
    const d = new Date();
    d.setMonth(d.getMonth() - 3);
    return isoDay(d);
  }

  function setStatus(msg, isError) {
    if (!els.status) return;
    els.status.textContent = msg;
    els.status.classList.toggle('text-danger', Boolean(isError));
  }

  async function request(path, method, body) {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      if (data.code === 'AUTH_REQUIRED') setCanEdit(false);
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  function setCanEdit(value) {
    canEdit = value;
    els.addBtn?.classList.toggle('d-none', !value);
    els.syncBtn?.classList.toggle('d-none', !value);
    els.signInBtn?.classList.toggle('d-none', value);
    if (byId.size) renderRows([...byId.values()]);
  }

  function queryParams() {
    const params = new URLSearchParams();
    const since = (els.since?.value || '').trim();
    if (since) params.set('since', since);
    const state = (els.state?.value || '').trim().toUpperCase();
    if (state) params.set('state', state);
    const kind = (els.kind?.value || '').trim();
    if (kind) params.set('kind', kind);
    return params;
  }

  async function loadList() {
    setStatus('Loading…');
    try {
      const data = await request(`?${queryParams().toString()}`, 'GET');
      byId.clear();
      for (const row of data.declarations || []) byId.set(row.id, row);
      renderRows(data.declarations || []);
      setStatus(`${data.count} declaration${data.count === 1 ? '' : 's'}`);
      return true;
    } catch (err) {
      byId.clear();
      renderRows([]);
      setStatus(err.message || 'Load failed', true);
      return false;
    }
  }

  function idCell(r) {
    if (!r.declarationId) return '—';
    if (!/^https?:\/\//i.test(r.sourceUrl || '')) return escapeHtml(r.declarationId);
    return `<a href="${escapeHtml(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.declarationId)}</a>`;
  }

  function incidentCell(r) {
    const notes = r.notes ? `<div class="small text-muted">${escapeHtml(r.notes)}</div>` : '';
    return `${escapeHtml(r.incidentTitle || '—')}${notes}`;
  }

  function periodCell(r) {
    if (!r.incidentBeginDate && !r.incidentEndDate) return '—';
    const begin = escapeHtml(r.incidentBeginDate || 'Unknown');
    if (r.incidentEndDate) return `${begin} to<br>${escapeHtml(r.incidentEndDate)}`;
    return `${begin}<br><span class="text-muted">No end date yet</span>`;
  }

  function programLine(label, count, total) {
    if (!count) return `<div class="text-muted">${label}: no</div>`;
    const where = count === total ? 'all areas' : `${count} of ${total} areas`;
    return `<div><strong>${label}: ${where}</strong></div>`;
  }

  function assistanceCell(r) {
    const a = r.assistance;
    if (!a) return '—';
    let deadline = '';
    if (r.iaFilingDeadline) {
      const verb = r.iaFilingDeadline < isoDay(new Date()) ? 'Applications closed' : 'Apply by';
      deadline = `<div class="text-muted">${verb} ${escapeHtml(r.iaFilingDeadline)}</div>`;
    }
    return `${programLine('Individual', a.individual, a.areas)}${deadline}${programLine('Public', a.public, a.areas)}`;
  }

  function areaPrograms(area) {
    const programs = [area.ia ? 'Individual' : '', area.pa ? 'Public' : ''].filter(Boolean);
    return programs.length ? programs.join(', ') : 'none';
  }

  function areasCell(r) {
    const areas = r.areas || [];
    if (areas.length > 1) {
      const items = areas
        .map((a) => `<li>${escapeHtml(a.name)} <span class="text-muted">(${areaPrograms(a)})</span></li>`)
        .join('');
      return `<details><summary>${areas.length} areas</summary><ul class="list-unstyled mb-0 mt-1">${items}</ul></details>`;
    }
    return escapeHtml(r.areaSummary || '—');
  }

  function loansCell(r) {
    if (r.loanCount == null) {
      return '<span class="text-muted" title="No county list to match loans against">—</span>';
    }
    return r.loanCount ? `<strong>${r.loanCount.toLocaleString()}</strong>` : '0';
  }

  /** Policy Desk disaster type, or '' when the declaration does not name one clearly. */
  function policyDisasterType(r) {
    const text = `${r.incidentType || ''} ${r.incidentTitle || ''}`.toLowerCase();
    const types = [
      [/hurricane|typhoon/, 'Hurricane'],
      [/tropical storm/, 'Tropical Storm'],
      [/\bfires?\b|wildfire/, 'Wildfire'],
      [/tornado/, 'Tornado'],
      [/earthquake/, 'Earthquake'],
      [/winter|snow|ice storm|blizzard/, 'Winter Storm'],
      [/flood/, 'Flood'],
    ];
    return types.find(([pattern]) => pattern.test(text))?.[1] || '';
  }

  /** Same hand-off the Unified Disasters page uses (apps/disaster-policy/src/prefill.ts). */
  function policyDeskUrl(r) {
    const params = new URLSearchParams({
      from: 'governor',
      kind: r.kind === 'governor_order' ? 'pending' : 'declared',
      eventName: r.incidentTitle || '',
      state: r.state || '',
    });
    const type = policyDisasterType(r);
    if (type) params.set('disasterType', type);
    if (r.incidentBeginDate) params.set('incidentBegin', r.incidentBeginDate);
    const fema = r.kind === 'governor_order' ? null : /^(DR|EM|FM)-\d+/i.exec(r.declarationId || '');
    if (fema) {
      params.set('femaNumber', fema[0].toUpperCase());
      params.set('autoAddAllCounties', '1');
      if (r.kind === 'federal_em') params.set('femaEmDate', r.declaredDate);
      if (r.kind === 'federal_dr') params.set('femaDrDate', r.declaredDate);
    }
    return `/finance/disaster-policy/?${params.toString()}`;
  }

  function actionsCell(r) {
    const id = escapeHtml(r.id);
    const label = escapeHtml(r.declarationId || r.incidentTitle || 'declaration');
    const isFema = r.source === 'openfema';
    const policy = `<a class="btn btn-outline-secondary btn-sm" href="${escapeHtml(policyDeskUrl(r))}" title="Start a hold in Policy Desk with these details (sign-in required)" aria-label="Open ${label} in Policy Desk"><i class="bi-shield-check" aria-hidden="true"></i> Policy Desk</a>`;
    if (!canEdit) return policy;
    const editText = isFema ? 'Edit notes' : 'Edit';
    const edit = `<button type="button" class="btn btn-outline-primary btn-sm gd-edit" data-id="${id}" title="${editText}" aria-label="${editText} for ${label}"><i class="bi-pencil" aria-hidden="true"></i></button>`;
    const del = isFema
      ? ''
      : `<button type="button" class="btn btn-outline-danger btn-sm gd-del" data-id="${id}" title="Delete" aria-label="Delete ${label}"><i class="bi-trash" aria-hidden="true"></i></button>`;
    return `${policy} ${edit} ${del}`;
  }

  function renderRows(rows) {
    if (!els.tbody) return;
    if (!rows.length) {
      els.tbody.innerHTML = `<tr><td colspan="${COLUMN_COUNT}" class="text-muted text-center py-4">No declarations match these filters.</td></tr>`;
      return;
    }
    els.tbody.innerHTML = rows
      .map(
        (r) => `<tr data-id="${escapeHtml(r.id)}">
          <td class="text-nowrap">${escapeHtml(r.declaredDate || '—')}</td>
          <td>${escapeHtml(r.state || '—')}</td>
          <td><span class="badge text-bg-secondary">${escapeHtml(KIND_LABELS[r.kind] || r.kind)}</span></td>
          <td class="text-nowrap">${idCell(r)}</td>
          <td>${incidentCell(r)}</td>
          <td class="small text-nowrap">${periodCell(r)}</td>
          <td class="small text-nowrap">${assistanceCell(r)}</td>
          <td class="small">${areasCell(r)}</td>
          <td class="text-end">${loansCell(r)}</td>
          <td class="text-end text-nowrap">${actionsCell(r)}</td>
        </tr>`
      )
      .join('');
  }

  function openModal(row) {
    if (!modal) return;
    const isFema = row?.source === 'openfema';
    els.editError?.classList.add('d-none');
    if (els.editError) els.editError.textContent = '';
    els.modalLabel.textContent = isFema ? 'Edit notes' : row ? 'Edit declaration' : 'Add declaration';
    els.femaNote?.classList.toggle('d-none', !isFema);
    for (const field of FEMA_LOCKED) if (field) field.disabled = isFema;
    els.editId.value = row?.id || '';
    els.editKind.value = row?.kind || 'governor_order';
    els.editState.value = row?.state || '';
    els.editDeclared.value = row?.declaredDate || '';
    els.editDeclId.value = row?.declarationId || '';
    els.editBegin.value = row?.incidentBeginDate || '';
    els.editEnd.value = row?.incidentEndDate || '';
    els.editTitle.value = row?.incidentTitle || '';
    els.editAreas.value = row?.areaSummary || '';
    els.editSource.value = row?.sourceUrl || '';
    els.editNotes.value = row?.notes || '';
    modal.show();
  }

  function formPayload() {
    const notes = (els.editNotes.value || '').trim() || null;
    if (byId.get(els.editId.value)?.source === 'openfema') return { notes };
    return {
      kind: els.editKind.value,
      state: (els.editState.value || '').trim().toUpperCase(),
      declaredDate: els.editDeclared.value,
      declarationId: (els.editDeclId.value || '').trim() || null,
      incidentBeginDate: els.editBegin.value || null,
      incidentEndDate: els.editEnd.value || null,
      incidentTitle: (els.editTitle.value || '').trim(),
      areaSummary: (els.editAreas.value || '').trim() || null,
      sourceUrl: (els.editSource.value || '').trim() || null,
      notes,
    };
  }

  async function saveForm(ev) {
    ev.preventDefault();
    els.editError?.classList.add('d-none');
    const id = els.editId.value;
    els.saveBtn.disabled = true;
    try {
      await request(id ? `/${encodeURIComponent(id)}` : '', id ? 'PATCH' : 'POST', formPayload());
      modal?.hide();
      await loadList();
    } catch (err) {
      if (els.editError) {
        els.editError.textContent = err.message || 'Save failed';
        els.editError.classList.remove('d-none');
      }
    } finally {
      els.saveBtn.disabled = false;
    }
  }

  async function deleteRow(id) {
    const row = byId.get(id);
    const label = row?.declarationId || row?.incidentTitle || id;
    if (!window.confirm(`Delete declaration “${label}”?`)) return;
    try {
      await request(`/${encodeURIComponent(id)}`, 'DELETE');
      await loadList();
    } catch (err) {
      setStatus(err.message || 'Delete failed', true);
    }
  }

  els.tbody?.addEventListener('click', (ev) => {
    const editBtn = ev.target.closest('.gd-edit');
    if (editBtn) {
      openModal(byId.get(editBtn.dataset.id));
      return;
    }
    const delBtn = ev.target.closest('.gd-del');
    if (delBtn) deleteRow(delBtn.dataset.id);
  });

  async function syncOpenFema() {
    setStatus('Syncing live OpenFEMA…');
    if (els.syncBtn) els.syncBtn.disabled = true;
    try {
      const { result: r = {} } = await request('/sync', 'POST', {});
      if (await loadList()) {
        setStatus(
          `${byId.size} shown. OpenFEMA sync: ${r.unique ?? 0} declarations (${r.inserted ?? 0} new, ${r.updated ?? 0} refreshed, ${r.removed ?? 0} removed)`
        );
      }
    } catch (err) {
      setStatus(err.message || 'OpenFEMA sync failed', true);
    } finally {
      if (els.syncBtn) els.syncBtn.disabled = false;
    }
  }

  els.refreshBtn?.addEventListener('click', () => loadList());
  els.syncBtn?.addEventListener('click', () => syncOpenFema());
  els.addBtn?.addEventListener('click', () => openModal(null));
  els.signInBtn?.addEventListener('click', () => {
    window.FinanceWriteAuth.signIn().catch(() => setStatus('Sign-in could not be opened. Reload the page and try again.', true));
  });
  els.form?.addEventListener('submit', saveForm);
  els.since?.addEventListener('change', () => loadList());
  els.kind?.addEventListener('change', () => loadList());
  els.state?.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      loadList();
    }
  });

  if (els.since && !els.since.value) {
    els.since.value = threeMonthsAgoIso();
  }
  window.FinanceWriteAuth?.canWrite().then(setCanEdit);
  loadList();
})();
