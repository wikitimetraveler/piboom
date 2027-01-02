/**
 * Development work by David Lane
 */
/**
 * Unified Disasters — selection, AI, shell, bootstrap
 * Loaded in global scope after prior scripts (see disasters-unified.html).
 */

function clearCameraMarkers() {
  cameraMarkers.forEach((entry) => googleAdvancedMarkers.removeMapMarker(entry.marker));
  cameraMarkers = [];
}

function renderNearbyCamerasUI(cameras, meta) {
  const subtitle = DisasterCameraFilters.formatCameraFilterSubtitle(meta, cameras.length);
  $('#duNearbyCamerasSubtitle').text(subtitle);
  const emptyMsg = meta.hasGeo === false
    ? 'No coordinates for distance filter — showing county/state matches if available.'
    : `No cameras within ${meta.radiusMiles || DisasterLoanFilters.DEFAULT_RADIUS_MILES} mi of this location.`;
  $('#duNearbyCamerasList').html(
    DisasterCameraFilters.buildNearbyCamerasListHtml(cameras, emptyMsg)
  );
  const camerasCard = document.getElementById('duNearbyCamerasCard');
  const camerasIdle = document.getElementById('duNearbyCamerasIdle');
  const onCamerasTab = document.getElementById('duLoanPanelCamerasTab')?.classList.contains('active');
  if (camerasCard) {
    camerasCard.style.display = '';
    camerasCard.hidden = !onCamerasTab;
  }
  if (camerasIdle) camerasIdle.hidden = onCamerasTab || camerasCard?.style.display === 'none';
  clearCameraMarkers();
  if (map) {
    DisasterCameraFilters.addCameraMarkersToMap(map, cameras, cameraMarkers);
  }
  lastNearbyCameras = cameras;
  updateSelectionContextStrip();
  refreshAIContext();
}

async function loadNearbyCamerasForDisaster(disasterObj, disasterData) {
  cameraLoadContext = 'disaster';
  const radiusMiles = DisasterLoanFilters.getSelectedRadiusMiles('duLoanRadiusMiles', 'duLoanRadiusCustom');
  const req = DisasterCameraFilters.buildDisasterCameraRequest(disasterObj, disasterData, radiusMiles);
  try {
    const { cameras, meta } = await DisasterCameraFilters.fetchNearbyCameras(req.center, {
      ...req.options,
      radiusMiles
    });
    meta.hasGeo = !!req.center;
    meta.radiusMiles = req.center ? radiusMiles : null;
    renderNearbyCamerasUI(cameras, meta);
  } catch (err) {
    console.error('Error loading nearby cameras:', err);
    $('#duNearbyCamerasSubtitle').text('Failed to load cameras');
    $('#duNearbyCamerasList').html('<p class="text-danger small mb-0">Could not load fire cameras.</p>');
  }
}

async function loadNearbyCamerasForLoan(loan) {
  cameraLoadContext = 'loan';
  const radiusMiles = DisasterLoanFilters.getSelectedRadiusMiles('duLoanRadiusMiles', 'duLoanRadiusCustom');
  const req = DisasterCameraFilters.buildLoanCameraRequest(loan, radiusMiles);
  try {
    const { cameras, meta } = await DisasterCameraFilters.fetchNearbyCameras(req.center, {
      ...req.options,
      radiusMiles
    });
    meta.hasGeo = !!req.center;
    meta.radiusMiles = req.center ? radiusMiles : null;
    renderNearbyCamerasUI(cameras, meta);
  } catch (err) {
    console.error('Error loading cameras for loan:', err);
  }
}

function refreshNearbyCameras() {
  if (cameraLoadContext === 'loan' && selectedLoan) {
    loadNearbyCamerasForLoan(selectedLoan);
  } else if (selectedDisasterObj || selectedDisasterRow) {
    loadNearbyCamerasForDisaster(selectedDisasterObj, selectedDisasterRow);
  }
}

function renderNearbyWeatherAlertsUI(alerts, meta) {
  const subtitle = DisasterWeatherAlertFilters.formatWeatherAlertFilterSubtitle(meta, alerts.length);
  $('#duNearbyWeatherAlertsSubtitle').text(subtitle);
  const emptyMsg = meta.hasGeo === false
    ? 'No coordinates for distance filter — showing NWS alerts for county/state if available.'
    : `No NOAA/NWS alerts within ${meta.radiusMiles || DisasterLoanFilters.DEFAULT_RADIUS_MILES} mi of this location.`;
  $('#duNearbyWeatherAlertsList').html(
    DisasterWeatherAlertFilters.buildNearbyWeatherAlertsListHtml(alerts, emptyMsg)
  );
  const alertsCard = document.getElementById('duNearbyWeatherAlertsCard');
  const alertsIdle = document.getElementById('duNearbyWeatherAlertsIdle');
  if (alertsCard) {
    alertsCard.style.display = '';
    alertsCard.hidden = false;
  }
  if (alertsIdle) alertsIdle.hidden = true;
  lastNearbyWeatherAlerts = alerts;
  updateSelectionContextStrip();
  refreshAIContext();
}

async function loadNearbyWeatherAlertsForDisaster(disasterObj, disasterData) {
  const scopeMode = $('#duLoanScopeMode').val() || 'distance';
  const radiusMiles = DisasterLoanFilters.getSelectedRadiusMiles('duLoanRadiusMiles', 'duLoanRadiusCustom');
  const req = DisasterWeatherAlertFilters.buildDisasterWeatherAlertRequest(
    disasterObj,
    disasterData,
    radiusMiles,
    lastLoadedDisasterRows,
    scopeMode
  );
  try {
    const { alerts, meta } = await DisasterWeatherAlertFilters.fetchNearbyWeatherAlerts(req.center, {
      ...req.options,
      radiusMiles: req.center ? radiusMiles : null,
      scopeMode
    });
    meta.hasGeo = !!req.center && scopeMode === 'distance';
    meta.radiusMiles = req.center && scopeMode === 'distance' ? radiusMiles : null;
    renderNearbyWeatherAlertsUI(alerts, meta);
  } catch (err) {
    console.error('Error loading nearby weather alerts:', err);
    $('#duNearbyWeatherAlertsSubtitle').text('Failed to load weather alerts');
    $('#duNearbyWeatherAlertsList').html('<p class="text-danger small mb-0">Could not load NOAA/NWS alerts.</p>');
  }
}

function refreshNearbyWeatherAlerts() {
  if (selectedDisasterObj || selectedDisasterRow) {
    loadNearbyWeatherAlertsForDisaster(selectedDisasterObj, selectedDisasterRow);
  }
}

function syncDuWorkflowPill(stepNum) {
  const hint = document.getElementById('workflowHint');
  if (hint && stepNum) {
    hint.querySelectorAll('li').forEach((li, idx) => {
      li.classList.toggle('du-workflow-pill-active', idx + 1 === stepNum);
    });
  }
  const strip = document.getElementById('workflowStripDesktop');
  if (strip && stepNum) {
    strip.querySelectorAll('[data-du-section-step]').forEach((btn) => {
      const active = Number(btn.getAttribute('data-du-section-step')) === stepNum;
      btn.classList.toggle('du-workflow-strip-active', active);
      btn.setAttribute('aria-current', active ? 'step' : 'false');
    });
  }
}

function initDuSectionCards() {
  function updateDuSectionHeaderState(sectionId, expanded) {
    const id = String(sectionId || '').replace(/^#/, '').trim();
    const trigger = document.querySelector(
      `[data-bs-target="#${id}"], [data-bs-target="${id}"]`
    );
    if (!trigger) return;
    trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    trigger.classList.toggle('collapsed', !expanded);
  }

  function syncDuWorkflowPillLocal(stepNum) {
    syncDuWorkflowPill(stepNum);
  }

  document.querySelectorAll('.du-section-card-header[role="button"]').forEach((header) => {
    header.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        header.click();
      }
    });
    header.querySelectorAll('.du-section-header-action, button, a.btn').forEach((action) => {
      action.addEventListener('click', (e) => e.stopPropagation());
    });
  });

  ['collapseCommandDeck', 'collapseRiskIntel', 'collapseSpreadsheet', 'collapseEncompassMap', 'collapseLoans'].forEach((sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const step = (sectionId === 'collapseLoans' || sectionId === 'collapseEncompassMap')
      ? 4
      : (sectionId === 'collapseSpreadsheet' ? 3 : 2);
    updateDuSectionHeaderState(sectionId, el.classList.contains('show'));
    el.addEventListener('shown.bs.collapse', () => {
      updateDuSectionHeaderState(sectionId, true);
      syncDuWorkflowPillLocal(step);
      if (sectionId === 'collapseLoans') {
        setDuSectionPillActive('collapseLoans');
        // AG Grid needs a layout pass after Bootstrap expand (was collapsed / 0-height)
        setTimeout(refreshEncompassLoansGridLayout, 50);
        setTimeout(refreshEncompassLoansGridLayout, 200);
      }
      if (sectionId === 'collapseEncompassMap') {
        setDuSectionPillActive('collapseEncompassMap');
        if (typeof initDisastersMap === 'function' && !map) initDisastersMap();
        setTimeout(refreshEncompassLoansGridLayout, 50);
        setTimeout(refreshEncompassLoansGridLayout, 200);
      }
    });
    el.addEventListener('hidden.bs.collapse', () => {
      updateDuSectionHeaderState(sectionId, false);
    });
  });

  syncDuWorkflowPill(duCountyIntelLoaded ? 2 : 1);
}

function duBsCollapseShow(el) {
  if (!el || typeof bootstrap === 'undefined') return;
  bootstrap.Collapse.getOrCreateInstance(el, { toggle: false }).show();
}

function duBsCollapseHide(el, onHidden) {
  if (!el || typeof bootstrap === 'undefined') return;
  const instance = bootstrap.Collapse.getOrCreateInstance(el, { toggle: false });
  if (onHidden) {
    el.addEventListener('hidden.bs.collapse', function handler() {
      el.removeEventListener('hidden.bs.collapse', handler);
      // Section may have been re-shown before this hide animation finished.
      if (el.classList.contains('show')) return;
      onHidden();
    });
  }
  instance.hide();
}

