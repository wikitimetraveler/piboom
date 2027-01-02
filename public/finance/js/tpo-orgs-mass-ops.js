/**
 * Development work by David Lane
 *
 * Mass Check (Live Audit) & Mass Update (Dry-Run + Confirmed Bulk PATCH)
 * for Encompass TPO External Organizations. Coordinates with window.tpoOrgsMap.
 */
(function () {
  'use strict';

  const AUDIT_BATCH_SIZE = 15;
  const UPDATE_BATCH_SIZE = 10;

  const selectedIds = new Set();
  const lastOpById = new Map();
  let activeAbort = null;
  let opGeneration = 0;
  let verifiedDryRun = null;

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function encompassFetch(url, options) {
    if (window.encompassApi && typeof window.encompassApi.encompassFetch === 'function') {
      return window.encompassApi.encompassFetch(url, options);
    }
    return fetch(url, options);
  }

  function setAlert(message, variant) {
    const el = $('tpoMassAlert');
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.hidden = false;
    el.className = `alert py-2 small mb-3 alert-${variant || 'info'}`;
    el.textContent = message;
  }

  function setProgress(done, total, label, active) {
    const wrap = $('tpoMassProgress');
    const bar = $('tpoMassProgressBar');
    const labelEl = $('tpoMassProgressLabel');
    const pctEl = $('tpoMassProgressPct');
    const stopBtn = $('tpoMassStopBtn');
    if (!wrap || !bar) return;

    if (!active || total <= 0) {
      wrap.hidden = true;
      if (stopBtn) stopBtn.hidden = true;
      return;
    }
    const pct = Math.min(100, Math.round((done / total) * 100));
    wrap.hidden = false;
    if (stopBtn) stopBtn.hidden = false;
    bar.style.width = `${pct}%`;
    bar.parentElement?.setAttribute('aria-valuenow', String(pct));
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (labelEl) labelEl.textContent = `${label} (${done} of ${total})…`;
  }

  function cancelActiveOp() {
    opGeneration += 1;
    if (activeAbort) {
      try {
        activeAbort.abort();
      } catch (_) {
        /* ignore */
      }
      activeAbort = null;
    }
    setProgress(0, 0, '', false);
  }

  function invalidatePreview() {
    verifiedDryRun = null;
    const box = $('tpoMassPreviewBox');
    const check = $('tpoMassConfirmCheck');
    const applyBtn = $('tpoMassApplyBtn');
    if (box) box.hidden = true;
    if (check) check.checked = false;
    if (applyBtn) applyBtn.disabled = true;
  }

  function getFilteredOrgs() {
    return window.tpoOrgsMap?.getFilteredOrgs?.() || [];
  }

  function getSelectedOrgsFromFiltered() {
    const filtered = getFilteredOrgs();
    return filtered.filter((o) => o.id && selectedIds.has(String(o.id)));
  }

  function getTargetOrgIdsForAudit() {
    const selected = getSelectedOrgsFromFiltered();
    if (selected.length > 0) return selected.map((o) => String(o.id));
    return getFilteredOrgs()
      .filter((o) => o.id)
      .map((o) => String(o.id));
  }

  function collectChanges() {
    const changes = {};
    const readBool = (id, key) => {
      const v = $(id)?.value || '';
      if (v === 'true') changes[key] = true;
      else if (v === 'false') changes[key] = false;
    };
    readBool('tpoPatchMfa', 'isMfaEnabled');
    readBool('tpoPatchLoginDisabled', 'isLoginDisabled');
    readBool('tpoPatchNoAfterHourWires', 'noAfterHourWires');
    readBool('tpoPatchFirstPayments', 'canAcceptFirstPayments');
    readBool('tpoPatchWatchlist', 'addToWatchlist');
    readBool('tpoPatchFundOwnName', 'canFundInOwnName');
    readBool('tpoPatchCloseOwnName', 'canCloseInOwnName');
    readBool('tpoPatchLpaSponsored', 'isLpaSponsored');

    const tz = ($('tpoPatchTimeZone')?.value || '').trim();
    if (tz) changes.timeZone = tz;

    const brokerOpts = ($('tpoPatchBrokerOptions')?.value || '').trim();
    if (brokerOpts) changes.brokerOptions = brokerOpts;

    return changes;
  }

  function renderTriBadge(val, onText, offText, onClass, offClass) {
    if (val === true) {
      return `<span class="tpo-tri-badge ${onClass || 'tpo-tri-badge--on'}">${escapeHtml(onText)}</span>`;
    }
    if (val === false) {
      return `<span class="tpo-tri-badge ${offClass || 'tpo-tri-badge--off'}">${escapeHtml(offText)}</span>`;
    }
    return '<span class="tpo-tri-badge tpo-tri-badge--unknown">?</span>';
  }

  function updateSummaryAndTargetBadge() {
    const filtered = getFilteredOrgs();
    let mfaOn = 0;
    let mfaOff = 0;
    let mfaUnknown = 0;
    let loginDisabled = 0;
    let watchlist = 0;

    filtered.forEach((org) => {
      if (org.isMfaEnabled === true) mfaOn += 1;
      else if (org.isMfaEnabled === false) mfaOff += 1;
      else mfaUnknown += 1;
      if (org.isLoginDisabled === true) loginDisabled += 1;
      if (org.addToWatchlist === true) watchlist += 1;
    });

    const set = (id, v) => {
      const el = $(id);
      if (el) el.textContent = String(v);
    };
    set('tpoAuditMfaOn', mfaOn);
    set('tpoAuditMfaOff', mfaOff);
    set('tpoAuditMfaUnknown', mfaUnknown);
    set('tpoAuditLoginDisabled', loginDisabled);
    set('tpoAuditWatchlist', watchlist);

    const badge = $('tpoMassTargetBadge');
    const selectedCount = getSelectedOrgsFromFiltered().length;
    if (badge) {
      badge.textContent = `${selectedCount} selected`;
      badge.className = `badge ${selectedCount > 0 ? 'text-bg-primary' : 'text-bg-secondary'}`;
    }

    const master = $('tpoMassSelectAll');
    if (master) {
      const withId = filtered.filter((o) => o.id);
      master.checked = withId.length > 0 && selectedCount === withId.length;
      master.indeterminate = selectedCount > 0 && selectedCount < withId.length;
    }
  }

  function renderTable() {
    const tbody = $('tpoMassTableBody');
    if (!tbody) return;
    const filtered = getFilteredOrgs();
    updateSummaryAndTargetBadge();

    if (filtered.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="9" class="text-center tpo-muted py-3">No organizations match the current filters.</td></tr>';
      return;
    }

    const rows = filtered
      .map((org) => {
        const id = org.id ? String(org.id) : '';
        const checked = id && selectedIds.has(id) ? ' checked' : '';
        const disabledAttr = id ? '' : ' disabled';
        const place = [org.address?.city, org.address?.state].filter(Boolean).join(', ') || '—';
        const wires =
          org.noAfterHourWires === true
            ? 'No AH'
            : org.noAfterHourWires === false
              ? 'AH OK'
              : '?';
        const pay =
          org.canAcceptFirstPayments === true
            ? '1st Pay'
            : org.canAcceptFirstPayments === false
              ? 'No 1st'
              : '?';
        const op = id ? lastOpById.get(id) : null;
        const statusHtml = op
          ? op.ok
            ? `<span class="tpo-tri-badge tpo-tri-badge--on">${escapeHtml(op.text)}</span>`
            : `<span class="tpo-tri-badge tpo-tri-badge--off" title="${escapeHtml(op.text)}">${escapeHtml(op.text.slice(0, 32))}</span>`
          : org.auditHydrated
            ? '<span class="tpo-muted small">Hydrated</span>'
            : '<span class="tpo-muted small">Unchecked</span>';

        return (
          '<tr>' +
          `<td><input class="form-check-input tpo-mass-row-cb" type="checkbox" data-org-id="${escapeHtml(id)}"${checked}${disabledAttr} aria-label="Select ${escapeHtml(org.name)}" /></td>` +
          `<td><button type="button" class="tpo-mass-table-link" data-focus-key="${escapeHtml(org._key)}">${escapeHtml(org.name)}</button>${org.organizationId ? `<div class="tpo-muted small">#${escapeHtml(org.organizationId)}</div>` : ''}</td>` +
          `<td><span class="small">${escapeHtml(org.orgType || '')}</span></td>` +
          `<td><span class="small">${escapeHtml(place)}</span></td>` +
          `<td>${renderTriBadge(org.isMfaEnabled, 'Enabled', 'Disabled', 'tpo-tri-badge--on', 'tpo-tri-badge--off')}</td>` +
          `<td>${renderTriBadge(org.isLoginDisabled, 'Disabled', 'Active', 'tpo-tri-badge--warn', 'tpo-tri-badge--on')}</td>` +
          `<td>${renderTriBadge(org.addToWatchlist, 'Yes', 'No', 'tpo-tri-badge--warn', 'tpo-tri-badge--unknown')}</td>` +
          `<td><span class="small">${escapeHtml(wires)} / ${escapeHtml(pay)}</span></td>` +
          `<td>${statusHtml}</td>` +
          '</tr>'
        );
      })
      .join('');

    tbody.innerHTML = rows;

    tbody.querySelectorAll('.tpo-mass-row-cb').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.getAttribute('data-org-id');
        if (!id) return;
        if (cb.checked) selectedIds.add(id);
        else selectedIds.delete(id);
        invalidatePreview();
        updateSummaryAndTargetBadge();
      });
    });

    tbody.querySelectorAll('[data-focus-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-focus-key');
        if (!key) return;
        window.tpoOrgsMap?.focusOrg?.(key);
        $('external-orgs-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  async function runMassAudit() {
    const orgIds = getTargetOrgIdsForAudit();
    if (orgIds.length === 0) {
      setAlert('No organizations with valid IDs are available to audit.', 'warning');
      return;
    }

    cancelActiveOp();
    const gen = opGeneration;
    activeAbort = new AbortController();
    const auditBtn = $('tpoMassAuditBtn');
    const applyBtn = $('tpoMassApplyBtn');
    if (auditBtn) auditBtn.disabled = true;
    if (applyBtn) applyBtn.disabled = true;

    let done = 0;
    let okTotal = 0;
    let errTotal = 0;
    setProgress(0, orgIds.length, 'Auditing organizations', true);
    setAlert(`Running live audit on ${orgIds.length} organization(s)…`, 'info');

    try {
      for (let i = 0; i < orgIds.length; i += AUDIT_BATCH_SIZE) {
        if (gen !== opGeneration) return;
        const batch = orgIds.slice(i, i + AUDIT_BATCH_SIZE);
        const res = await encompassFetch('/api/encompass-tpo/external-orgs/audit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orgIds: batch }),
          signal: activeAbort.signal,
        });
        const data = await res.json().catch(() => ({}));
        if (gen !== opGeneration) return;
        if (!res.ok) {
          const msg = data.details || data.error || `HTTP ${res.status}`;
          batch.forEach((id) => lastOpById.set(id, { ok: false, text: `Audit err: ${msg}` }));
          errTotal += batch.length;
          done += batch.length;
          setProgress(done, orgIds.length, 'Auditing organizations', true);
          renderTable();
          continue;
        }
        const updates = [];
        (data.results || []).forEach((r) => {
          if (r.ok && r.org) {
            okTotal += 1;
            lastOpById.set(String(r.id), { ok: true, text: 'Checked' });
            updates.push({ id: r.id, org: r.org });
          } else {
            errTotal += 1;
            lastOpById.set(String(r.id), { ok: false, text: r.error || `HTTP ${r.status}` });
          }
        });
        if (updates.length > 0) window.tpoOrgsMap?.mergeOrgUpdates?.(updates);
        else renderTable();

        done += batch.length;
        setProgress(done, orgIds.length, 'Auditing organizations', true);
      }

      if (gen === opGeneration) {
        setAlert(
          `Mass check finished: ${okTotal} checked, ${errTotal} failed.`,
          errTotal > 0 ? 'warning' : 'success',
        );
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setAlert(`Mass check failed: ${err?.message || err}`, 'danger');
      }
    } finally {
      if (gen === opGeneration) {
        activeAbort = null;
        setProgress(0, 0, '', false);
      }
      if (auditBtn) auditBtn.disabled = false;
      const check = $('tpoMassConfirmCheck');
      if (applyBtn) applyBtn.disabled = !(verifiedDryRun && check?.checked);
    }
  }

  async function runDryRunPreview() {
    const selected = getSelectedOrgsFromFiltered();
    if (selected.length === 0) {
      setAlert('Select at least one organization checkbox before previewing a mass update.', 'warning');
      return;
    }
    const changes = collectChanges();
    if (Object.keys(changes).length === 0) {
      setAlert('Choose at least one field change in the Mass Update Builder.', 'warning');
      return;
    }
    const orgIds = selected.map((o) => String(o.id));
    try {
      const res = await encompassFetch('/api/encompass-tpo/external-orgs/mass-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgIds, changes, dryRun: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAlert(`Preview failed: ${data.details || data.error || `HTTP ${res.status}`}`, 'danger');
        return;
      }
      verifiedDryRun = {
        encompassEnv: data.encompassEnv || window.tpoOrgsMap?.getEncompassEnv?.() || 'correspondent',
        orgIds: data.orgIds || orgIds,
        changes,
        patchPayload: data.patchPayload,
      };
      const countEl = $('tpoMassPreviewCount');
      const envEl = $('tpoMassPreviewEnv');
      const jsonEl = $('tpoMassPreviewJson');
      const box = $('tpoMassPreviewBox');
      const check = $('tpoMassConfirmCheck');
      const applyBtn = $('tpoMassApplyBtn');
      if (countEl) countEl.textContent = String(verifiedDryRun.orgIds.length);
      if (envEl) envEl.textContent = verifiedDryRun.encompassEnv;
      if (jsonEl) jsonEl.textContent = JSON.stringify(verifiedDryRun.patchPayload, null, 2);
      if (check) check.checked = false;
      if (applyBtn) applyBtn.disabled = true;
      if (box) box.hidden = false;
      setAlert('Dry run ready. Review the payload and check the confirmation box to apply live.', 'info');
    } catch (err) {
      setAlert(`Preview request failed: ${err?.message || err}`, 'danger');
    }
  }

  async function applyMassUpdate() {
    const check = $('tpoMassConfirmCheck');
    if (!verifiedDryRun || !check?.checked) {
      setAlert('Run Preview PATCH and check the confirmation box before applying.', 'warning');
      return;
    }

    const { orgIds, changes } = verifiedDryRun;
    cancelActiveOp();
    const gen = opGeneration;
    activeAbort = new AbortController();
    const applyBtn = $('tpoMassApplyBtn');
    const auditBtn = $('tpoMassAuditBtn');
    if (applyBtn) applyBtn.disabled = true;
    if (auditBtn) auditBtn.disabled = true;

    let done = 0;
    let updatedTotal = 0;
    let failedTotal = 0;
    setProgress(0, orgIds.length, 'Applying live PATCH updates', true);
    setAlert(`Applying live mass update to ${orgIds.length} organization(s)…`, 'warning');

    try {
      for (let i = 0; i < orgIds.length; i += UPDATE_BATCH_SIZE) {
        if (gen !== opGeneration) return;
        const batch = orgIds.slice(i, i + UPDATE_BATCH_SIZE);
        const res = await encompassFetch('/api/encompass-tpo/external-orgs/mass-update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orgIds: batch, changes, dryRun: false, confirm: true }),
          signal: activeAbort.signal,
        });
        const data = await res.json().catch(() => ({}));
        if (gen !== opGeneration) return;
        if (!res.ok) {
          const msg = data.details || data.error || `HTTP ${res.status}`;
          batch.forEach((id) => lastOpById.set(id, { ok: false, text: `Update err: ${msg}` }));
          failedTotal += batch.length;
          done += batch.length;
          setProgress(done, orgIds.length, 'Applying live PATCH updates', true);
          renderTable();
          continue;
        }
        const updates = [];
        (data.results || []).forEach((r) => {
          if (r.ok) {
            updatedTotal += 1;
            lastOpById.set(String(r.id), { ok: true, text: 'Updated' });
            updates.push(r.org ? { id: r.id, org: r.org } : { id: r.id, optimisticChanges: changes });
          } else {
            failedTotal += 1;
            lastOpById.set(String(r.id), { ok: false, text: r.error || `HTTP ${r.status}` });
          }
        });
        if (updates.length > 0) window.tpoOrgsMap?.mergeOrgUpdates?.(updates);
        else renderTable();

        done += batch.length;
        setProgress(done, orgIds.length, 'Applying live PATCH updates', true);
      }

      if (gen === opGeneration) {
        invalidatePreview();
        setAlert(
          `Mass update complete: ${updatedTotal} updated, ${failedTotal} failed.`,
          failedTotal > 0 ? 'warning' : 'success',
        );
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setAlert(`Mass update failed: ${err?.message || err}`, 'danger');
      }
    } finally {
      if (gen === opGeneration) {
        activeAbort = null;
        setProgress(0, 0, '', false);
      }
      if (auditBtn) auditBtn.disabled = false;
    }
  }

  function csvCell(val) {
    const s = val === null || val === undefined ? '' : String(val);
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function exportCsv() {
    const filtered = getFilteredOrgs();
    if (filtered.length === 0) {
      setAlert('No organizations to export.', 'warning');
      return;
    }
    const headers = [
      'ID',
      'Organization ID',
      'Name',
      'Type',
      'City',
      'State',
      'ZIP',
      'MFA Enabled',
      'Login Disabled',
      'Watchlist',
      'No After-Hour Wires',
      'Can Accept First Payments',
      'Fund in Own Name',
      'Close in Own Name',
      'LPA Sponsored',
      'Broker Options',
      'Primary AE',
      'Last Op Status',
    ];
    const fmtTri = (v) => (v === true ? 'true' : v === false ? 'false' : '');
    const lines = [headers.map(csvCell).join(',')];
    filtered.forEach((org) => {
      const op = org.id ? lastOpById.get(String(org.id)) : null;
      lines.push(
        [
          org.id,
          org.organizationId,
          org.name,
          org.orgType,
          org.address?.city,
          org.address?.state,
          org.address?.zip,
          fmtTri(org.isMfaEnabled),
          fmtTri(org.isLoginDisabled),
          fmtTri(org.addToWatchlist),
          fmtTri(org.noAfterHourWires),
          fmtTri(org.canAcceptFirstPayments),
          fmtTri(org.canFundInOwnName),
          fmtTri(org.canCloseInOwnName),
          fmtTri(org.isLpaSponsored),
          org.brokerOptions,
          org.primaryAe,
          op ? op.text : '',
        ]
          .map(csvCell)
          .join(','),
      );
    });
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tpo-external-orgs-audit.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function bindEvents() {
    $('tpoMassSelectFilteredBtn')?.addEventListener('click', () => {
      getFilteredOrgs().forEach((o) => {
        if (o.id) selectedIds.add(String(o.id));
      });
      invalidatePreview();
      renderTable();
    });

    $('tpoMassSelectMfaOffBtn')?.addEventListener('click', () => {
      selectedIds.clear();
      getFilteredOrgs().forEach((o) => {
        if (o.id && o.isMfaEnabled === false) selectedIds.add(String(o.id));
      });
      invalidatePreview();
      renderTable();
    });

    $('tpoMassSelectMfaUnknownBtn')?.addEventListener('click', () => {
      selectedIds.clear();
      getFilteredOrgs().forEach((o) => {
        if (o.id && (o.isMfaEnabled === null || o.isMfaEnabled === undefined)) {
          selectedIds.add(String(o.id));
        }
      });
      invalidatePreview();
      renderTable();
    });

    $('tpoMassClearSelBtn')?.addEventListener('click', () => {
      selectedIds.clear();
      invalidatePreview();
      renderTable();
    });

    $('tpoMassSelectAll')?.addEventListener('change', (e) => {
      const checked = Boolean(e.target?.checked);
      getFilteredOrgs().forEach((o) => {
        if (!o.id) return;
        if (checked) selectedIds.add(String(o.id));
        else selectedIds.delete(String(o.id));
      });
      invalidatePreview();
      renderTable();
    });

    document.querySelectorAll('.tpo-patch-control').forEach((el) => {
      el.addEventListener('change', invalidatePreview);
      el.addEventListener('input', invalidatePreview);
    });

    $('tpoMassConfirmCheck')?.addEventListener('change', (e) => {
      const applyBtn = $('tpoMassApplyBtn');
      if (applyBtn) applyBtn.disabled = !(verifiedDryRun && e.target?.checked);
    });

    $('tpoMassAuditBtn')?.addEventListener('click', runMassAudit);
    $('tpoMassStopBtn')?.addEventListener('click', () => {
      cancelActiveOp();
      setAlert('Operation stopped.', 'secondary');
    });
    $('tpoMassDryRunBtn')?.addEventListener('click', runDryRunPreview);
    $('tpoMassApplyBtn')?.addEventListener('click', applyMassUpdate);
    $('tpoMassExportCsvBtn')?.addEventListener('click', exportCsv);

    window.addEventListener('encompassEnvChanged', () => {
      cancelActiveOp();
      selectedIds.clear();
      lastOpById.clear();
      invalidatePreview();
      renderTable();
    });
  }

  function init() {
    if (!$('tpo-mass-ops')) return;
    bindEvents();
    if (window.tpoOrgsMap?.subscribe) {
      window.tpoOrgsMap.subscribe(renderTable);
    }
    renderTable();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
