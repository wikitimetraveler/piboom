/**
 * Governor Disaster Declarations — ops working list UI
 * Anyone can read the list; Add, Edit, Delete and Sync appear only after sign-in.
 * Development work by David Lane
 */
(function () {
  'use strict';

  const API = '/api/governor-declarations';
  const GEO_COUNTIES = '/finance/assets/geo/counties';
  const COLUMN_COUNT = 11;
  const EXCLUDED_FOOTPRINT = new Set(['AK', 'AS', 'GU', 'MP', 'PR', 'VI']);

  const US_STATES = [
    ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
    ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'],
    ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'],
    ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'],
    ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'],
    ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'],
    ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'],
    ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'],
    ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'],
    ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'],
    ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
    ['PR', 'Puerto Rico'], ['VI', 'U.S. Virgin Islands'], ['GU', 'Guam'],
    ['AS', 'American Samoa'], ['MP', 'Northern Mariana Islands'],
  ];

  const KIND_META = {
    governor_order: { label: 'Governor EO', cls: 'gd-badge-eo' },
    federal_dr: { label: 'Federal DR', cls: 'text-bg-danger' },
    federal_em: { label: 'Federal EM', cls: 'text-bg-primary' },
    federal_fm: { label: 'Fire FM', cls: 'text-bg-info text-dark' },
  };

  const STATUS_META = {
    active: { label: 'Active', cls: '' },
    escalated: { label: 'Escalated', cls: 'text-bg-primary' },
    expired: { label: 'Expired', cls: 'text-bg-secondary' },
    rescinded: { label: 'Rescinded', cls: 'text-bg-dark' },
  };

  const els = {
    since: document.getElementById('gdSince'),
    state: document.getElementById('gdState'),
    kind: document.getElementById('gdKind'),
    search: document.getElementById('gdSearch'),
    loansOnly: document.getElementById('gdLoansOnly'),
    iaOnly: document.getElementById('gdIaOnly'),
    footprintOnly: document.getElementById('gdFootprintOnly'),
    needsPolicy: document.getElementById('gdNeedsPolicy'),
    clearFiltersBtn: document.getElementById('gdClearFiltersBtn'),
    exportCsvBtn: document.getElementById('gdExportCsvBtn'),
    status: document.getElementById('gdStatus'),
    syncBadge: document.getElementById('gdSyncBadge'),
    toastBanner: document.getElementById('gdToastBanner'),
    prefillBanner: document.getElementById('gdPrefillBanner'),
    kpiGovernor: document.getElementById('gdKpiGovernor'),
    kpiFederal: document.getElementById('gdKpiFederal'),
    kpiFederalSub: document.getElementById('gdKpiFederalSub'),
    kpiLoans: document.getElementById('gdKpiLoans'),
    kpiNeedsPolicy: document.getElementById('gdKpiNeedsPolicy'),
    kpiCardLoans: document.getElementById('gdKpiCardLoans'),
    kpiCardNeedsPolicy: document.getElementById('gdKpiCardNeedsPolicy'),
    kpiLoansBtn: document.getElementById('gdKpiLoansBtn'),
    kpiNeedsPolicyBtn: document.getElementById('gdKpiNeedsPolicyBtn'),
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
    editIncidentType: document.getElementById('gdEditIncidentType'),
    editStatus: document.getElementById('gdEditStatus'),
    editBegin: document.getElementById('gdEditBegin'),
    editEnd: document.getElementById('gdEditEnd'),
    editExpiration: document.getElementById('gdEditExpiration'),
    editTitle: document.getElementById('gdEditTitle'),
    editRelatedDecl: document.getElementById('gdEditRelatedDecl'),
    editSource: document.getElementById('gdEditSource'),
    editAreasSection: document.getElementById('gdEditAreasSection'),
    editStatewide: document.getElementById('gdEditStatewide'),
    editCountyWrap: document.getElementById('gdEditCountyWrap'),
    editCountySearch: document.getElementById('gdEditCountySearch'),
    editCountyList: document.getElementById('gdEditCountyList'),
    editSelectedChips: document.getElementById('gdEditSelectedChips'),
    editAreas: document.getElementById('gdEditAreas'),
    editNotes: document.getElementById('gdEditNotes'),
    editError: document.getElementById('gdEditError'),
    saveBtn: document.getElementById('gdSaveBtn'),
    deleteLabel: document.getElementById('gdDeleteLabel'),
    confirmDeleteBtn: document.getElementById('gdConfirmDeleteBtn'),
  };

  /** Everything FEMA owns on a synced row; notes stay editable. */
  const FEMA_LOCKED = [
    els.editKind,
    els.editState,
    els.editDeclared,
    els.editDeclId,
    els.editIncidentType,
    els.editStatus,
    els.editBegin,
    els.editEnd,
    els.editExpiration,
    els.editTitle,
    els.editRelatedDecl,
    els.editAreas,
    els.editSource,
    els.editStatewide,
    els.editCountySearch,
  ];

  const modalEl = document.getElementById('gdEditModal');
  const modal = modalEl ? new bootstrap.Modal(modalEl) : null;
  const deleteModalEl = document.getElementById('gdDeleteModal');
  const deleteModal = deleteModalEl ? new bootstrap.Modal(deleteModalEl) : null;

  /** @type {Map<string, object>} */
  const byId = new Map();
  /** @type {Array<object>} */
  let loadedRows = [];
  /** @type {Map<string, Array<{countyFips: string, name: string}>>} */
  const countyCache = new Map();
  /** @type {Map<string, {countyFips: string, name: string}>} */
  let selectedCounties = new Map();
  let currentStateCounties = [];
  let canEdit = false;
  let pendingDeleteId = null;
  let pendingAddPrefill = null;
  let sortCol = 'declaredDate';
  let sortDir = 'desc';
  let searchTimer = null;
  let toastTimer = null;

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

  function daysUntil(isoDate) {
    if (!isoDate) return null;
    const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
    if (!y || !m || !d) return null;
    const target = new Date(y, m - 1, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / 86_400_000);
  }

  function formatRelativeTime(iso) {
    if (!iso) return 'not synced yet';
    const ms = Date.now() - new Date(iso).getTime();
    if (!Number.isFinite(ms) || ms < 0) return 'just now';
    const mins = Math.round(ms / 60_000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 48) return `${hrs}h ago`;
    return `${Math.round(hrs / 24)}d ago`;
  }

  function showToast(msg, variant = 'success') {
    if (!els.toastBanner) return;
    clearTimeout(toastTimer);
    els.toastBanner.className = `alert alert-${variant} small mb-3`;
    els.toastBanner.textContent = msg;
    els.toastBanner.classList.remove('d-none');
    toastTimer = setTimeout(() => els.toastBanner.classList.add('d-none'), 5000);
  }

  function setStatus(msg, isError) {
    if (!els.status) return;
    els.status.textContent = msg;
    els.status.classList.toggle('text-danger', Boolean(isError));
  }

  function populateStateSelect(selectEl, includeAllOption) {
    if (!selectEl) return;
    const opts = includeAllOption ? ['<option value="">All states</option>'] : ['<option value="">Select state…</option>'];
    for (const [abbr, name] of US_STATES) {
      opts.push(`<option value="${abbr}">${abbr} — ${escapeHtml(name)}</option>`);
    }
    selectEl.innerHTML = opts.join('');
  }

  function updateSyncBadge(meta) {
    if (!els.syncBadge) return;
    if (!meta) {
      els.syncBadge.textContent = 'OpenFEMA sync: not run this boot';
      els.syncBadge.className = 'badge text-bg-light border text-nowrap';
      return;
    }
    if (meta.error) {
      els.syncBadge.textContent = `OpenFEMA sync error (${formatRelativeTime(meta.at)})`;
      els.syncBadge.title = meta.error;
      els.syncBadge.className = 'badge text-bg-danger text-nowrap';
      return;
    }
    const partial = meta.complete === false ? ' · partial' : '';
    els.syncBadge.textContent = `OpenFEMA synced ${formatRelativeTime(meta.at)} · ${meta.unique ?? 0} decl${partial}`;
    els.syncBadge.title = `Fetched ${meta.fetched ?? 0} rows across ${meta.pages ?? 1} page(s) since ${meta.since || ''}`;
    els.syncBadge.className = meta.complete === false
      ? 'badge text-bg-warning text-dark text-nowrap'
      : 'badge text-bg-success-subtle text-success-emphasis border border-success-subtle text-nowrap';
  }

  async function request(path, method, body) {
    const res = await fetch(`${API}${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { success: false, error: res.status >= 500 ? `Server error (HTTP ${res.status}). Please try again.` : `Unexpected response (HTTP ${res.status})` };
    }
    if (!res.ok || !data.success) {
      if (data.code === 'AUTH_REQUIRED') setCanEdit(false);
      if (res.status === 429) {
        const wait = data.retryAfterSec || res.headers.get('Retry-After') || '60';
        throw new Error(`Rate limit reached. Please wait ${wait}s before retrying.`);
      }
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  function setCanEdit(value) {
    canEdit = value;
    els.addBtn?.classList.toggle('d-none', !value);
    els.syncBtn?.classList.toggle('d-none', !value);
    els.signInBtn?.classList.toggle('d-none', value);
    if (loadedRows.length) renderVisibleRows();
    if (value && pendingAddPrefill) {
      const prefill = pendingAddPrefill;
      pendingAddPrefill = null;
      els.prefillBanner?.classList.add('d-none');
      openModal(null, prefill);
    }
  }

  function currentFilterParams({ includeSecondary = false } = {}) {
    const params = new URLSearchParams();
    const since = (els.since?.value || '').trim();
    if (since) params.set('since', since);
    const state = (els.state?.value || '').trim().toUpperCase();
    if (state) params.set('state', state);
    const kind = (els.kind?.value || '').trim();
    if (kind) params.set('kind', kind);
    if (includeSecondary) {
      const q = (els.search?.value || '').trim();
      if (q) params.set('q', q);
      if (els.loansOnly?.checked) params.set('loansOnly', '1');
      if (els.iaOnly?.checked) params.set('iaOnly', '1');
      if (els.footprintOnly?.checked) params.set('inFootprint', '1');
      if (els.needsPolicy?.checked) params.set('needsPolicy', '1');
    }
    return params;
  }

  function syncUrlAndCsvLink() {
    const allParams = currentFilterParams({ includeSecondary: true });
    if (els.exportCsvBtn) {
      const qs = allParams.toString();
      els.exportCsvBtn.href = `${API}/export.csv${qs ? `?${qs}` : ''}`;
    }
    const url = new URL(window.location.href);
    for (const k of ['since', 'state', 'kind', 'q', 'loansOnly', 'iaOnly', 'inFootprint', 'needsPolicy', 'add', 'title', 'begin', 'incidentType']) {
      url.searchParams.delete(k);
    }
    for (const [k, v] of allParams.entries()) {
      url.searchParams.set(k, v);
    }
    window.history.replaceState({}, '', url);
  }

  function applySecondaryClientFilters(rows) {
    const q = (els.search?.value || '').trim().toLowerCase();
    const loansOnly = Boolean(els.loansOnly?.checked);
    const iaOnly = Boolean(els.iaOnly?.checked);
    const footprintOnly = Boolean(els.footprintOnly?.checked);
    const needsPolicy = Boolean(els.needsPolicy?.checked);

    return rows.filter((r) => {
      if (loansOnly && !((r.loanCount || 0) > 0)) return false;
      if (iaOnly && !((r.assistance?.individual || 0) > 0)) return false;
      if (footprintOnly && EXCLUDED_FOOTPRINT.has(String(r.state || '').toUpperCase())) return false;
      if (needsPolicy && !((r.loanCount || 0) > 0 && !r.policyHold)) return false;
      if (q) {
        const areasText = (r.areas || []).map((a) => a.name).join(' ');
        const hay = [r.declarationId, r.incidentTitle, r.incidentType, r.areaSummary, areasText, r.notes, r.state]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function sortRows(rows) {
    const mul = sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      let av;
      let bv;
      if (sortCol === 'loanCount') {
        av = a.loanCount == null ? -1 : a.loanCount;
        bv = b.loanCount == null ? -1 : b.loanCount;
        return (av - bv) * mul || String(b.declaredDate || '').localeCompare(String(a.declaredDate || ''));
      }
      if (sortCol === 'iaFilingDeadline') {
        av = a.iaFilingDeadline || '9999-99-99';
        bv = b.iaFilingDeadline || '9999-99-99';
        return av.localeCompare(bv) * mul;
      }
      av = String(a[sortCol] || '');
      bv = String(b[sortCol] || '');
      return av.localeCompare(bv) * mul || String(b.declaredDate || '').localeCompare(String(a.declaredDate || ''));
    });
  }

  function updateKpis(visibleRows) {
    const govCount = visibleRows.filter((r) => r.kind === 'governor_order').length;
    const fedRows = visibleRows.filter((r) => r.kind !== 'governor_order');
    const fedIaCount = fedRows.filter((r) => (r.assistance?.individual || 0) > 0).length;
    const totalLoans = visibleRows.reduce((sum, r) => sum + (r.loanCount || 0), 0);
    const needsPolicyCount = visibleRows.filter((r) => (r.loanCount || 0) > 0 && !r.policyHold).length;

    if (els.kpiGovernor) els.kpiGovernor.textContent = govCount.toLocaleString();
    if (els.kpiFederal) els.kpiFederal.textContent = fedRows.length.toLocaleString();
    if (els.kpiFederalSub) els.kpiFederalSub.textContent = `Federal (${fedIaCount} w/ IA)`;
    if (els.kpiLoans) els.kpiLoans.textContent = totalLoans.toLocaleString();
    if (els.kpiNeedsPolicy) els.kpiNeedsPolicy.textContent = needsPolicyCount.toLocaleString();

    els.kpiCardLoans?.classList.toggle('gd-kpi-active', Boolean(els.loansOnly?.checked));
    els.kpiCardNeedsPolicy?.classList.toggle('gd-kpi-active', Boolean(els.needsPolicy?.checked));
  }

  function updateSortHeaders() {
    document.querySelectorAll('#gdTable th[aria-sort]').forEach((th) => {
      const btn = th.querySelector('.gd-sort-btn');
      const col = btn?.dataset.sort;
      const icon = btn?.querySelector('i');
      if (col === sortCol) {
        th.setAttribute('aria-sort', sortDir === 'asc' ? 'ascending' : 'descending');
        if (icon) icon.className = sortDir === 'asc' ? 'bi-caret-up-fill small' : 'bi-caret-down-fill small';
      } else {
        th.setAttribute('aria-sort', 'none');
        if (icon) icon.className = 'bi-arrow-down-up small opacity-50';
      }
    });
  }

  function renderVisibleRows() {
    syncUrlAndCsvLink();
    const filtered = applySecondaryClientFilters(loadedRows);
    const sorted = sortRows(filtered);
    updateKpis(filtered);
    updateSortHeaders();
    renderRows(sorted);
    const totalMsg = loadedRows.length !== filtered.length
      ? `${filtered.length} of ${loadedRows.length} declarations shown`
      : `${filtered.length} declaration${filtered.length === 1 ? '' : 's'}`;
    setStatus(totalMsg);
  }

  async function loadList() {
    setStatus('Loading…');
    try {
      const data = await request(`?${currentFilterParams().toString()}`, 'GET');
      byId.clear();
      loadedRows = data.declarations || [];
      for (const row of loadedRows) byId.set(row.id, row);
      updateSyncBadge(data.lastSync || null);
      renderVisibleRows();
      return true;
    } catch (err) {
      byId.clear();
      loadedRows = [];
      renderRows([]);
      updateKpis([]);
      setStatus(err.message || 'Load failed', true);
      return false;
    }
  }

  function kindBadge(kind) {
    const meta = KIND_META[kind] || { label: kind, cls: 'text-bg-secondary' };
    return `<span class="badge ${meta.cls}">${escapeHtml(meta.label)}</span>`;
  }

  function idCell(r) {
    if (!r.declarationId) return '—';
    if (!/^https?:\/\//i.test(r.sourceUrl || '')) return escapeHtml(r.declarationId);
    return `<a href="${escapeHtml(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.declarationId)}</a>`;
  }

  function incidentCell(r) {
    const badges = [];
    if (r.status && r.status !== 'active') {
      const sm = STATUS_META[r.status] || { label: r.status, cls: 'text-bg-secondary' };
      badges.push(`<span class="badge ${sm.cls} ms-1">${escapeHtml(sm.label)}</span>`);
    }
    if (r.incidentType) {
      badges.push(`<span class="badge text-bg-light border text-body ms-1 fw-normal">${escapeHtml(r.incidentType)}</span>`);
    }
    const related = r.relatedDeclarationId
      ? `<div class="small text-muted">Escalated: ${escapeHtml(r.relatedDeclarationId)}</div>`
      : '';
    const notes = r.notes ? `<div class="small text-muted">${escapeHtml(r.notes)}</div>` : '';
    return `${escapeHtml(r.incidentTitle || '—')}${badges.join('')}${related}${notes}`;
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
      const left = daysUntil(r.iaFilingDeadline);
      if (left != null && left < 0) {
        deadline = `<div class="gd-deadline-closed">Closed ${escapeHtml(r.iaFilingDeadline)}</div>`;
      } else if (left != null && left <= 14) {
        deadline = `<div class="gd-deadline-soon">Apply by ${escapeHtml(r.iaFilingDeadline)} (${left}d left)</div>`;
      } else {
        deadline = `<div class="text-muted">Apply by ${escapeHtml(r.iaFilingDeadline)}</div>`;
      }
    }
    return `${programLine('Individual', a.individual, a.areas)}${deadline}${programLine('Public', a.public, a.areas)}`;
  }

  function areaPrograms(area) {
    const programs = [area.ia ? 'Individual' : '', area.pa ? 'Public' : ''].filter(Boolean);
    return programs.length ? programs.join(', ') : '';
  }

  function areasCell(r) {
    const areas = r.areas || [];
    if (areas.length > 1) {
      const items = areas
        .map((a) => {
          const prog = areaPrograms(a);
          return `<li>${escapeHtml(a.name)}${prog ? ` <span class="text-muted">(${prog})</span>` : ''}</li>`;
        })
        .join('');
      return `<details><summary>${areas.length} areas</summary><ul class="list-unstyled mb-0 mt-1">${items}</ul></details>`;
    }
    if (areas.length === 1 && areas[0].statewide) {
      return '<span class="badge text-bg-info-subtle text-info-emphasis border">Statewide</span>';
    }
    return escapeHtml(r.areaSummary || '—');
  }

  function loansCell(r) {
    if (r.loanCount == null) {
      return '<span class="text-muted" title="Add counties or Statewide to match pipeline loans">—</span>';
    }
    return r.loanCount ? `<strong>${r.loanCount.toLocaleString()}</strong>` : '0';
  }

  function policyHoldCell(r) {
    if (r.policyHold) {
      const status = r.policyHold.status;
      const label = status === 'active'
        ? (r.policyHold.kind === 'pending' ? 'Pending hold' : 'Active hold')
        : status === 'draft' ? 'Draft hold' : 'Ended';
      const cls = status === 'active' ? 'text-bg-success' : status === 'draft' ? 'text-bg-warning text-dark' : 'text-bg-secondary';
      return `<a href="/finance/disaster-policy/" class="badge ${cls} text-decoration-none" title="${escapeHtml(r.policyHold.eventName)}">${escapeHtml(label)}</a>`;
    }
    if ((r.loanCount || 0) > 0) {
      return '<span class="badge text-bg-warning-subtle text-warning-emphasis border border-warning-subtle">No hold</span>';
    }
    return '<span class="text-muted">—</span>';
  }

  /** Policy Desk disaster type, or '' when the declaration does not name one clearly. */
  function policyDisasterType(r) {
    if (r.incidentType && ['Hurricane', 'Tropical Storm', 'Wildfire', 'Tornado', 'Earthquake', 'Winter Storm', 'Flood'].includes(r.incidentType)) {
      return r.incidentType;
    }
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
    if (r.kind === 'governor_order' && r.areas?.length === 1 && !r.areas[0].statewide) {
      params.set('county', r.areas[0].name);
      if (r.areas[0].countyFips) params.set('countyFips', r.areas[0].countyFips);
      params.set('autoAddCounty', '1');
    }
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
    const policy = `<a class="btn btn-outline-secondary btn-sm" href="${escapeHtml(policyDeskUrl(r))}" title="Start a hold in Policy Desk with these details (sign-in required)" aria-label="Open ${label} in Policy Desk"><i class="bi-shield-check" aria-hidden="true"></i> Policy</a>`;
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
      .map((r) => {
        const outFootprint = EXCLUDED_FOOTPRINT.has(String(r.state || '').toUpperCase());
        const stateBadge = outFootprint
          ? `${escapeHtml(r.state)} <span class="badge text-bg-light border text-muted" title="Outside primary lending footprint">N/A</span>`
          : escapeHtml(r.state || '—');
        return `<tr data-id="${escapeHtml(r.id)}">
          <td class="text-nowrap">${escapeHtml(r.declaredDate || '—')}</td>
          <td class="text-nowrap">${stateBadge}</td>
          <td class="text-nowrap">${kindBadge(r.kind)}</td>
          <td class="text-nowrap">${idCell(r)}</td>
          <td>${incidentCell(r)}</td>
          <td class="small text-nowrap">${periodCell(r)}</td>
          <td class="small text-nowrap">${assistanceCell(r)}</td>
          <td class="small">${areasCell(r)}</td>
          <td class="text-end">${loansCell(r)}</td>
          <td class="text-nowrap">${policyHoldCell(r)}</td>
          <td class="text-end text-nowrap">${actionsCell(r)}</td>
        </tr>`;
      })
      .join('');
  }

  async function loadCountiesForState(stateAbbr) {
    const st = String(stateAbbr || '').trim().toUpperCase();
    if (!st) return [];
    if (countyCache.has(st)) return countyCache.get(st);
    const res = await fetch(`${GEO_COUNTIES}/${encodeURIComponent(st)}.geojson`);
    if (!res.ok) throw new Error(`Could not load counties for ${st}`);
    const fc = await res.json();
    const list = (fc.features || [])
      .map((f) => ({
        countyFips: String(f.properties?.county_fips || '').padStart(5, '0'),
        name: String(f.properties?.name || '').trim(),
      }))
      .filter((c) => /^\d{5}$/.test(c.countyFips) && c.name)
      .sort((a, b) => a.name.localeCompare(b.name));
    countyCache.set(st, list);
    return list;
  }

  function renderSelectedCountyChips() {
    if (!els.editSelectedChips) return;
    if (els.editStatewide?.checked) {
      els.editSelectedChips.innerHTML = '<span class="badge text-bg-info text-dark">Entire state selected</span>';
      return;
    }
    const items = [...selectedCounties.values()].sort((a, b) => a.name.localeCompare(b.name));
    if (!items.length) {
      els.editSelectedChips.innerHTML = '';
      return;
    }
    els.editSelectedChips.innerHTML = items
      .map(
        (c) => `<span class="badge text-bg-secondary d-inline-flex align-items-center gap-1">
          ${escapeHtml(c.name)}
          <button type="button" class="btn-close btn-close-white gd-chip-remove" style="font-size:0.55rem;" data-fips="${escapeHtml(c.countyFips)}" aria-label="Remove ${escapeHtml(c.name)}"></button>
        </span>`
      )
      .join('');
  }

  function renderCountyPickerList() {
    if (!els.editCountyList) return;
    const st = (els.editState?.value || '').trim().toUpperCase();
    if (!st) {
      els.editCountyList.innerHTML = '<span class="small text-muted">Select a state above to pick counties.</span>';
      return;
    }
    const q = (els.editCountySearch?.value || '').trim().toLowerCase();
    const rows = currentStateCounties.filter((c) => !q || c.name.toLowerCase().includes(q) || c.countyFips.includes(q));
    if (!rows.length) {
      els.editCountyList.innerHTML = '<span class="small text-muted">No matching counties.</span>';
      return;
    }
    els.editCountyList.innerHTML = `<div class="row g-1">${rows
      .map((c) => {
        const checked = selectedCounties.has(c.countyFips) ? 'checked' : '';
        return `<div class="col-md-4 col-6">
          <label class="form-check form-check-inline small mb-0 w-100 text-truncate" title="${escapeHtml(c.name)} (${escapeHtml(c.countyFips)})">
            <input class="form-check-input gd-county-cb" type="checkbox" value="${escapeHtml(c.countyFips)}" data-name="${escapeHtml(c.name)}" ${checked} />
            <span class="form-check-label">${escapeHtml(c.name)}</span>
          </label>
        </div>`;
      })
      .join('')}</div>`;
  }

  async function refreshCountyPicker(preserveSelection) {
    const st = (els.editState?.value || '').trim().toUpperCase();
    if (!preserveSelection) selectedCounties = new Map();
    els.editCountyWrap?.classList.toggle('d-none', Boolean(els.editStatewide?.checked));
    renderSelectedCountyChips();
    if (!st || els.editStatewide?.checked) {
      currentStateCounties = [];
      renderCountyPickerList();
      return;
    }
    if (els.editCountyList) {
      els.editCountyList.innerHTML = '<span class="small text-muted">Loading counties…</span>';
    }
    try {
      currentStateCounties = await loadCountiesForState(st);
      renderCountyPickerList();
    } catch {
      currentStateCounties = [];
      if (els.editCountyList) {
        els.editCountyList.innerHTML = '<span class="small text-danger">County list unavailable for this state.</span>';
      }
    }
  }

  function openModal(row, prefill = null) {
    if (!modal) return;
    const isFema = row?.source === 'openfema';
    els.editError?.classList.add('d-none');
    if (els.editError) els.editError.textContent = '';
    els.modalLabel.textContent = isFema ? 'Edit notes' : row ? 'Edit declaration' : 'Add declaration';
    els.femaNote?.classList.toggle('d-none', !isFema);
    els.editAreasSection?.classList.toggle('d-none', isFema);
    for (const field of FEMA_LOCKED) if (field) field.disabled = isFema;

    els.editId.value = row?.id || '';
    els.editKind.value = row?.kind || prefill?.kind || 'governor_order';
    els.editState.value = row?.state || prefill?.state || '';
    els.editDeclared.value = row?.declaredDate || prefill?.declaredDate || isoDay(new Date());
    els.editDeclId.value = row?.declarationId || '';
    els.editIncidentType.value = row?.incidentType || prefill?.incidentType || '';
    els.editStatus.value = row?.status || 'active';
    els.editBegin.value = row?.incidentBeginDate || prefill?.begin || '';
    els.editEnd.value = row?.incidentEndDate || '';
    els.editExpiration.value = row?.expirationDate || '';
    els.editTitle.value = row?.incidentTitle || prefill?.title || '';
    els.editRelatedDecl.value = row?.relatedDeclarationId || '';
    els.editAreas.value = row?.areaSummary || '';
    els.editSource.value = row?.sourceUrl || '';
    els.editNotes.value = row?.notes || '';
    els.editCountySearch.value = '';

    selectedCounties = new Map();
    const rowAreas = Array.isArray(row?.areas) ? row.areas : [];
    const isStatewide = rowAreas.some((a) => a.statewide);
    els.editStatewide.checked = isStatewide;
    if (!isStatewide) {
      for (const a of rowAreas) {
        if (a.countyFips) selectedCounties.set(a.countyFips, { countyFips: a.countyFips, name: a.name });
      }
    }
    if (!isFema) {
      refreshCountyPicker(true);
    }
    modal.show();
  }

  function buildAreasPayload() {
    if (els.editStatewide?.checked) {
      return [{ name: 'Statewide', countyFips: null, statewide: true, ia: false, pa: false }];
    }
    const items = [...selectedCounties.values()];
    if (!items.length) return null;
    return items.map((c) => ({
      name: c.name,
      countyFips: c.countyFips,
      statewide: false,
      ia: false,
      pa: false,
    }));
  }

  function formPayload() {
    const notes = (els.editNotes.value || '').trim() || null;
    if (byId.get(els.editId.value)?.source === 'openfema') return { notes };
    return {
      kind: els.editKind.value,
      state: (els.editState.value || '').trim().toUpperCase(),
      declaredDate: els.editDeclared.value,
      declarationId: (els.editDeclId.value || '').trim() || null,
      incidentType: (els.editIncidentType.value || '').trim() || null,
      status: els.editStatus.value || 'active',
      incidentBeginDate: els.editBegin.value || null,
      incidentEndDate: els.editEnd.value || null,
      expirationDate: els.editExpiration.value || null,
      incidentTitle: (els.editTitle.value || '').trim(),
      relatedDeclarationId: (els.editRelatedDecl.value || '').trim() || null,
      areas: buildAreasPayload(),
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
      showToast(id ? 'Declaration updated.' : 'Declaration added.');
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

  function requestDeleteRow(id) {
    const row = byId.get(id);
    if (!row) return;
    pendingDeleteId = id;
    if (els.deleteLabel) {
      els.deleteLabel.textContent = `“${row.declarationId || row.incidentTitle || id}”`;
    }
    deleteModal?.show();
  }

  async function confirmDeleteRow() {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    pendingDeleteId = null;
    els.confirmDeleteBtn.disabled = true;
    try {
      await request(`/${encodeURIComponent(id)}`, 'DELETE');
      deleteModal?.hide();
      showToast('Declaration deleted.', 'secondary');
      await loadList();
    } catch (err) {
      deleteModal?.hide();
      setStatus(err.message || 'Delete failed', true);
    } finally {
      els.confirmDeleteBtn.disabled = false;
    }
  }

  async function syncOpenFema() {
    setStatus('Syncing live OpenFEMA…');
    if (els.syncBtn) els.syncBtn.disabled = true;
    try {
      const { result: r = {} } = await request('/sync', 'POST', {});
      updateSyncBadge({ ...r, at: new Date().toISOString() });
      if (await loadList()) {
        const msg = `OpenFEMA sync complete: ${r.unique ?? 0} declarations (${r.inserted ?? 0} new, ${r.updated ?? 0} refreshed, ${r.removed ?? 0} removed, ${r.pages ?? 1} page${r.pages === 1 ? '' : 's'})`;
        showToast(msg, r.complete === false ? 'warning' : 'success');
      }
    } catch (err) {
      setStatus(err.message || 'OpenFEMA sync failed', true);
      showToast(err.message || 'OpenFEMA sync failed', 'danger');
    } finally {
      if (els.syncBtn) els.syncBtn.disabled = false;
    }
  }

  function hydrateFiltersFromUrl() {
    const q = new URLSearchParams(window.location.search);
    if (els.since) els.since.value = q.get('since') || threeMonthsAgoIso();
    if (els.state && q.get('state')) els.state.value = q.get('state').toUpperCase();
    if (els.kind && q.get('kind')) els.kind.value = q.get('kind');
    if (els.search && q.get('q')) els.search.value = q.get('q');
    if (els.loansOnly) els.loansOnly.checked = q.get('loansOnly') === '1';
    if (els.iaOnly) els.iaOnly.checked = q.get('iaOnly') === '1';
    if (els.footprintOnly) els.footprintOnly.checked = q.get('inFootprint') === '1';
    if (els.needsPolicy) els.needsPolicy.checked = q.get('needsPolicy') === '1';

    if (q.get('add') === '1') {
      const prefill = {
        kind: 'governor_order',
        state: (q.get('state') || '').toUpperCase(),
        title: q.get('title') || '',
        begin: q.get('begin') || '',
        incidentType: q.get('incidentType') || '',
      };
      pendingAddPrefill = prefill;
      if (els.prefillBanner) {
        els.prefillBanner.textContent = `Ready to log Governor Executive Order${prefill.state ? ` for ${prefill.state}` : ''}${prefill.title ? ` (${prefill.title})` : ''}. Sign in to save.`;
        els.prefillBanner.classList.remove('d-none');
      }
    }
  }

  function resetFilters() {
    if (els.since) els.since.value = threeMonthsAgoIso();
    if (els.state) els.state.value = '';
    if (els.kind) els.kind.value = '';
    if (els.search) els.search.value = '';
    if (els.loansOnly) els.loansOnly.checked = false;
    if (els.iaOnly) els.iaOnly.checked = false;
    if (els.footprintOnly) els.footprintOnly.checked = false;
    if (els.needsPolicy) els.needsPolicy.checked = false;
    loadList();
  }

  // Wire table actions
  els.tbody?.addEventListener('click', (ev) => {
    const editBtn = ev.target.closest('.gd-edit');
    if (editBtn) {
      openModal(byId.get(editBtn.dataset.id));
      return;
    }
    const delBtn = ev.target.closest('.gd-del');
    if (delBtn) requestDeleteRow(delBtn.dataset.id);
  });

  // Wire sort buttons
  document.querySelectorAll('#gdTable .gd-sort-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const col = btn.dataset.sort;
      if (!col) return;
      if (sortCol === col) {
        sortDir = sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        sortCol = col;
        sortDir = col === 'state' || col === 'iaFilingDeadline' ? 'asc' : 'desc';
      }
      renderVisibleRows();
    });
  });

  // Wire county picker inside modal
  els.editState?.addEventListener('change', () => refreshCountyPicker(false));
  els.editStatewide?.addEventListener('change', () => {
    els.editCountyWrap?.classList.toggle('d-none', Boolean(els.editStatewide.checked));
    renderSelectedCountyChips();
    if (!els.editStatewide.checked && !currentStateCounties.length) refreshCountyPicker(true);
  });
  els.editCountySearch?.addEventListener('input', () => renderCountyPickerList());
  els.editCountyList?.addEventListener('change', (ev) => {
    const cb = ev.target.closest('.gd-county-cb');
    if (!cb) return;
    if (cb.checked) selectedCounties.set(cb.value, { countyFips: cb.value, name: cb.dataset.name });
    else selectedCounties.delete(cb.value);
    renderSelectedCountyChips();
  });
  els.editSelectedChips?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.gd-chip-remove');
    if (!btn) return;
    selectedCounties.delete(btn.dataset.fips);
    renderSelectedCountyChips();
    renderCountyPickerList();
  });

  // Wire main toolbar and filters
  els.refreshBtn?.addEventListener('click', () => loadList());
  els.syncBtn?.addEventListener('click', () => syncOpenFema());
  els.addBtn?.addEventListener('click', () => openModal(null));
  els.confirmDeleteBtn?.addEventListener('click', () => confirmDeleteRow());
  els.clearFiltersBtn?.addEventListener('click', () => resetFilters());
  els.signInBtn?.addEventListener('click', () => {
    window.FinanceWriteAuth.signIn().catch(() => setStatus('Sign-in could not be opened. Reload the page and try again.', true));
  });
  els.form?.addEventListener('submit', saveForm);
  els.since?.addEventListener('change', () => loadList());
  els.state?.addEventListener('change', () => loadList());
  els.kind?.addEventListener('change', () => loadList());
  els.loansOnly?.addEventListener('change', () => renderVisibleRows());
  els.iaOnly?.addEventListener('change', () => renderVisibleRows());
  els.footprintOnly?.addEventListener('change', () => renderVisibleRows());
  els.needsPolicy?.addEventListener('change', () => renderVisibleRows());
  els.search?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => renderVisibleRows(), 150);
  });
  els.kpiLoansBtn?.addEventListener('click', () => {
    if (els.loansOnly) els.loansOnly.checked = !els.loansOnly.checked;
    renderVisibleRows();
  });
  els.kpiNeedsPolicyBtn?.addEventListener('click', () => {
    if (els.needsPolicy) els.needsPolicy.checked = !els.needsPolicy.checked;
    renderVisibleRows();
  });

  populateStateSelect(els.state, true);
  populateStateSelect(els.editState, false);
  hydrateFiltersFromUrl();
  window.FinanceWriteAuth?.canWrite().then(setCanEdit);
  loadList();
})();