function getDuNavSectionForCollapse(sectionId) {
  const id = String(sectionId || '').replace(/^#/, '').trim();
  const el = document.getElementById(id);
  if (!el) return null;
  if (id === 'collapseLoans') return document.getElementById('duMockedLoansSection');
  if (id === 'collapseEncompassMap') return document.getElementById('duEncompassMapSection');
  if (id === 'collapseGraphDb') return document.getElementById('duGraphDbSection');
  if (id === 'collapseRiskIntel') return document.getElementById('duRiskIntelCard');
  if (id === 'collapseSpreadsheet') return document.getElementById('duSpreadsheetSection');
  const navSection = el.closest('.du-nav-section');
  if (navSection) return navSection;
  return el.closest('.du-section-card');
}

function updateDuSectionHeaderState(sectionId, expanded) {
  const id = String(sectionId || '').replace(/^#/, '').trim();
  const trigger = document.querySelector(
    `[data-bs-target="#${id}"], [data-bs-target="${id}"]`
  );
  if (!trigger) return;
  trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  trigger.classList.toggle('collapsed', !expanded);
}

function setDuSectionPillActive(targetId) {
  const nav = document.getElementById('duSectionSidebarNav');
  if (!nav) return;
  nav.querySelectorAll('[data-bs-target], [data-du-section-target]').forEach((link) => {
    const linkTarget =
      (link.getAttribute('data-bs-target') || link.getAttribute('data-du-section-target') || '').replace(/^#/, '');
    link.classList.toggle('active-section', linkTarget === targetId);
  });
}

function updateDuSectionSidebarActiveState(sectionId, isExpanded) {
  const nav = document.getElementById('duSectionSidebarNav');
  if (!nav) return;
  const id = String(sectionId || '').replace(/^#/, '').trim();
  const link = nav.querySelector(
    'a[data-bs-target="#' + id + '"], a[data-bs-target="' + id + '"], a[data-du-section-target="' + id + '"]'
  );
  if (link) {
    link.classList.toggle('active-section', isExpanded);
  }
  if (isExpanded) {
    const step = link?.getAttribute('data-du-section-step');
    if (step) syncDuWorkflowPill(Number(step));
  }
}

function showDuDashboardSectionCard(sectionId) {
  const id = String(sectionId || '').replace(/^#/, '').trim();
  const section = document.getElementById(id);
  if (!section) return;
  const card = getDuNavSectionForCollapse(id);
  // Always unhide the card — a pending hide callback can re-add the class after show.
  if (card) card.classList.remove('du-section-card-hidden');
  updateDuSectionHeaderState(id, true);
  setDuSectionPillActive(id);
  if (section.classList.contains('show')) return;
  duBsCollapseShow(section);
}

function hideDuDashboardSectionCard(sectionId) {
  const id = String(sectionId || '').replace(/^#/, '').trim();
  const section = document.getElementById(id);
  if (!section || !section.classList.contains('show')) return;
  const card = getDuNavSectionForCollapse(id);
  updateDuSectionHeaderState(id, false);
  duBsCollapseHide(section, card ? function () { card.classList.add('du-section-card-hidden'); } : undefined);
  updateDuSectionSidebarActiveState(id, false);
}

function showExclusiveDuDashboardSection(sectionId) {
  const id = String(sectionId || '').replace(/^#/, '').trim();
  if (duMultiPanelMode) {
    showDuDashboardSectionCard(id);
    return;
  }
  DU_SIDEBAR_SECTION_IDS.forEach((sid) => {
    if (sid !== id) hideDuDashboardSectionCard(sid);
  });
  showDuDashboardSectionCard(id);
}

function toggleDuDashboardSectionCard(sectionId) {
  const id = String(sectionId || '').replace(/^#/, '').trim();
  const section = document.getElementById(id);
  if (!section) return;
  const card = getDuNavSectionForCollapse(id);
  const isExpanded = section.classList.contains('show');
  if (isExpanded) {
    updateDuSectionHeaderState(id, false);
    duBsCollapseHide(section, card ? function () { card.classList.add('du-section-card-hidden'); } : undefined);
    updateDuSectionSidebarActiveState(id, false);
  } else {
    if (card) card.classList.remove('du-section-card-hidden');
    updateDuSectionHeaderState(id, true);
    duBsCollapseShow(section);
    updateDuSectionSidebarActiveState(id, true);
  }
}

function showDuAccordionSection(targetId, { exclusive = true } = {}) {
  const accordionIds = ['collapseFilters', 'collapseDisasters', 'collapseMapYouTube'];
  if (!accordionIds.includes(targetId) || typeof bootstrap === 'undefined') return;
  accordionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const instance = bootstrap.Collapse.getOrCreateInstance(el, { toggle: false });
    if (id === targetId) instance.show();
    else if (exclusive) instance.hide();
  });
  const btn = document.querySelector(`[data-bs-target="#${targetId}"]`);
  if (btn) {
    btn.classList.toggle('collapsed', false);
    btn.setAttribute('aria-expanded', 'true');
  }
}

function revealDuIntelShell({ scope, state, county, statusMsg, keepGeoExpanded = true }) {
  duCountyIntelLoaded = true;
  duMultiPanelMode = true;
  duGeoLoadScope = scope;
  duSelectedGeoState = state || null;
  duSelectedGeoCounty = county || null;

  $('#stateInput').val(state || '');
  $('#countyInput').val(county || '');

  const geoStage = document.getElementById('duGeoStage');
  const intelStage = document.getElementById('duIntelStage');
  const crumb = document.getElementById('duGeoActiveCrumb');
  if (geoStage) {
    geoStage.classList.remove('du-geo-stage--collapsed');
    geoStage.classList.toggle('du-geo-stage--has-data', true);
  }
  if (intelStage) intelStage.classList.remove('du-intel-stage--pending');
  if (crumb) {
    if (scope === 'usa') crumb.textContent = 'United States';
    else if (scope === 'state') {
      const stateLabel = typeof duGeoData !== 'undefined' && duGeoData.stateName
        ? duGeoData.stateName(state)
        : state;
      crumb.textContent = `${stateLabel} (all counties)`;
    } else crumb.textContent = `${county}, ${state}`;
    crumb.hidden = false;
  }
  document.getElementById('duGeoChangeCountyBtn')?.removeAttribute('hidden');

  const statsRow = document.getElementById('statsRow');
  statsRow?.classList.remove('du-stats-row--placeholder');
  statsRow?.classList.remove('du-stats-row--hidden');
  if (statusMsg) setDashboardStatus(statusMsg, 'info');

  showDuDashboardSectionCard('collapseRiskIntel');
  showDuDashboardSectionCard('collapseSpreadsheet');
  showDuDashboardSectionCard('collapseCommandDeck');
  showDuDashboardSectionCard('collapseFilters');
  showDuDashboardSectionCard('collapseDisasters');
  showDuDashboardSectionCard('collapseMapYouTube');
  showDuDashboardSectionCard('collapseEncompassMap');

  // Google Encompass map between Disasters and Loans (#map) — Leaflet place lens stays separate.
  if (typeof initDisastersMap === 'function') initDisastersMap();
  syncSourceChipsFromSelect();
  setTimeout(() => {
    if (typeof window.duGeoPickerInvalidate === 'function') window.duGeoPickerInvalidate();
    refreshEncompassLoansGridLayout();
  }, 350);
}

function revealDuStateIntelPanels(state) {
  const st = String(state || '').toUpperCase();
  const stateLabel = typeof duGeoData !== 'undefined' && duGeoData.stateName
    ? duGeoData.stateName(st)
    : st;

  duGeoLoadScope = 'state';
  duSelectedGeoCounty = null;
  $('#countyInput').val('');
  revealDuIntelShell({
    scope: 'state',
    state: st,
    county: null,
    statusMsg: `Loading statewide hazard intelligence for ${stateLabel}…`,
  });

  loadDisasters().then(() => {
    // Stale USA/state loads must not overwrite a newer county/disaster loan filter.
    if (duGeoLoadScope !== 'state' || duSelectedGeoState !== st) return;
    setDashboardStatus(
      `Loaded statewide data for ${stateLabel}. Click a county to narrow, or keep browsing the map.`,
      'success'
    );
    $('#duLoanScopeMode').val('county');
    syncDuLoanRadiusControls();
    loadLoansForDisaster(
      { state_abbr: st, county_name: '', title: `${stateLabel} (statewide)` },
      null
    );
    const url = new URL(window.location.href);
    url.searchParams.set('state', st);
    url.searchParams.delete('county');
    url.searchParams.delete('scope');
    url.searchParams.set('load', '1');
    window.history.replaceState({}, '', url);
    openDuDashboardSection('collapseDisasters', 2, { scroll: false });
    scrollDuPageToTop();
  });
}

function revealDuUsaIntelPanels() {
  duStateDisasterRows = [];
  revealDuIntelShell({
    scope: 'usa',
    state: '',
    county: '',
    statusMsg: 'Loading nationwide hazard intelligence (90-day window)…',
  });
  $('#stateInput').val('');
  $('#countyInput').val('');
  loadDisasters().then(() => {
    // Auto USA load resolves even when superseded — never wipe place/disaster loans.
    if (duGeoLoadScope !== 'usa') return;
    setEncompassLoansGridRows([]);
    lastAffectedLoans = [];
    lastLoanFilterMeta = null;
    $('#encompassLoansSubtitle').text('Nationwide view — select a disaster for loan context.');
    const url = new URL(window.location.href);
    url.searchParams.delete('state');
    url.searchParams.delete('county');
    url.searchParams.set('scope', 'usa');
    url.searchParams.set('load', '1');
    window.history.replaceState({}, '', url);
    // Auto / deep-link USA load: expand Events but keep viewport on the hero + map.
    openDuDashboardSection('collapseDisasters', 2, { scroll: false });
    scrollDuPageToTop();
    requestAnimationFrame(() => scrollDuPageToTop());
  });
}

window.onDuCountyFiltered = function onDuCountyFiltered(state, county) {
  const st = String(state || '').toUpperCase();
  const co = String(county || '').trim();
  if (!st || !co) return;

  if (duStateDisasterRows.length && duSelectedGeoState === st) {
    revealDuIntelShell({
      scope: 'county',
      state: st,
      county: co,
      statusMsg: `Filtering to ${co}, ${st}…`,
    });
    applyCountyDisasterFilter(co);
    openDuDashboardSection('collapseDisasters', 2);
    return;
  }

  duGeoLoadScope = 'county';
  duSelectedGeoState = st;
  duSelectedGeoCounty = co;
  revealDuIntelShell({
    scope: 'county',
    state: st,
    county: co,
    statusMsg: `Loading hazard intelligence for ${co}, ${st}…`,
  });

  loadDisasters().then(() => {
    if (duGeoLoadScope !== 'county' || duSelectedGeoState !== st || duSelectedGeoCounty !== co) return;
    $('#duLoanScopeMode').val('county');
    syncDuLoanRadiusControls();
    loadLoansForDisaster(
      { state_abbr: st, county_name: co, title: `${co}, ${st}` },
      null
    );
    const url = new URL(window.location.href);
    url.searchParams.set('state', st);
    url.searchParams.set('county', co);
    url.searchParams.delete('scope');
    url.searchParams.set('load', '1');
    window.history.replaceState({}, '', url);
    openDuDashboardSection('collapseDisasters', 2);
  });
};

window.onDuStateConfirmed = function onDuStateConfirmed(state) {
  revealDuStateIntelPanels(String(state || '').toUpperCase());
};

window.onDuUsaConfirmed = function onDuUsaConfirmed() {
  revealDuUsaIntelPanels();
};

window.onDuCountyConfirmed = function onDuCountyConfirmed(state, county) {
  window.onDuCountyFiltered(state, county);
};

function revealDuCountyIntelPanels(state, county) {
  window.onDuCountyFiltered(state, county);
}

function revealDisasterSelectionPanels() {
  showDuDashboardSectionCard('collapseDisasters');
  showDuDashboardSectionCard('collapseMapYouTube');
  showDuDashboardSectionCard('collapseGraphDb');
  // Loans last so Graph DB show cannot leave the loans card hidden / inactive.
  expandDuLoansSection();
  setDuSectionPillActive('collapseLoans');
  syncDuWorkflowPill(4);
  setTimeout(() => {
    refreshDisastersGridLayout();
    refreshEncompassLoansGridLayout();
    document.getElementById('headingLoans')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 200);
}

function syncDuSelectionOverlays() {
  const radiusMiles = DisasterLoanFilters.getSelectedRadiusMiles('duLoanRadiusMiles', 'duLoanRadiusCustom');
  const mode = $('#duLoanScopeMode').val() || 'distance';
  if (mode === 'distance' && selectedDisasterObj) {
    window.duGeoOverlays?.setLiveRingFromSelection?.(selectedDisasterObj, radiusMiles);
  } else {
    window.duGeoOverlays?.setLiveRing?.(null, null, null);
  }
}

function openDuDashboardSection(targetId, stepNum, options) {
  if (!targetId) return;
  const shouldScroll = options?.scroll !== false;
  const accordionIds = ['collapseFilters', 'collapseDisasters', 'collapseMapYouTube'];
  const sectionCardIds = ['collapseCommandDeck', 'collapseRiskIntel', 'collapseSpreadsheet', 'collapseEncompassMap', 'collapseLoans', 'collapseGraphDb'];
  const sectionHeadingIds = {
    collapseCommandDeck: 'headingCommandDeck',
    collapseRiskIntel: 'headingRiskIntel',
    collapseSpreadsheet: 'headingSpreadsheet',
    collapseEncompassMap: 'headingEncompassMap',
    collapseLoans: 'headingLoans',
    collapseGraphDb: 'headingGraphDb',
    collapseFilters: 'headingFilters',
    collapseDisasters: 'headingDisasters',
    collapseMapYouTube: 'headingMapYouTube',
  };

  if (accordionIds.includes(targetId) || sectionCardIds.includes(targetId)) {
    if (duMultiPanelMode) {
      showDuDashboardSectionCard(targetId);
    } else {
      DU_SIDEBAR_SECTION_IDS.forEach((sid) => {
        if (sid !== targetId) hideDuDashboardSectionCard(sid);
      });
      showDuDashboardSectionCard(targetId);
    }
    if (shouldScroll) {
      document.getElementById(sectionHeadingIds[targetId])?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  if (shouldScroll && targetId === 'duBottomDock') {
    const dock = document.getElementById('duBottomDock');
    if (dock) {
      dock.classList.remove('d-none');
      dock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  if (shouldScroll && targetId === 'duGeoStage') {
    document.getElementById('duGeoStage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  setDuSectionPillActive(targetId);
  if (stepNum) syncDuWorkflowPill(Number(stepNum));
}

/** Keep the hero / map lens in view after auto place loads. */
function scrollDuPageToTop() {
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  } catch (_) {
    window.scrollTo(0, 0);
  }
}

function initDuWorkflowPills() {
  document.querySelectorAll('#workflowHint [data-du-section-target], #workflowStripDesktop [data-du-section-target]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openDuDashboardSection(
        btn.getAttribute('data-du-section-target'),
        btn.getAttribute('data-du-section-step')
      );
    });
  });
}

function initDuSectionSidebar() {
  const nav = document.getElementById('duSectionSidebarNav');
  if (!nav) return;

  DU_SIDEBAR_SECTION_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('show');
      try {
        const inst = bootstrap?.Collapse?.getInstance(el);
        if (inst) inst.hide();
      } catch (_) {}
    }
    const card = getDuNavSectionForCollapse(id);
    if (card) card.classList.add('du-section-card-hidden');
  });
  nav.querySelectorAll('.active-section').forEach((a) => a.classList.remove('active-section'));

  nav.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-bs-target], a[data-du-section-target]');
    if (!link) return;
    e.preventDefault();
    if (link.getAttribute('data-du-scroll-target') === 'duEncompassLoansMapCard') {
      openDuEncompassLoansMapSection(link.getAttribute('data-du-section-step') || 3);
      return;
    }
    const sectionTarget = link.getAttribute('data-du-section-target');
    if (sectionTarget === 'duBottomDock' || sectionTarget === 'duGeoStage') {
      openDuDashboardSection(sectionTarget, link.getAttribute('data-du-section-step'));
      return;
    }
    const target = link.getAttribute('data-bs-target');
    if (!target) return;
    showExclusiveDuDashboardSection(target.replace(/^#/, ''));
    const heading = document.getElementById(link.getAttribute('data-heading'));
    if (heading) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          heading.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });
    }
  });

  DU_SIDEBAR_SECTION_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('shown.bs.collapse', () => updateDuSectionSidebarActiveState(id, true));
    el.addEventListener('hidden.bs.collapse', () => updateDuSectionSidebarActiveState(id, false));
  });

  showDuDashboardSectionCard('collapseRiskIntel');
  showDuDashboardSectionCard('collapseSpreadsheet');
  const defaultOpenId = 'collapseDisasters';
  showDuDashboardSectionCard(defaultOpenId);
  updateDuSectionSidebarActiveState(defaultOpenId, true);
  syncDuWorkflowPill(duCountyIntelLoaded ? 2 : 1);
}

