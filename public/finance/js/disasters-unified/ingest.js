/**
 * Development work by David Lane
 */
/**
 * Unified Disasters — API pull, source deck, loadDisasters
 * Loaded in global scope after prior scripts (see disasters-unified.html).
 */

const UNIFIED_SOURCE_KEYS = ['fema', 'firms', 'usgs', 'nws', 'nhc', 'floodzones'];



function normalizeSourceKeyForDeck(source) {
  const s = String(source || '').trim().toLowerCase();
  if (s === 'noaa') return 'nws';
  if (s === 'nfhl' || s === 'flood') return 'floodzones';
  return s;
}

function createSourceBadgeHtml(source) {
  const src = normalizeSourceKeyForDeck(source);
  if (!src) return '';
  const label = src === 'floodzones' ? 'FLOOD' : src.toUpperCase();
  return `<span class="source-badge source-${src}">${label}</span>`;
}

function renderSourceDeckCounts(rows) {
  const counts = {};
  UNIFIED_SOURCE_KEYS.forEach((k) => { counts[k] = 0; });
  (rows || []).forEach((r) => {
    const k = normalizeSourceKeyForDeck(r.source);
    if (Object.prototype.hasOwnProperty.call(counts, k)) counts[k] += 1;
  });
  UNIFIED_SOURCE_KEYS.forEach((k) => {
    const el = document.querySelector(`[data-source-count="${k}"]`);
    if (el) el.textContent = String(counts[k] || 0);
  });
  window.__lastSourceDeckCounts = counts;
  updateSourceFreshnessDots();
  updateSourceHealthLine();
}

async function refreshSourceStatsFromApi() {
  const data = await getDisasterStats();
  const bySource = data?.bySource || [];
  const sourceHealthRows = data?.sourceHealth || [];
  const healthMap = {};
  sourceHealthRows.forEach((row) => {
    const k = normalizeSourceKeyForDeck(row.source);
    if (k) healthMap[k] = row;
  });
  let dbTotal = 0;
  bySource.forEach((row) => {
    const k = normalizeSourceKeyForDeck(row.source);
    const el = document.querySelector(`[data-source-db="${k}"]`);
    const count = Number(row.count) || 0;
    dbTotal += count;
    if (el && row.count != null) {
      el.textContent = `· ${row.count} DB`;
      el.hidden = false;
    }
    if (k && !healthMap[k] && (row.last_success_at || row.last_error)) {
      healthMap[k] = row;
    }
  });
  window.__lastSourceHealthMap = healthMap;
  updateSourceFreshnessDots();
  updateSourceHealthLine();
  if (dbTotal === 0) {
    setDashboardStatus(
      'Postgres has no disaster rows yet. Click Pull all sources to fetch live APIs into the database (takes a few minutes).',
      'warning',
    );
  }
  return dbTotal;
}