function setDuLoanPanel(panel) {
  const loansPanel = document.getElementById('duLoanPanelLoans');
  const camerasPanel = document.getElementById('duLoanPanelCameras');
  const camerasCard = document.getElementById('duNearbyCamerasCard');
  const camerasIdle = document.getElementById('duNearbyCamerasIdle');
  const isLoans = panel !== 'cameras';
  if (loansPanel) loansPanel.hidden = !isLoans;
  if (camerasPanel) camerasPanel.hidden = isLoans;
  if (camerasCard) {
    const showCard = !isLoans && camerasCard.style.display !== 'none';
    camerasCard.hidden = !showCard;
  }
  if (camerasIdle) {
    camerasIdle.hidden = isLoans || (camerasCard && camerasCard.style.display !== 'none');
  }
  document.querySelectorAll('#duLoanPanelPills [data-du-loan-panel]').forEach((btn) => {
    const active = btn.getAttribute('data-du-loan-panel') === (isLoans ? 'loans' : 'cameras');
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  if (!isLoans && camerasPanel) {
    camerasPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else if (isLoans) {
    setTimeout(refreshEncompassLoansGridLayout, 50);
  }
}

function syncDuLoanFilterPillsFromSelects() {
  const scope = $('#duLoanScopeMode').val() || 'distance';
  const radius = $('#duLoanRadiusMiles').val() || String(DisasterLoanFilters.DEFAULT_RADIUS_MILES);
  document.querySelectorAll('[data-du-loan-scope]').forEach((btn) => {
    btn.classList.toggle('du-filter-pill-active', btn.getAttribute('data-du-loan-scope') === scope);
  });
  document.querySelectorAll('[data-du-loan-radius]').forEach((btn) => {
    btn.classList.toggle('du-filter-pill-active', btn.getAttribute('data-du-loan-radius') === radius);
  });
  const radiusGroup = document.getElementById('duLoanRadiusPills');
  if (radiusGroup) {
    radiusGroup.classList.toggle('du-loan-filter-pills--disabled', scope !== 'distance');
  }
  const customBar = document.getElementById('duLoanRadiusCustomBar');
  if (customBar) {
    customBar.hidden = scope !== 'distance' || radius !== 'custom';
  }
}

function initDuLoanPillsMenu() {
  setDuLoanPanel('loans');
  syncDuLoanFilterPillsFromSelects();

  document.querySelectorAll('#duLoanPanelPills [data-du-loan-panel]').forEach((btn) => {
    btn.addEventListener('click', () => setDuLoanPanel(btn.getAttribute('data-du-loan-panel')));
  });

  document.querySelectorAll('[data-du-loan-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const scope = btn.getAttribute('data-du-loan-scope');
      $('#duLoanScopeMode').val(scope).trigger('change');
      syncDuLoanFilterPillsFromSelects();
    });
  });

  document.querySelectorAll('[data-du-loan-radius]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if ($('#duLoanScopeMode').val() !== 'distance') return;
      const radius = btn.getAttribute('data-du-loan-radius');
      $('#duLoanRadiusMiles').val(radius).trigger('change');
      syncDuLoanFilterPillsFromSelects();
    });
  });
}