function formatAgeShort(iso) {
  if (!iso) return null;
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return 'just now';
  const mins = Math.round(ms / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 48) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

function updateSourceFreshnessDots() {
  const counts = window.__lastSourceDeckCounts || {};
  const healthMap = window.__lastSourceHealthMap || {};
  const STALE_MS = 36 * 60 * 60 * 1000;
  document.querySelectorAll('#unifiedSourceChips .source-chip[data-source]').forEach((chip) => {
    const key = chip.getAttribute('data-source');
    if (!key) return;
    chip.classList.remove('freshness-ok', 'freshness-warn', 'freshness-error', 'freshness-off');
    const active = chip.classList.contains('source-chip-active');
    if (!active) {
      chip.classList.add('freshness-off');
      return;
    }
    const h = healthMap[key];
    if (h) {
      if (h.last_error) {
        chip.classList.add('freshness-error');
        chip.title = `${key.toUpperCase()} last pull failed: ${h.last_error}`;
        return;
      }
      if (h.last_success_at) {
        const ageMs = Date.now() - new Date(h.last_success_at).getTime();
        const ageLabel = formatAgeShort(h.last_success_at);
        if (Number.isFinite(ageMs) && ageMs > STALE_MS) {
          chip.classList.add('freshness-warn');
          chip.title = `${key.toUpperCase()} last refreshed ${ageLabel} (stale)`;
        } else {
          chip.classList.add('freshness-ok');
          chip.title = `${key.toUpperCase()} last refreshed ${ageLabel}`;
        }
        return;
      }
    }
    const n = counts[key] || 0;
    if (n > 0) chip.classList.add('freshness-ok');
    else chip.classList.add('freshness-warn');
  });
}

function updateSourceHealthLine() {
  const el = document.getElementById('sourceHealthLine');
  if (!el) return;
  const counts = window.__lastSourceDeckCounts || {};
  const healthMap = window.__lastSourceHealthMap || {};
  const activeChips = [...document.querySelectorAll('#unifiedSourceChips .source-chip-active[data-source]')];
  if (!activeChips.length) {
    el.innerHTML = '<i class="bi bi-info-circle me-1"></i>Enable at least one source in the command deck.';
    return;
  }
  const activeKeys = activeChips.map((c) => c.getAttribute('data-source')).filter(Boolean);
  const errored = activeKeys.filter((k) => healthMap[k]?.last_error);
  const STALE_MS = 36 * 60 * 60 * 1000;
  const staleByAge = activeKeys.filter((k) => {
    const ts = healthMap[k]?.last_success_at;
    return ts && (Date.now() - new Date(ts).getTime()) > STALE_MS;
  });
  const latestSuccessMs = activeKeys.reduce((max, k) => {
    const ts = healthMap[k]?.last_success_at;
    if (!ts) return max;
    const ms = new Date(ts).getTime();
    return Number.isFinite(ms) && ms > max ? ms : max;
  }, 0);

  if (errored.length) {
    const detail = errored.map((k) => `${duEscapeHtml(k.toUpperCase())} (${duEscapeHtml(healthMap[k].last_error)})`).join('; ');
    el.innerHTML = `<i class="bi bi-exclamation-octagon text-danger me-1"></i><span class="text-danger fw-semibold">Source pull error:</span> ${detail}`;
    return;
  }
  if (staleByAge.length) {
    el.innerHTML = `<i class="bi bi-exclamation-triangle text-warning me-1"></i><span class="text-warning">Stale feed (&gt;36h):</span> ${staleByAge.map((s) => s.toUpperCase()).join(', ')} — click Pull all sources.`;
    return;
  }
  if (latestSuccessMs > 0) {
    const ageLabel = formatAgeShort(new Date(latestSuccessMs).toISOString());
    el.innerHTML = `<i class="bi bi-check-circle text-success me-1"></i>${activeKeys.length} source(s) active · latest ingest ${ageLabel}.`;
    return;
  }
  const empty = activeKeys.filter((k) => (counts[k] || 0) === 0);
  if (empty.length) {
    el.innerHTML = `<i class="bi bi-info-circle me-1"></i>No ingest timestamps recorded yet; ${empty.map((s) => s.toUpperCase()).join(', ')} returned 0 rows in this view.`;
  } else {
    el.innerHTML = `<i class="bi bi-check-circle text-success me-1"></i>${activeKeys.length} source(s) reporting rows in the current grid.`;
  }
}

function syncSourceChipsFromSelect() {
  const selected = new Set($('#sourceInput').val() || []);
  document.querySelectorAll('#unifiedSourceChips .source-chip[data-source]').forEach((chip) => {
    chip.classList.toggle('source-chip-active', selected.has(chip.getAttribute('data-source')));
  });
  updateFirmsDeferredAlert();
  updateSourceFreshnessDots();
}

function updateFirmsDeferredAlert() {
  const sources = $('#sourceInput').val() || [];
  $('#firmsDeferredAlert').toggleClass('d-none', sources.includes('firms'));
}

function toggleUnifiedSourceChip(btn, sourceKey) {
  btn.classList.toggle('source-chip-active');
  const on = btn.classList.contains('source-chip-active');
  $(`#sourceInput option[value="${sourceKey}"]`).prop('selected', on);
  updateFirmsDeferredAlert();
  updateSourceFreshnessDots();
  scheduleFilterApply();
}

function scheduleFilterApply() {
  if (!duCountyIntelLoaded) return;
  clearTimeout(duFilterApplyTimer);
  duFilterApplyTimer = setTimeout(() => {
    duFilterApplyTimer = null;
    syncSourceChipsFromSelect();
    loadDisasters();
  }, DU_FILTER_APPLY_DEBOUNCE_MS);
}

function applyFiltersNow() {
  clearTimeout(duFilterApplyTimer);
  duFilterApplyTimer = null;

  syncSourceChipsFromSelect();
  duCountyIntelLoaded = true;
  duMultiPanelMode = true;
  loadDisasters();
}

/** Enable a source in the multiselect + chip (e.g. after combined pull ingests FIRMS). */
function ensureUnifiedSourceSelected(sourceKey) {
  const opt = $(`#sourceInput option[value="${sourceKey}"]`);
  if (!opt.length) return;
  opt.prop('selected', true);
  const chip = document.querySelector(`#unifiedSourceChips .source-chip[data-source="${sourceKey}"]`);
  if (chip) chip.classList.add('source-chip-active');
  updateFirmsDeferredAlert();
  updateSourceFreshnessDots();
}

function readDisasterFilterInputs() {
  const state = $('#stateInput').val().trim().toUpperCase();
  if (state) $('#stateInput').val(state);
  const filters = {
    state,
    county: $('#countyInput').val().trim(),
    sources: $('#sourceInput').val() || [],
    events: $('#eventInput').val() || [],
  };
  const csvLink = document.getElementById('duExportCsvLink');
  if (csvLink) {
    const qp = new URLSearchParams();
    if (filters.state) qp.set('state', filters.state);
    if (filters.county) qp.set('county', filters.county);
    const dbSources = filters.sources.filter((s) => s !== 'floodzones' && s !== 'alertcalifornia');
    if (dbSources.length === 1) qp.set('source', dbSources[0]);
    else if (dbSources.length > 1) qp.set('sources', dbSources.join(','));
    if (filters.events.length === 1) qp.set('event', filters.events[0]);
    const qs = qp.toString();
    csvLink.href = `/api/disasters/export.csv${qs ? `?${qs}` : ''}`;
  }
  return filters;
}

function normalizeCountyKey(name) {
  return String(name || '').replace(/\s+County$/i, '').trim().toLowerCase();
}

function filterRowsByCounty(rows, county) {
  const key = normalizeCountyKey(county);
  if (!key) return rows;
  return (rows || []).filter((r) => {
    const cn = normalizeCountyKey(r.county_name);
    return cn === key || cn.includes(key) || key.includes(cn);
  });
}

function applyCountyDisasterFilter(county) {
  const state = duSelectedGeoState || $('#stateInput').val().trim().toUpperCase();
  const { events } = readDisasterFilterInputs();
  duGeoLoadScope = 'county';
  duSelectedGeoCounty = county;
  $('#countyInput').val(county);

  let rows = filterRowsByCounty(duStateDisasterRows, county);
  rows = applyEventTypeFilter(rows, events);
  finishDisastersLoad(rows);

  const label = `${county}, ${state}`;
  setDashboardStatus(
    rows.length
      ? `Showing ${rows.length} event${rows.length === 1 ? '' : 's'} in ${label} (filtered from statewide data).`
      : `No events in ${label} for current filters — try another county or broaden sources.`,
    rows.length ? 'success' : 'info'
  );

  const crumb = document.getElementById('duGeoActiveCrumb');
  if (crumb) {
    crumb.textContent = label;
    crumb.hidden = false;
  }

  $('#duLoanScopeMode').val('county');
  syncDuLoanRadiusControls();
  loadLoansForDisaster(
    { state_abbr: state, county_name: county, title: label },
    null
  );

  const url = new URL(window.location.href);
  url.searchParams.set('state', state);
  url.searchParams.set('county', county);
  url.searchParams.delete('scope');
  url.searchParams.set('load', '1');
  window.history.replaceState({}, '', url);
}

function clearCountyDisasterFilter() {
  const state = duSelectedGeoState || $('#stateInput').val().trim().toUpperCase();
  if (!state || !duStateDisasterRows.length) return;
  duGeoLoadScope = 'state';
  duSelectedGeoCounty = null;
  $('#countyInput').val('');
  const { events } = readDisasterFilterInputs();
  const rows = applyEventTypeFilter(duStateDisasterRows, events);
  finishDisastersLoad(rows);
  const stateLabel = typeof duGeoData !== 'undefined' && duGeoData.stateName
    ? duGeoData.stateName(state)
    : state;
  setDashboardStatus(`Showing all ${rows.length} statewide event${rows.length === 1 ? '' : 's'} in ${stateLabel}. Pick a county to narrow.`, 'info');
  const crumb = document.getElementById('duGeoActiveCrumb');
  if (crumb) {
    crumb.textContent = `${stateLabel} (all counties)`;
    crumb.hidden = false;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('state', state);
  url.searchParams.delete('county');
  url.searchParams.delete('scope');
  url.searchParams.set('load', '1');
  window.history.replaceState({}, '', url);
}

if (typeof window !== 'undefined') {
  window.clearCountyDisasterFilter = clearCountyDisasterFilter;
  window.applyCountyDisasterFilter = applyCountyDisasterFilter;
}

function applyEventTypeFilter(rows, events) {
  if (!events || events.length === 0) return rows;
  const evSet = new Set(events.map((e) => String(e).toLowerCase()));
  return rows.filter((d) => evSet.has(String(d.event_type || '').toLowerCase()));
}

function finishDisastersLoad(allRows) {
  if (allRows.length === 0) {
    console.warn('⚠️  No disasters found. Check:');
    console.warn('   - Database connection');
    console.warn('   - Date filter (90 days)');
    console.warn('   - Source/event filters');
    setDashboardStatus('No disaster rows matched current filters. Try broadening source, state, or date criteria.', 'info');
  }
  // Never leave the intel stage in pending (pointer-events:none / greyed-out) after a load.
  document.getElementById('duIntelStage')?.classList.remove('du-intel-stage--pending');
  // Clear loading chrome before painting rows so the grid is never non-interactive while visible.
  setDuInlineLoading(false);
  // Progressive: paint grid/stats first, then chunk Google markers so Leaflet stays interactive.
  ++duMapRenderGeneration;
  renderTable(allRows);
  updateFirmsDeferredAlert();
  const mapGen = duMapRenderGeneration;
  const rowsForMap = getActiveViewDisasterRows();
  window.requestAnimationFrame(() => {
    window.setTimeout(() => {
      if (mapGen !== duMapRenderGeneration) return;
      renderMap(rowsForMap);
    }, 0);
  });
}

async function loadDisasters() {
  const gen = ++duLoadDisastersGeneration;
  // Invalidate any in-flight marker chunks immediately (before await).
  ++duMapRenderGeneration;
  setDuInlineLoading(true);
  setDashboardStatus('');
  if (activeHotspotKey || activeHotspot) {
    activeHotspotKey = null;
    activeHotspot = null;
    updateHotspotFilterUi();
    if (disastersGridApi?.setFilterModel) {
      disastersGridApi.setFilterModel(null);
    } else if (disastersGridApi?.setGridOption) {
      disastersGridApi.setGridOption('filterModel', null);
    }
  } else {
    updateHotspotFilterUi();
  }

  const { state, county, sources, events } = readDisasterFilterInputs();
  const scope = duGeoLoadScope || (county ? 'county' : (state ? 'state' : null));

  if (scope === 'county' && county && duStateDisasterRows.length && duSelectedGeoState === state) {
    const rows = applyEventTypeFilter(filterRowsByCounty(duStateDisasterRows, county), events);
    if (gen === duLoadDisastersGeneration) {
      finishDisastersLoad(rows);
    }
    return;
  }

  if ((scope === 'state' || scope === 'county') && !state) {
    if (gen === duLoadDisastersGeneration) {
      finishDisastersLoad([]);
      setDashboardStatus('Select a state on the hazard lens map first.', 'info');
    }
    return;
  }
  if (scope === 'county' && !county) {
    if (gen === duLoadDisastersGeneration) {
      finishDisastersLoad([]);
      setDashboardStatus('Click a county on the map to load hazard intelligence.', 'info');
    }
    return;
  }
  if (scope === 'usa') {
    // nationwide — no state required
  } else if (!scope) {
    if (gen === duLoadDisastersGeneration) {
      finishDisastersLoad([]);
      setDashboardStatus('Pick a county, load an entire state, or load all USA.', 'info');
    }
    return;
  }

  if (sources.length === 0) {
    if (gen === duLoadDisastersGeneration) {
      setDashboardStatus('Select at least one source in the command deck or Filters.', 'warning');
      finishDisastersLoad([]);
    }
    return;
  }

  let allRows = [];

  const dbSources = sources.filter(s => s !== 'floodzones' && s !== 'alertcalifornia');
  const needsDb = dbSources.length > 0;

  if (needsDb) {
    try {
      const sinceIso = new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString();
      const qp = new URLSearchParams();
      if (state) qp.set('state', state);
      if (scope === 'county' && county) qp.set('county', county);
      if (dbSources.length === 1) {
        qp.set('source', dbSources[0]);
      } else {
        qp.set('sources', dbSources.join(','));
      }
      qp.set('since', sinceIso);
      qp.set('limit', scope === 'usa' ? '5000' : '2000');
      const resp = await fetch(`/api/disasters?${qp.toString()}`);
      if (!resp.ok) {
        throw new Error(`Disaster feed request failed: HTTP ${resp.status}`);
      }
      const json = await resp.json();
      const rows = json.success && json.data?.disasters ? json.data.disasters : [];
      allRows = allRows.concat(rows);
      console.log('📊 Loaded', allRows.length, 'disasters from database (batched sources:', dbSources.join(','), ')');
    } catch (e) {
      console.error('❌ Error loading disasters:', e);
      if (gen === duLoadDisastersGeneration) {
        setDashboardStatus(`Unable to load one or more disaster feeds: ${e.message}`, 'danger');
      }
    }
  }

  if (gen !== duLoadDisastersGeneration) return;

  if (sources.includes('floodzones')) {
    try {
      const floodState = scope === 'usa' ? null : state;
      const floodCounty = scope === 'county' && county ? county : null;
      const floodZoneRows = await loadFloodZones(floodState, floodCounty);
      if (floodZoneRows.length > 0) {
        allRows = allRows.concat(floodZoneRows);
      }
    } catch (e) {
      console.error('❌ Error loading flood zones:', e);
    }
  }

  if (gen !== duLoadDisastersGeneration) return;

  allRows = applyEventTypeFilter(allRows, events);

  if (scope === 'state' && state) {
    duStateDisasterRows = allRows.slice();
  } else if (scope === 'usa') {
    duStateDisasterRows = [];
  }

  finishDisastersLoad(allRows);
}

async function loadFloodZones(state = null, county = null) {
  try {
    const qp = new URLSearchParams();
    if (state) qp.set('state', state);
    if (county) qp.set('county', county);
    
    const url = `/api/loan-pipeline/flood-zones-loans?${qp.toString()}`;
    const resp = await fetch(url);
    const json = await resp.json();
    
    if (!json.success || !json.data) {
      return [];
    }
    
    // Transform flood zone loan data to unified format
    const floodZoneRows = json.data.map(item => ({
      source: 'floodzones',
      event_type: 'flood',
      county_name: item.county || '',
      state_abbr: item.state || '',
      start_time: item.last_flood_zone_check || new Date().toISOString(),
      end_time: null,
      severity: item.high_risk_count || 0,
      title: `Flood Zone ${item.flood_zone || 'Unknown'} - ${item.loan_count || 0} loans`,
      lat: item.avg_latitude || null,
      lng: item.avg_longitude || null,
      source_id: `floodzone_${item.state}_${item.county}_${item.flood_zone || 'unknown'}`,
      raw: item,
      flood_zone: item.flood_zone,
      loan_count: item.loan_count
    }));
    
    return floodZoneRows;
  } catch (error) {
    console.error('❌ Error loading flood zones:', error);
    return [];
  }
}

function setSourcePullStatus(message, tone = 'muted') {
  const el = document.getElementById('duSourcePullStatus');
  if (!el) return;
  el.textContent = message || '';
  el.className = `small du-source-pull-status text-${tone === 'muted' ? 'muted' : tone}`;
}

function setDuPullProgress(message, pct, { visible = true } = {}) {
  const wrap = document.getElementById('duPullProgress');
  const bar = document.getElementById('duPullProgressBar');
  const msgEl = document.getElementById('duPullProgressMsg');
  if (wrap) {
    if (!visible || (!message && pct == null)) {
      wrap.hidden = true;
    } else {
      wrap.hidden = false;
      if (bar && pct != null) bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
      if (msgEl) msgEl.textContent = message || '';
    }
  }
  setSourcePullStatus(message, 'muted');
  const ingestStatus = document.getElementById('duIngestPostgresStatus');
  if (ingestStatus && message) ingestStatus.textContent = message;
}

function setPullButtonsBusy(busy) {
  ['refreshBtnHero', 'duIngestPostgresBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.disabled = !!busy;
    if (busy) {
      btn.dataset.duOriginalHtml = btn.innerHTML;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span> Pulling…';
    } else if (btn.dataset.duOriginalHtml) {
      btn.innerHTML = btn.dataset.duOriginalHtml;
      delete btn.dataset.duOriginalHtml;
    }
  });
}

function formatIngestSummary(data) {
  const labels = {
    fema: 'FEMA',
    firms: 'FIRMS',
    usgs: 'USGS',
    nws: 'NWS',
    nhc: 'NHC',
  };
  const parts = [];
  for (const [key, label] of Object.entries(labels)) {
    const row = data?.[key];
    if (!row) continue;
    if (row.error) {
      parts.push(`${label} failed`);
    } else if (row.skipped === 'skipped') {
      parts.push(`${label} skipped`);
    } else {
      const inserted = row.inserted ?? 0;
      const fetched = row.fetched ?? row.prepared ?? null;
      const skipped = row.skipped ?? 0;
      if (fetched != null && row.likelyFire != null && row.likelyFire !== fetched) {
        parts.push(`${label} +${inserted}/${row.likelyFire} likely (${fetched} scanned)`);
      } else if (fetched != null && inserted === 0 && skipped > 0) {
        parts.push(`${label} ${fetched} ok (${skipped} dup)`);
      } else if (fetched != null) {
        parts.push(`${label} +${inserted}/${fetched}`);
      } else {
        parts.push(`${label} +${inserted}${skipped ? ` (${skipped} dup)` : ''}`);
      }
    }
  }
  return parts.join(' · ');
}

async function refreshDisasters() {
  const startedAt = Date.now();
  const qp = new URLSearchParams();
  if ($('#skipFemaCheck').is(':checked')) qp.set('skipFema', '1');
  qp.set('async', '1');

  showLoadingOverlay('Starting disaster refresh…', 5);
  setPullButtonsBusy(true);
  setDuPullProgress('Starting disaster refresh…', 5);
  setDashboardStatus('Pulling FEMA, FIRMS, USGS, NWS, and NHC in the background…', 'info');
  const subtitle = document.getElementById('loadingIngestSubtitle');
  if (subtitle) subtitle.textContent = 'FEMA · NASA FIRMS · USGS · NWS · NHC';

  try {
    console.log('🔄 Pulling all disaster sources...');
    const { postDisasterRefresh } = await import('/shared/disaster-refresh-client.js');
    const { resp: initialResp, json: initialJson } = await postDisasterRefresh('/api/disasters/refresh', {
      searchParams: qp,
    });

    let refreshJson = initialJson;
    if (initialResp.status === 202 && initialJson?.statusUrl) {
      // Poll real server-reported stage & progressPct instead of faking progress.
      const maxPollMs = 5 * 60_000;
      const pollStart = Date.now();
      while (Date.now() - pollStart < maxPollMs) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
        const statusResp = await fetch(initialJson.statusUrl, { credentials: 'same-origin', cache: 'no-store' });
        if (!statusResp.ok) throw new Error(`Refresh status check failed: HTTP ${statusResp.status}`);
        const statusData = await statusResp.json();
        const job = statusData?.job;
        if (!job) throw new Error('Refresh job status missing');
        updateLoadingStatusDisaster(job.message || 'Refreshing…', job.progressPct ?? 50);
        setDuPullProgress(job.message || 'Refreshing…', job.progressPct ?? 50);
        if (job.status === 'completed') {
          refreshJson = job.result;
          break;
        }
        if (job.status === 'failed') {
          throw new Error(job.error || job.message || 'Background refresh failed');
        }
      }
      if (refreshJson === initialJson) {
        throw new Error('Refresh timed out while polling status');
      }
    } else if (!initialResp.ok || !initialJson?.success) {
      const err = initialJson?.error || initialJson?.details || `HTTP ${initialResp.status}`;
      throw new Error(err);
    }

    console.log('🔄 Pull all sources response:', refreshJson);

    const failedList = refreshJson.failedSources || refreshJson.data?.failedSources || [];
    const hasPullErrors = Boolean(refreshJson.hasErrors || refreshJson.data?.hasErrors || failedList.length > 0);
    if (hasPullErrors) {
      console.warn('Source ingest error(s) during combined pull:', failedList);
    }

    const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
    const summary = formatIngestSummary(refreshJson.data);
    updateLoadingStatusDisaster('Reloading grid from database…', 96);
    setDuPullProgress(`${summary} (${elapsedSec}s)`, 96);
    const femaFetched = refreshJson.data?.fema?.fetched;
    const statusMsg = femaFetched != null
      ? `Pull finished in ${elapsedSec}s. FEMA: ${femaFetched} declarations. ${summary}`
      : `Pull finished in ${elapsedSec}s. ${summary}`;
    setDashboardStatus(statusMsg, hasPullErrors ? 'warning' : 'success');

    await refreshSourceStatsFromApi();

    const firmsResult = refreshJson.data?.firms;
    if (firmsResult && !firmsResult.error && (firmsResult.prepared > 0 || firmsResult.likelyFire > 0)) {
      ensureUnifiedSourceSelected('firms');
    }

    if (typeof duCountyIntelLoaded !== 'undefined' && duCountyIntelLoaded) {
      await loadDisasters();
      hideLoadingOverlay();
      setDuPullProgress('', null, { visible: false });
    } else {
      updateLoadingStatusDisaster('Complete!', 100);
      hideLoadingOverlay();
      setDuPullProgress('', null, { visible: false });
      if (!refreshJson.data?.fema?.error) {
        setDashboardStatus(`${statusMsg} Select a county on the hazard lens to view rows.`, 'success');
      }
    }

    if (window.duWebCrawlPanel?.refresh) {
      void window.duWebCrawlPanel.refresh();
    }
  } catch (error) {
    console.error('❌ Pull all sources failed:', error);
    const msg = error.message || 'Pull all sources failed';
    setDuPullProgress(msg, 100);
    setSourcePullStatus(msg, 'danger');
    setDashboardStatus(
      msg.includes('401') || msg.includes('403') || msg.includes('localhost')
        ? `${msg} — sign in or provide DISASTER_REFRESH_TOKEN on hosted servers.`
        : msg,
      'danger',
    );
    updateLoadingStatusDisaster('Pull failed — see status banner.', 100);
    hideLoadingOverlay();
  } finally {
    setPullButtonsBusy(false);
    setTimeout(() => setDuPullProgress('', null, { visible: false }), 4000);
  }
}

async function getDisasterStats() {
  try {
    const res = await fetch('/api/disasters/stats');
    const json = await res.json();
    if (json.success) return json.data;
  } catch (e) {
    console.warn('Could not load disaster stats:', e);
  }
  return { bySource: [], byEvent: [], byState: [], displayedRows: disastersGridApi?.getDisplayedRowCount?.() ?? 0 };
}



window.duRefreshAllSources = refreshDisasters;