function showMockedLoansWorkspace() {
  $('#duMockedLoansIdle').hide();
  $('#encompassLoansCard').show();
  $('#duNearbyWeatherAlertsCard').show();
  $('#duNearbyWeatherAlertsIdle').hide();
  const camerasCard = document.getElementById('duNearbyCamerasCard');
  const onCamerasTab = document.getElementById('duLoanPanelCamerasTab')?.classList.contains('active');
  if (camerasCard) {
    camerasCard.style.display = '';
    camerasCard.hidden = !onCamerasTab;
  }
  $('#duNearbyCamerasIdle').toggle(!onCamerasTab);
}

function refreshEncompassLoansGridLayout() {
  if (encompassLoansGridApi) {
    if (typeof encompassLoansGridApi.sizeColumnsToFit === 'function') {
      encompassLoansGridApi.sizeColumnsToFit();
    }
    if (typeof encompassLoansGridApi.resetRowHeights === 'function') {
      encompassLoansGridApi.resetRowHeights();
    }
  }
  // Google #map between disasters and loans — resize after panel expand / tab show.
  if (map && typeof google !== 'undefined' && google.maps?.event) {
    google.maps.event.trigger(map, 'resize');
  }
}

function expandDuEncompassMapSection() {
  showDuDashboardSectionCard('collapseEncompassMap');
  if (typeof initDisastersMap === 'function' && !map) initDisastersMap();
  setTimeout(refreshEncompassLoansGridLayout, 150);
}

function expandDuLoansSection() {
  showMockedLoansWorkspace();
  setDuLoanPanel('loans');
  showDuDashboardSectionCard('collapseLoans');
  expandDuEncompassMapSection();
  setTimeout(refreshEncompassLoansGridLayout, 150);
}

/** Open Encompass map section (between Disasters and Loans) and scroll to #map. */
function openDuEncompassLoansMapSection(stepNum) {
  expandDuEncompassMapSection();
  setDuSectionPillActive('collapseEncompassMap');
  if (stepNum) syncDuWorkflowPill(Number(stepNum));
  const scrollEl = document.getElementById('duEncompassLoansMapCard') || document.getElementById('map');
  setTimeout(() => {
    refreshEncompassLoansGridLayout();
    scrollEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 200);
}

function syncDuLoanRadiusControls() {
  const isDistance = $('#duLoanScopeMode').val() === 'distance';
  $('#duLoanRadiusMiles').prop('disabled', !isDistance);
  $('#duLoanRadiusCustom').prop('disabled', !isDistance);
  syncDuLoanFilterPillsFromSelects();
}

function applyDuLoanFilterIfReady() {
  if (selectedDisasterObj || selectedDisasterRow) {
    loadLoansForDisaster(selectedDisasterObj, selectedDisasterRow);
    refreshNearbyCameras();
    refreshNearbyWeatherAlerts();
    syncDuSelectionOverlays();
    return;
  }
  if (cameraLoadContext === 'loan' && selectedLoan) {
    loadNearbyCamerasForLoan(selectedLoan);
    return;
  }
  setDashboardStatus('Select a disaster in the grid first, then adjust loan radius/county.', 'info');
}

function initializeDuLoanFilterControls() {
  const stored = DisasterLoanFilters.getStoredRadiusMiles();
  const presetValues = ['10', '25', '50', '100'];
  if (presetValues.includes(String(stored))) {
    $('#duLoanRadiusMiles').val(String(stored));
  } else {
    $('#duLoanRadiusMiles').val('custom');
    $('#duLoanRadiusCustom').val(stored);
  }
  syncDuLoanRadiusControls();

  $('#duLoanRadiusMiles').on('change', function () {
    syncDuLoanRadiusControls();
    applyDuLoanFilterIfReady();
  });
  $('#duLoanRadiusCustom').on('change', function () {
    applyDuLoanFilterIfReady();
  });
  $('#duLoanScopeMode').on('change', function () {
    syncDuLoanRadiusControls();
    applyDuLoanFilterIfReady();
  });
}

function selectDisaster(disasterData, disasterObj) {
  selectedDisaster = disasterObj || disasterData;
  selectedDisasterObj = disasterObj || null;
  selectedDisasterRow = Array.isArray(disasterData) ? disasterData : null;
  const row = Array.isArray(disasterData) ? disasterData : null;
  const title = disasterObj?.title || row?.[6] || '';
  const state = disasterObj?.state_abbr || row?.[3] || '';
  const county = disasterObj?.county_name || row?.[2] || '';
  const riskScore = disasterObj?.risk_score || 0;
  const eventType = disasterObj?.event_type || row?.[1] || '';

  console.log('Selecting disaster:', title, state, county, 'Event intensity:', riskScore);

  if (riskScore > 0) {
    console.log(`⚠️  Event intensity: ${riskScore.toFixed(1)}`);
  }

  if (state) $('#stateInput').val(state);
  if (county) $('#countyInput').val(county);

  const defaultMode = DisasterLoanFilters.defaultScopeMode(disasterObj, selectedDisasterRow);
  $('#duLoanScopeMode').val(defaultMode);
  syncDuLoanRadiusControls();

  // Highlight immediately so the row doesn't feel "dead"; defer heavier panel work.
  highlightSelectedDisasterInGrid(disasterObj);
  if (typeof focusMapOnDisaster === 'function') focusMapOnDisaster(disasterObj);

  // Loans first (and before Graph DB panel work) so selection always refreshes sample loans.
  loadLoansForDisaster(disasterObj, selectedDisasterRow);
  loadNearbyCamerasForDisaster(disasterObj, selectedDisasterRow);
  loadNearbyWeatherAlertsForDisaster(disasterObj, selectedDisasterRow);
  applyNwsGridFilterFromSelection(disasterObj, selectedDisasterRow);
  searchYouTubeForDisaster(title, state, county, eventType, disasterObj);
  revealDisasterSelectionPanels();
  syncDuSelectionOverlays();
  window.duGeoOverlays?.setFloodHalo?.(null);
  // D3 force graph is expensive — never block the grid click turn.
  window.setTimeout(() => {
    if (selectedDisasterObj !== disasterObj) return;
    if (window.DuGraphPanel?.loadForDisaster) {
      window.DuGraphPanel.loadForDisaster(disasterObj, { depth: 2 });
    }
  }, 0);
  refreshAIOnSelection();
}

async function loadLoansForDisaster(disasterObj, disasterData) {
  const gen = ++duLoadLoansGeneration;
  expandDuLoansSection();
  $('#encompassLoansSubtitle').text('Loading loans via live /near…');

  const normalizedDisaster = DisasterLoanFilters.normalizeDisasterForFilters(disasterObj, disasterData);
  let mode = $('#duLoanScopeMode').val() || DisasterLoanFilters.defaultScopeMode(normalizedDisaster, disasterData);
  const radiusMiles = DisasterLoanFilters.getSelectedRadiusMiles('duLoanRadiusMiles', 'duLoanRadiusCustom');

  if (mode === 'distance' && !DisasterLoanFilters.disasterHasCoords(normalizedDisaster, disasterData)) {
    mode = 'county';
    $('#duLoanScopeMode').val('county');
    syncDuLoanRadiusControls();
    setDashboardStatus('No disaster coordinates — showing county/state matches instead.', 'info');
  }

  const built = DisasterLoanFilters.buildLoanQueryParams(normalizedDisaster, disasterData, {
    mode,
    radiusMiles
  });

  if (!built.state) {
    if (gen !== duLoadLoansGeneration) return;
    setEncompassLoansGridRows([]);
    lastAffectedLoans = [];
    lastLoanFilterMeta = null;
    $('#encompassLoansSubtitle').text('Selected disaster has no state — cannot match sample loans.');
    setDashboardStatus('Selected disaster has no state — cannot load loans.', 'warning');
    return;
  }

  try {
    const loanUrl = `/api/loan-pipeline/loans?${built.params.toString()}`;
    console.log('📍 Loading loans:', loanUrl, { mode: built.mode, radiusMiles });
    const response = await fetch(loanUrl);
    const data = await response.json();
    if (gen !== duLoadLoansGeneration) return;

    if (data.success) {
      const loans = data.data.loans || [];
      populateEncompassLoansTable(loans);
      try {
        if (typeof updateMapWithLoans === 'function') updateMapWithLoans(loans);
        // Card may have been display:none when Google Maps first booted.
        if (map && typeof google !== 'undefined' && google.maps?.event) {
          google.maps.event.trigger(map, 'resize');
          if (selectedDisasterObj && typeof focusMapOnDisaster === 'function') {
            focusMapOnDisaster(selectedDisasterObj);
          }
        }
      } catch (mapErr) {
        // Map marker failures must not wipe the loans grid (was clearing via outer catch).
        console.warn('Loan map markers skipped:', mapErr);
      }
      const meta = {
        mode: built.mode,
        state: built.state,
        county: built.county,
        title: built.title,
        radiusMiles: mode === 'distance' ? radiusMiles : null
      };
      let loanSub = DisasterLoanFilters.formatLoanFilterSubtitle(meta, loans.length);
      if (!loans.length) {
        loanSub += ' — No demo loans in this live /near radius/county; widen radius or verify county.';
      } else {
        loanSub += ' · ops triage rank (not a probability)';
      }
      $('#encompassLoansSubtitle').text(loanSub);
      lastAffectedLoans = loans;
      lastLoanFilterMeta = meta;
    } else {
      setEncompassLoansGridRows([]);
      lastAffectedLoans = [];
      lastLoanFilterMeta = null;
      $('#encompassLoansSubtitle').text('Failed to load sample loans — try again.');
    }
    updateSelectionContextStrip();
    refreshAIContext();
  } catch (error) {
    if (gen !== duLoadLoansGeneration) return;
    console.error('Error loading Encompass loans:', error);
    setEncompassLoansGridRows([]);
    lastAffectedLoans = [];
    lastLoanFilterMeta = null;
    $('#encompassLoansSubtitle').text('Failed to load sample loans — try again.');
  }
}

function populateEncompassLoansTable(loans) {
  expandDuLoansSection();
  if (!loans || loans.length === 0) {
    setEncompassLoansGridRows([]);
    return;
  }
  const rows = loans.map((loan) => buildEncompassLoanGridRow(loan));
  rows.sort((a, b) => (a.distanceKm || 999999) - (b.distanceKm || 999999));
  setEncompassLoansGridRows(rows);
}

function getRiskLevel(score) {
  if (!score) return 'Not Analyzed';
  if (score >= 10) return 'Critical';
  if (score >= 7) return 'High';
  if (score >= 4) return 'Moderate';
  return 'Low';
}

function getRiskClass(score) {
  if (!score) return 'bg-secondary';
  if (score >= 7) return 'bg-danger';
  if (score >= 4) return 'bg-warning';
  return 'bg-success';
}

async function buildAIContext() {
  return {
    page: 'disasters-unified',
    expertProfile: 'processor',
    filters: getCurrentFilters(),
    selectedDisaster: selectedDisasterObj,
    selectedLoan: selectedLoan || null,
    loanFilterMeta: lastLoanFilterMeta,
    nearbyLoans: {
      count: lastAffectedLoans.length,
      sample: lastAffectedLoans.slice(0, 15)
    },
    nearbyCameras: {
      count: lastNearbyCameras.length,
      sample: lastNearbyCameras.slice(0, 5)
    },
    nearbyWeatherAlerts: {
      count: lastNearbyWeatherAlerts.length,
      sample: lastNearbyWeatherAlerts.slice(0, 10)
    },
    nwsGridFilterActive: disastersGridExternalFilterPresent(),
    stats: await getDisasterStats()
  };
}

async function refreshAIContext() {
  if (!aiChatWidget) return;
  const ctx = await buildAIContext();
  aiChatWidget.updateContext(ctx);
}

function openProcessorExpert() {
  if (window.aiChatWidget && typeof window.aiChatWidget.toggle === 'function') {
    window.aiChatWidget.toggle();
  }
}

async function buildPortfolioAIContext() {
  const base = await buildAIContext();
  return { ...base, expertProfile: 'portfolio' };
}

function openPortfolioAnalyst() {
  expandAiInsightsPanel();
  if (window.portfolioAiChatWidget && typeof window.portfolioAiChatWidget.toggle === 'function') {
    window.portfolioAiChatWidget.toggle();
  }
}

function setAiInsightsPanelStatus(text) {
  const status = document.getElementById('duAiInsightsStatus');
  if (status) status.textContent = text || '';
}

function expandAiInsightsPanel() {
  const el = document.getElementById('collapseAiInsights');
  if (!el || typeof bootstrap === 'undefined' || !bootstrap.Collapse) return;
  bootstrap.Collapse.getOrCreateInstance(el, { toggle: false }).show();
}

function showInsightsIdlePlaceholder() {
  const container = document.getElementById('aiInsightsContainer');
  if (!container) return;
  setAiInsightsPanelStatus('Pick a disaster for a quick portfolio read');
  container.innerHTML = `
    <div id="aiInsightsIdle" class="small text-muted mb-0">
      <i class="bi bi-pie-chart" aria-hidden="true"></i> Select a disaster in the grid — we’ll sketch portfolio exposure and next steps.
    </div>`;
}

function runPortfolioInsightsForSelection() {
  if (!aiInsightsCard || !selectedDisasterObj) {
    showInsightsIdlePlaceholder();
    return;
  }
  const title = selectedDisasterObj.title || selectedDisasterObj.declarationTitle || 'Selected disaster';
  setAiInsightsPanelStatus(title);
  expandAiInsightsPanel();
  aiInsightsCard.generateInsights(getCurrentFilters(), 'disaster', selectedDisasterObj, {
    expertProfile: 'portfolio',
    nearbyLoans: {
      count: lastAffectedLoans.length,
      sample: lastAffectedLoans.slice(0, 15),
    },
    loanFilterMeta: lastLoanFilterMeta,
  });
}

function openEncompassMapFromUnified() {
  if (!selectedDisasterObj) {
    setDashboardStatus('Select a disaster in the grid first, then open fullscreen map.', 'info');
    return false;
  }
  if (!window.DuEncompassMapHandoff?.openEncompassMap) {
    setDashboardStatus('Fullscreen map handoff helper missing.', 'warning');
    return false;
  }
  const ok = window.DuEncompassMapHandoff.openEncompassMap(
    selectedDisasterObj,
    selectedDisasterRow,
    window.DuEncompassMapHandoff.collectUnifiedOpenOptions?.() || {}
  );
  if (!ok) {
    setDashboardStatus('Need place or coordinates on the selected disaster to open fullscreen map.', 'warning');
  }
  return ok;
}

function updateEncompassMapCtaVisibility() {
  const ready = !!selectedDisasterObj;
  const loansBtn = document.getElementById('duOpenEncompassMapLoansBtn');
  if (loansBtn) {
    loansBtn.hidden = !ready;
    loansBtn.disabled = !ready;
  }
  const videosLink = document.getElementById('duVideosEncompassMapLink');
  if (!videosLink) return;
  if (ready && window.DuEncompassMapHandoff) {
    const payload = window.DuEncompassMapHandoff.buildHandoffFromSelection(
      selectedDisasterObj,
      selectedDisasterRow,
      window.DuEncompassMapHandoff.collectUnifiedOpenOptions()
    );
    videosLink.href = window.DuEncompassMapHandoff.buildMapPageUrl(payload);
  } else {
    videosLink.href = 'disasters-encompass-map.html';
  }
}

function bindEncompassMapCtaLinks() {
  const videosLink = document.getElementById('duVideosEncompassMapLink');
  if (videosLink && videosLink.dataset.demBound !== '1') {
    videosLink.dataset.demBound = '1';
    videosLink.addEventListener('click', (ev) => {
      if (!selectedDisasterObj) return;
      ev.preventDefault();
      openEncompassMapFromUnified();
    });
  }
  document.querySelectorAll('[data-du-scroll-target="duEncompassLoansMapCard"]').forEach((link) => {
    if (link.dataset.duMapScrollBound === '1') return;
    link.dataset.duMapScrollBound = '1';
    link.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      openDuEncompassLoansMapSection(link.getAttribute('data-du-section-step') || 3);
    });
  });
}

function mapPolicyDisasterTypeFromUnified(eventType, source) {
  const t = String(eventType || '').toLowerCase();
  const src = String(source || '').toLowerCase();
  if (/hurricane|tropical|typhoon|cyclone/.test(t)) return 'Hurricane';
  if (/flood|flash flood|coastal flood/.test(t)) return 'Flood';
  if (/fire|wildfire/.test(t) || src === 'firms') return 'Wildfire';
  if (/earthquake|quake/.test(t) || src === 'usgs') return 'Earthquake';
  if (/tornado/.test(t)) return 'Tornado';
  if (/freeze|winter|ice|snow|blizzard/.test(t)) return 'Winter Storm';
  if (/wind|high wind/.test(t)) return 'High Wind';
  if (t) return t.replace(/\b\w/g, (c) => c.toUpperCase());
  return 'Natural Disaster';
}

function extractFemaNumberFromDisaster(d) {
  if (!d) return '';
  const raw = d.raw && typeof d.raw === 'object' ? d.raw : {};
  const candidates = [
    raw.disasterNumber,
    raw.femaDeclarationNumber,
    d.disasterNumber,
    d.source_id,
    d.sourceId,
  ];
  for (const c of candidates) {
    const s = String(c || '').trim();
    if (/^(DR|EM|FM)-\d+/i.test(s) || /^\d{3,5}$/.test(s)) return s;
  }
  return '';
}

/** Lightweight handoff: selected grid row → Policy Desk form query params. */
function buildPolicyDeskUrlFromDisaster(disasterObj) {
  const d = disasterObj || selectedDisasterObj;
  if (!d) return '/finance/disaster-policy/';
  const source = String(d.source || '').toLowerCase();
  const title = d.title || d.declarationTitle || 'Selected disaster';
  const params = new URLSearchParams({
    from: 'unified',
    kind: source === 'fema' ? 'declared' : 'pending',
    eventName: title,
    disasterType: mapPolicyDisasterTypeFromUnified(d.event_type || d.eventType, source),
    autoAddCounty: '1',
  });
  const state = String(d.state_abbr || d.state || '').toUpperCase();
  const county = String(d.county_name || d.county || '').trim();
  const fips = String(d.county_fips || d.countyFips || '').trim();
  if (state) params.set('state', state);
  if (county) params.set('county', county.replace(/\s+County$/i, ''));
  if (fips) params.set('countyFips', fips.padStart(5, '0'));
  const begin = d.start_time || d.incidentBeginDate || d.declarationDate || d.startedAt;
  if (begin) {
    const iso = new Date(begin);
    if (!Number.isNaN(iso.getTime())) {
      params.set('incidentBegin', iso.toISOString().slice(0, 10));
    }
  }
  const femaNumber = extractFemaNumberFromDisaster(d);
  if (femaNumber) {
    params.set('femaNumber', femaNumber);
    const beginIso = params.get('incidentBegin') || '';
    if (/^EM/i.test(femaNumber) && beginIso) params.set('femaEmDate', beginIso);
    if (/^DR/i.test(femaNumber) && beginIso) params.set('femaDrDate', beginIso);
    if (source === 'fema') params.set('autoAddAllCounties', '1');
  }
  return `/finance/disaster-policy/?${params.toString()}`;
}

function openPolicyDeskFromSelection() {
  if (!selectedDisasterObj) {
    console.warn('Select a disaster in the grid first');
    return;
  }
  window.open(buildPolicyDeskUrlFromDisaster(selectedDisasterObj), '_blank', 'noopener');
}

function updateSelectionContextStrip() {
  const el = document.getElementById('selectionContextStrip');
  if (!el || !selectedDisasterObj) {
    if (el) el.hidden = true;
    updateKmlExportButtons();
    updateEncompassMapCtaVisibility();
    return;
  }
  const title = selectedDisasterObj.title || selectedDisasterObj.declarationTitle || 'Selected disaster';
  const state = selectedDisasterObj.state_abbr || '';
  const county = selectedDisasterObj.county_name || '';
  const location = [county, state].filter(Boolean).join(', ');
  const loanLine = lastLoanFilterMeta
    ? DisasterLoanFilters.formatLoanFilterSubtitle(lastLoanFilterMeta, lastAffectedLoans.length)
    : `${lastAffectedLoans.length} sample loan(s)`;
  const camLine = lastNearbyCameras.length
    ? `${lastNearbyCameras.length} fire camera(s)`
    : 'No cameras in range';
  const nwsLine = lastNearbyWeatherAlerts.length
    ? `${lastNearbyWeatherAlerts.length} weather alert(s)`
    : 'No NWS alerts in range';

  el.hidden = false;
  el.className = 'du-selection-strip alert alert-primary py-2 small mb-3';
  el.innerHTML = '';

  const summary = document.createElement('div');
  summary.className = 'du-selection-strip-summary';
  summary.innerHTML = `<strong class="du-selection-strip-title">${duEscapeHtml(title)}</strong>
    <span class="badge text-bg-light border du-live-near-chip me-1" title="Live events inside the selected radius">Live radius</span>
    <span class="du-selection-strip-meta text-muted">${duEscapeHtml(location)} · ${duEscapeHtml(loanLine)} · ${duEscapeHtml(camLine)} · ${duEscapeHtml(nwsLine)}</span>`;

  const actions = document.createElement('div');
  actions.className = 'du-selection-strip-actions';
  actions.setAttribute('role', 'group');
  actions.setAttribute('aria-label', 'Selection actions');

  // Credit Admin primary + map stay visible; AI / KML / processor live in More to reduce crowding.
  const primaryActions = [
    {
      label: 'Policy Desk',
      shortLabel: 'Policy Desk',
      icon: 'bi-clipboard2-check',
      className: 'btn-success du-selection-strip-btn-policy',
      keepLabel: true,
      onclick: 'openPolicyDeskFromSelection()',
      title: 'Open Policy Desk with this disaster prefilled',
    },
    {
      label: 'Proximity map',
      shortLabel: 'Map',
      icon: 'bi-geo-alt',
      className: 'btn-outline-primary',
      onclick: 'openDuEncompassLoansMapSection()',
      title: 'Show proximity map',
    },
  ];
  primaryActions.forEach((act) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn-sm ${act.className} du-selection-strip-btn`;
    btn.title = act.title || act.label;
    btn.setAttribute('aria-label', act.title || act.label);
    const labelClass = act.keepLabel
      ? 'du-selection-strip-btn-label du-selection-strip-btn-label-keep'
      : 'du-selection-strip-btn-label';
    const mobileLabel = act.shortLabel && act.shortLabel !== act.label
      ? `<span class="du-selection-strip-btn-label-sm">${act.shortLabel}</span>`
      : '';
    btn.innerHTML = `<i class="bi ${act.icon}" aria-hidden="true"></i><span class="${labelClass}">${act.label}</span>${mobileLabel}`;
    btn.addEventListener('click', () => {
      if (act.onclick === 'openPolicyDeskFromSelection()') openPolicyDeskFromSelection();
      else openDuEncompassLoansMapSection(3);
    });
    actions.appendChild(btn);
  });

  const overflow = document.createElement('div');
  overflow.className = 'dropdown du-selection-strip-overflow';
  overflow.innerHTML = `<button type="button" class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" aria-label="More selection actions">
    <i class="bi bi-three-dots" aria-hidden="true"></i><span class="du-selection-strip-btn-label">More</span>
  </button>
  <ul class="dropdown-menu dropdown-menu-end">
    <li><button type="button" class="dropdown-item" id="duStripHeygenBtn"><i class="bi bi-camera-reels me-1"></i>AI video briefing</button></li>
    <li><button type="button" class="dropdown-item" id="duStripKmlBtn"><i class="bi bi-globe-americas me-1"></i>Google Earth KML</button></li>
    <li><button type="button" class="dropdown-item" id="duStripPortfolioBtn"><i class="bi bi-pie-chart me-1"></i>Portfolio analyst</button></li>
    <li><button type="button" class="dropdown-item" id="duStripProcessorBtn"><i class="bi bi-robot me-1"></i>Processor expert</button></li>
    <li><hr class="dropdown-divider"></li>
    <li><button type="button" class="dropdown-item" id="duStripFullscreenMapBtn"><i class="bi bi-fullscreen me-1"></i>Open fullscreen map</button></li>
    <li><a class="dropdown-item" id="duStripPolicyDeskLink" href="/finance/disaster-policy/" title="Credit Admin Declared / Pending policy desk (Sign-in required)"><i class="bi bi-clipboard2-check me-1"></i>Policy Desk (prefill link) <i class="bi bi-lock-fill ms-1 opacity-75" style="font-size:0.75em" aria-hidden="true"></i></a></li>
    <li><a class="dropdown-item" href="disasters-hurricanes.html"><i class="bi bi-hurricane me-1"></i>Hurricane Tracker</a></li>
    <li><a class="dropdown-item" href="disasters-webcams.html"><i class="bi bi-camera-video me-1"></i>Hazard webcams</a></li>
    <li><a class="dropdown-item" href="pipeline-risk-dashboard.html" title="Loan pipeline FEMA ops triage (Sign-in required)"><i class="bi bi-graph-up me-1"></i>FEMA pipeline ops triage <i class="bi bi-lock-fill ms-1 opacity-75" style="font-size:0.75em" aria-hidden="true"></i></a></li>
    <li><a class="dropdown-item" href="/disaster-impact-graph.html" title="Persisted graph NEAR — as-of reseed (seeded_at), not live distance"><i class="bi bi-diagram-3 me-1"></i>Impact Graph <span class="text-muted small">(as-of reseed)</span></a></li>
  </ul>`;
  actions.appendChild(overflow);
  overflow.querySelector('#duStripHeygenBtn')?.addEventListener('click', () => openDisasterHeygenBriefing());
  overflow.querySelector('#duStripKmlBtn')?.addEventListener('click', () => exportCinematicDisasterKml());
  overflow.querySelector('#duStripPortfolioBtn')?.addEventListener('click', () => openPortfolioAnalyst());
  overflow.querySelector('#duStripProcessorBtn')?.addEventListener('click', () => openProcessorExpert());
  overflow.querySelector('#duStripFullscreenMapBtn')?.addEventListener('click', () => openEncompassMapFromUnified());
  const policyLink = overflow.querySelector('#duStripPolicyDeskLink');
  if (policyLink) {
    policyLink.setAttribute('href', buildPolicyDeskUrlFromDisaster(selectedDisasterObj));
    policyLink.setAttribute('target', '_blank');
    policyLink.setAttribute('rel', 'noopener');
  }

  el.appendChild(summary);
  el.appendChild(actions);
  updateKmlExportButtons();
  updateEncompassMapCtaVisibility();
}

function updateKmlExportButtons() {
  const ready = !!selectedDisasterObj
    && window.DisasterKmlExport?.canExportCinematicKml?.({ disaster: selectedDisasterObj });
  const title = ready
    ? `Export Google Earth KML (${lastAffectedLoans.length} sample loans, ${lastNearbyCameras.length} webcams)`
    : 'Select a disaster in the grid first';
  ['duExportCinematicKmlToolbarBtn', 'duExportCinematicKmlLoansBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.disabled = !ready;
    btn.title = title;
  });
}

function exportCinematicDisasterKml() {
  if (!window.DisasterKmlExport?.exportCinematicKmlFromPageState) {
    setDashboardStatus('KML export is still loading — try again in a moment.', 'warning');
    return;
  }
  const result = window.DisasterKmlExport.exportCinematicKmlFromPageState({
    selectedDisaster: selectedDisasterObj,
    lastAffectedLoans,
    lastNearbyCameras,
    lastLoanFilterMeta,
  });
  setDashboardStatus(
    result.message || (result.success ? 'KML downloaded.' : 'Could not export KML.'),
    result.success ? 'success' : 'warning'
  );
}

function openDisasterHeygenBriefing() {
  if (!selectedDisasterObj) {
    setDashboardStatus('Select a disaster in the grid first.', 'warning');
    return;
  }
  heygenStudio?.openBriefingMode?.();
}

function refreshAIOnSelection() {
  updateSelectionContextStrip();
  refreshAIContext();
  heygenStudio?.refreshScriptPreview?.();
  runPortfolioInsightsForSelection();
}

async function initializeAIComponents() {
  const userId = (typeof window.getLoggedInUser === 'function' && window.getLoggedInUser())
    ? (window.getLoggedInUser().id || 'anonymous')
    : 'anonymous';

  const processorWelcome = `<i class="bi bi-robot"></i>
    <p><strong>Disaster processor expert</strong> — ask about verification, insurance, milestones, and triage for the selected event.</p>
    <small class="text-muted">Try: "What should I verify on loans within 25 miles?" · "Which milestones to hold until flood insurance is confirmed?" · "Summarize operational risk for this county."</small>`;

  const portfolioWelcome = `<i class="bi bi-pie-chart"></i>
    <p><strong>Portfolio analyst</strong> — how this disaster sits against the book: concentration, nearby loans, and what to do next.</p>
    <small class="text-muted">Try: "Where are we concentrated?" · "What’s the ops triage look like nearby?" · "Should Credit Admin open a Pending hold?"</small>`;

  if (window.AIChatWidget) {
    aiChatWidget = new window.AIChatWidget({
      apiEndpoint: '/api/loan-pipeline/ai/chat-disaster-expert',
      userId,
      sessionId: 'unified-disaster-processor',
      title: 'Disaster Processor Expert',
      buttonTitle: 'Disaster processor expert (voice: use chat mic)',
      welcomeHtml: processorWelcome,
      inputPlaceholder: 'Ask about processor actions for this disaster…',
      getContext: buildAIContext,
      showMusicMute: true,
      onOpen: async (ctx) => {
        if (window.DisasterMoodMusic?.isMuted?.()) return;
        await window.DisasterMoodMusic?.playForDisaster?.(
          ctx?.selectedDisaster || selectedDisasterObj
        );
      },
      onClose: () => window.DisasterMoodMusic?.stop?.(),
      onMessageSent: (message) => console.log('Disaster expert message:', message),
      onMessageReceived: (response) => console.log('Disaster expert response:', response)
    });
    window.aiChatWidget = aiChatWidget;

    portfolioAiChatWidget = new window.AIChatWidget({
      apiEndpoint: '/api/loan-pipeline/ai/chat-disaster-expert',
      userId,
      sessionId: 'unified-disaster-portfolio',
      title: 'Portfolio Analyst',
      buttonTitle: 'Disaster portfolio analyst',
      welcomeHtml: portfolioWelcome,
      inputPlaceholder: 'Ask about portfolio exposure for this disaster…',
      getContext: buildPortfolioAIContext,
      showMusicMute: false,
      onMessageSent: (message) => console.log('Portfolio analyst message:', message),
      onMessageReceived: (response) => console.log('Portfolio analyst response:', response),
    });
    window.portfolioAiChatWidget = portfolioAiChatWidget;
  }

  if (window.AIInsightsCard) {
    aiInsightsCard = new window.AIInsightsCard({
      apiEndpoint: '/api/loan-pipeline/ai/insights',
      userId,
      containerId: 'aiInsightsContainer',
      autoGenerate: false,
      onInsightsGenerated: (insights) => console.log('Portfolio insights:', insights),
      onOpenPortfolioAnalyst: openPortfolioAnalyst,
    });
    window.aiInsightsCard = aiInsightsCard;
  }

  if (window.DisasterAiScanCard) {
    window.DisasterAiScanCard.mount(document.getElementById('disasterAiScanCardMount'), {
      title: 'Disaster processor expert',
      kicker: 'Scan · ask · triage',
      hint: 'Click to flip · scan QR on your phone',
      scanUrl: `${window.location.origin}/finance/disasters-unified.html`,
      openAi: true,
      imageUrl: '/family/assets/DavidELane.png',
      onOpenAi: openProcessorExpert,
    });
  }

  if (window.DisasterWebGpuAgent) {
    window.disasterWebGpuAgent = window.DisasterWebGpuAgent.mount({
      panelRoot: document.getElementById('disasterWebGpuAgentMount'),
      userId,
      getSelectedDisaster: () => selectedDisasterObj,
      getFilters: () => getCurrentFilters(),
      getNearbyLoans: () => lastAffectedLoans,
      getNearbyCameras: () => lastNearbyCameras,
      getProcessorContext: buildAIContext,
      getPortfolioContext: buildPortfolioAIContext,
    });
  }

  if (new URLSearchParams(window.location.search).get('openAi') === '1') {
    openDuDashboardSection('collapseLoans', 3);
    setTimeout(() => openProcessorExpert(), 600);
  }
}

function getCurrentFilters() {
  return {
    state: $('#stateInput').val(),
    county: $('#countyInput').val(),
    sources: $('#sourceInput').val() || [],
    events: $('#eventInput').val() || [],
    majorNow: !!majorNowFilterActive,
    majorNowHours: majorNowFilterHours || 72
  };
}

function initializeVoiceRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.warn('Speech recognition not supported');
    $('#voiceControlBtn').hide();
    return;
  }

  voiceRecognition = new SpeechRecognition();
  voiceRecognition.continuous = false;
  voiceRecognition.interimResults = false;
  voiceRecognition.lang = 'en-US';

  const runToolbarVoiceCommand = async function(event) {
    const transcript = event.results[event.results.length - 1][0].transcript;
    console.log('Voice command:', transcript);
    setDashboardStatus(`Heard: "${transcript}"`, 'info');
    if (!window.parseVoiceCommand || !window.executeVoiceCommand) {
      setDashboardStatus('Voice commands not loaded yet.', 'warning');
      return;
    }
    const action = window.parseVoiceCommand(transcript);
    const context = {
      applyFilters: loadDisasters,
      setStateFilter: (state) => $('#stateInput').val(state),
      setCountyFilter: (county) => $('#countyInput').val(county),
      loadFEMADisastersDirect: () => $('#applyBtn').click(),
      expandAccordion: (targetId) => {
        const el = document.getElementById(targetId);
        if (el) new bootstrap.Collapse(el, { show: true });
      }
    };
    const result = await window.executeVoiceCommand(action, context);
    if (result.success) {
      setDashboardStatus(result.message || 'Done.', 'success');
      if (action.type === 'filter' && aiInsightsCard) {
        setAiInsightsPanelStatus('Filter view');
        expandAiInsightsPanel();
        aiInsightsCard.generateInsights(getCurrentFilters(), 'filter', selectedDisasterObj, {
          nearbyLoans: {
            count: lastAffectedLoans.length,
            sample: lastAffectedLoans.slice(0, 15),
          },
          loanFilterMeta: lastLoanFilterMeta,
        });
      }
    } else {
      setDashboardStatus(result.message || 'Command not recognized.', 'warning');
    }
  };

  voiceRecognition.onstart = function() {
    isVoiceListening = true;
    updateVoiceButton(true);
    setDashboardStatus('Listening… speak a filter or navigation command.', 'info');
  };

  voiceRecognition.onresult = runToolbarVoiceCommand;

  voiceRecognition.onerror = function(event) {
    console.error('Voice recognition error:', event.error);
    isVoiceListening = false;
    updateVoiceButton(false);
    setDashboardStatus('Voice recognition error. Try again.', 'danger');
  };

  voiceRecognition.onend = function() {
    isVoiceListening = false;
    updateVoiceButton(false);
  };

  window.voiceRecognition = {
    start: (callback) => {
      voiceRecognition.onresult = callback
        ? function(event) {
            callback(event.results[event.results.length - 1][0].transcript);
          }
        : runToolbarVoiceCommand;
      voiceRecognition.start();
    },
    stop: () => {
      voiceRecognition.onresult = runToolbarVoiceCommand;
      voiceRecognition.stop();
    },
    isListening: () => isVoiceListening
  };
}

function toggleVoiceControl() {
  if (!voiceRecognition) {
    alert('Voice recognition not available');
    return;
  }
  if (isVoiceListening) {
    voiceRecognition.stop();
  } else {
    voiceRecognition.start();
  }
}

function updateVoiceButton(listening) {
  const btn = $('#voiceControlBtn');
  const text = $('#voiceControlText');
  const icon = btn.find('i');
  
  if (listening) {
    btn.removeClass('btn-warning').addClass('btn-danger');
    icon.removeClass('bi-mic').addClass('bi-mic-fill');
    text.text(' Listening...');
  } else {
    btn.removeClass('btn-danger').addClass('btn-warning');
    icon.removeClass('bi-mic-fill').addClass('bi-mic');
    text.text(' Voice');
  }
}


window.selectNearbyWeatherAlert = function selectNearbyWeatherAlert(index) {
  const alert = lastNearbyWeatherAlerts[index];
  if (!alert) return;
  selectDisaster(null, alert);
};

window.exportCinematicDisasterKml = exportCinematicDisasterKml;
window.openDisasterHeygenBriefing = openDisasterHeygenBriefing;
window.openPolicyDeskFromSelection = openPolicyDeskFromSelection;
window.openPortfolioAnalyst = openPortfolioAnalyst;
window.openProcessorExpert = openProcessorExpert;
window.buildPolicyDeskUrlFromDisaster = buildPolicyDeskUrlFromDisaster;


$(function init() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollDuPageToTop();
  import('/shared/disaster-refresh-client.js')
    .then(({ captureDisasterRefreshTokenFromUrl }) => captureDisasterRefreshTokenFromUrl())
    .catch((err) => console.warn('Disaster refresh client unavailable:', err));

  // Show loading initially (skip in shirt / booth popup demo mode)
  if (!window.__DU_POPUP_DEMO__) {
    showLoading();
  }
  
  initializeVoiceRecognition();
  initializeAIComponents().catch((err) => console.error('AI init failed:', err));
  import('/finance/js/disaster-heygen-studio.js')
    .then(({ initDisasterHeygenStudio }) =>
      initDisasterHeygenStudio({
        getBriefingContext() {
          const radiusEl = document.getElementById('radiusInput');
          const radiusMiles = radiusEl ? Number(radiusEl.value) || DisasterLoanFilters.DEFAULT_RADIUS_MILES : DisasterLoanFilters.DEFAULT_RADIUS_MILES;
          return {
            disaster: selectedDisasterObj,
            loanCount: lastAffectedLoans.length,
            cameraCount: lastNearbyCameras.length,
            radiusMiles
          };
        }
      })
    )
    .then((studio) => {
      heygenStudio = studio;
    })
    .catch((err) => console.warn('HeyGen studio unavailable:', err));
  import('/finance/js/disaster-daily-briefing-tts.js')
    .then(({ initDisasterDailyBriefingTts }) => initDisasterDailyBriefingTts())
    .catch((err) => console.warn('Daily briefing TTS unavailable:', err));
  import('/finance/js/disaster-web-crawl-panel.js')
    .then(({ initDisasterWebCrawlPanel }) => {
      window.duWebCrawlPanel = initDisasterWebCrawlPanel();
    })
    .catch((err) => console.warn('Web crawl panel unavailable:', err));
  // Initialize camera data store and functions BEFORE table is created
  window.cameraDataStore = window.cameraDataStore || {};
  
  // Global function to open camera viewer from table button (must be defined early)
  window.openCameraViewerFromTable = function(cameraDataKey) {
    console.log('📹 openCameraViewerFromTable called with key:', cameraDataKey);
    const cameraData = window.cameraDataStore[cameraDataKey];
    if (cameraData) {
      console.log('📹 Opening camera viewer from table button:', cameraData);
      if (window.showCameraViewer) {
        window.showCameraViewer(cameraData);
      } else {
        console.error('❌ showCameraViewer function not found');
        alert('Error: Camera viewer function not available');
      }
    } else {
      console.error('❌ Could not find camera data for key:', cameraDataKey);
      console.log('📹 Available keys:', Object.keys(window.cameraDataStore || {}));
    }
    return false; // Prevent default
  };
  
  // Global function to open camera viewer from marker info window
  window.openCameraViewerFromMarker = function(cameraDataKey) {
    const cameraData = window.cameraDataStore[cameraDataKey];
    if (cameraData) {
      console.log('📹 Opening camera viewer from marker:', cameraData);
      if (window.showCameraViewer) {
        window.showCameraViewer(cameraData);
      } else {
        console.error('❌ showCameraViewer function not found');
      }
    } else {
      console.error('❌ Could not find camera data for key:', cameraDataKey);
    }
  };
  
  // Initialize showCameraViewer placeholder (will be defined later, but this prevents errors)
  window.showCameraViewer = window.showCameraViewer || function(cameraData) {
    console.warn('⚠️  showCameraViewer called before definition, will retry...');
    setTimeout(() => {
      if (window.showCameraViewer && typeof window.showCameraViewer === 'function') {
        window.showCameraViewer(cameraData);
      }
    }, 100);
  };
  
  initDisastersGrid();
  initEncompassLoansGrid();
  initializeDuLoanFilterControls();
  bindEncompassMapCtaLinks();
  updateEncompassMapCtaVisibility();
  syncSourceChipsFromSelect();
  $('#sourceInput').on('change', () => {
    syncSourceChipsFromSelect();
    scheduleFilterApply();
  });
  $('#eventInput').on('change', scheduleFilterApply);
  $('#stateInput, #countyInput').on('change', scheduleFilterApply);
  function onApplyFiltersClick() {
    applyFiltersNow();
  }
  $('#applyBtn, .du-apply-filters-btn').on('click', function() {
    onApplyFiltersClick();
  });
  document.getElementById('refreshBtnHero')?.addEventListener('click', refreshDisasters);
  document.getElementById('duIngestPostgresBtn')?.addEventListener('click', refreshDisasters);
  const focusPull = () => {
    const heroPull = document.getElementById('refreshBtnHero');
    if (!heroPull) return;
    heroPull.scrollIntoView({ behavior: 'smooth', block: 'center' });
    heroPull.focus({ preventScroll: true });
  };
  document.getElementById('duFocusPullBtn')?.addEventListener('click', focusPull);
  document.getElementById('duJumpToPullLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    focusPull();
  });
  document.getElementById('duClearNwsGridFilter')?.addEventListener('click', (e) => {
    e.stopPropagation();
    clearNwsGridFilter(true);
  });
  document.getElementById('duShowNwsInGrid')?.addEventListener('change', () => {
    if (isDuShowNwsInGridEnabled() && (selectedDisasterObj || selectedDisasterRow)) {
      applyNwsGridFilterFromSelection(selectedDisasterObj, selectedDisasterRow);
    } else {
      clearNwsGridFilter(false);
    }
  });

  // FIRMS confidence filter (High default / Nominal+ / All)
  document.querySelectorAll('input[name="duFirmsConfidence"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      const F = typeof DisasterFirmsConfidenceFilter !== 'undefined' ? DisasterFirmsConfidenceFilter : null;
      firmsConfidenceFilter = F ? F.normalizeMode(e.target.value) : (e.target.value || 'high');
      if (typeof syncFirmsConfidenceView === 'function') {
        syncFirmsConfidenceView({ remap: true });
      } else {
        refreshNwsGridExternalFilter();
      }
      const firmsRows = (lastLoadedDisasterRows || []).filter((r) => String(r.source || '').toLowerCase() === 'firms');
      const visibleFirms = typeof DisasterFirmsConfidenceFilter !== 'undefined'
        ? DisasterFirmsConfidenceFilter.filterRows(firmsRows, { mode: firmsConfidenceFilter }).length
        : firmsRows.length;
      setDashboardStatus(
        F
          ? F.statusMessage(firmsConfidenceFilter, visibleFirms, firmsRows.length)
          : `FIRMS confidence: ${firmsConfidenceFilter}`,
        'info'
      );
    });
  });

  // Time range filter (shared state: timeRangeFilterHours in core.js)
  document.querySelectorAll('input[name="duTimeRange"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      const value = e.target.value;
      if (value === 'all') {
        timeRangeFilterHours = null;
        if (majorNowFilterActive) {
          setMajorNowFilter(false, { silent: true, remap: true });
        }
      } else {
        const hours = {
          '24h': 24,
          '48h': 48,
          '72h': 72,
          '7d': 168,
          '30d': 720
        };
        timeRangeFilterHours = hours[value] || null;
        if (majorNowFilterActive && (timeRangeFilterHours === 48 || timeRangeFilterHours === 72)) {
          majorNowFilterHours = timeRangeFilterHours;
        } else if (majorNowFilterActive && timeRangeFilterHours !== 48 && timeRangeFilterHours !== 72) {
          setMajorNowFilter(false, { silent: true, remap: true, resetTimeRange: false });
        }
      }
      if (typeof syncMajorNowView === 'function' && majorNowFilterActive) {
        syncMajorNowView({ remap: true });
      } else {
        refreshNwsGridExternalFilter();
      }

      if (majorNowFilterActive) return;
      if (timeRangeFilterHours) {
        const label = value === '7d' ? 'week' : value === '30d' ? '30 days' : value.replace('h', ' hours').replace('d', ' days');
        setDashboardStatus(`Filtered to events from the last ${label}`, 'info');
      } else {
        setDashboardStatus('Showing all events (90-day window)', 'info');
      }
    });
  });

  document.getElementById('duMajorNowBtn')?.addEventListener('click', () => {
    toggleMajorNowFilter();
  });
  document.getElementById('duClearMajorNowFilter')?.addEventListener('click', () => {
    setMajorNowFilter(false);
  });
  document.querySelectorAll('input[name="duMajorNowWindow"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      const hours = Number(e.target.value) || 72;
      if (majorNowFilterActive) {
        setMajorNowFilter(true, { hours, resetTimeRange: false });
      } else {
        majorNowFilterHours = hours;
        updateMajorNowFilterUi();
      }
    });
  });
  const majorParam = new URLSearchParams(window.location.search).get('major');
  if (majorParam === '1' || majorParam === '2' || majorParam === '3') {
    const hours = majorParam === '2' ? 48 : 72;
    setMajorNowFilter(true, { hours, remap: false, silent: true });
  }
  initDuSectionCards();
  initHotspotFilterBadge();
  if (typeof initHotspotControls === 'function') initHotspotControls();
  if (window.DuSpreadsheetAnalyzer?.initSpreadsheetAnalyzerUi) {
    window.DuSpreadsheetAnalyzer.initSpreadsheetAnalyzerUi();
  }
  initDuSectionSidebar();
  if (typeof initSectionSidebarShell === 'function') {
    initSectionSidebarShell({ storageKey: 'duSectionSidebarOpen' });
  }
  initDuWorkflowPills();
  initDuLoanPillsMenu();

  const urlParams = new URLSearchParams(window.location.search);
  const showcaseParam = urlParams.get('showcase');
  const demoMode = urlParams.get('demo') === '1' || showcaseParam === '1' || showcaseParam === 'demo';
  const setDemoResourcesVisible = (visible) => {
    document.getElementById('duShowcaseOverview')?.classList.toggle('d-none', !visible);
    document.getElementById('duBottomDock')?.classList.toggle('d-none', !visible);
    const toggleBtn = document.getElementById('duToggleDemoResourcesBtn');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', visible ? 'true' : 'false');
      toggleBtn.innerHTML = visible
        ? '<i class="bi bi-sliders me-1"></i> Hide demo &amp; resources'
        : '<i class="bi bi-sliders me-1"></i> Demo &amp; resources';
    }
  };
  if (demoMode) setDemoResourcesVisible(true);
  document.getElementById('duToggleDemoResourcesBtn')?.addEventListener('click', () => {
    const overview = document.getElementById('duShowcaseOverview');
    const currentlyHidden = overview ? overview.classList.contains('d-none') : true;
    setDemoResourcesVisible(currentlyHidden);
  });

  if (
    (showcaseParam === '1' || showcaseParam === 'demo') &&
    window.DuSpreadsheetAnalyzer?.runFullShowcaseDemo
  ) {
    window.setTimeout(() => {
      void window.DuSpreadsheetAnalyzer.runFullShowcaseDemo();
    }, 400);
  }

  refreshSourceStatsFromApi().then((dbTotal) => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('pull') === '1' || params.get('ingest') === '1') {
      void refreshDisasters();
    } else if (dbTotal === 0) {
      setSourcePullStatus('Database empty — use Pull all sources for live API ingest.');
    }
  });
  loadYouTubeBrowserApiKey();
  if (typeof initDuGeoPicker === 'function') {
    initDuGeoPicker();
  } else {
    hideLoading();
  }
});

$(document).on('click', '.camera-view-btn', function(e) {
  e.stopPropagation();
  e.preventDefault();
  const rowNode = $(this).closest('tr')[0];
  if (!rowNode) return;
  const rowData = $(rowNode).data('rowData') || $(rowNode).data('disasterObj');
  if (rowData && typeof window.showCameraViewer === 'function') {
    window.showCameraViewer(rowData);
  }
});
