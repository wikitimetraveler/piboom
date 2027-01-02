/**
 * Development work by David Lane
 *
 * Interactive Google Maps Advanced Markers view for Encompass TPO External Organizations.
 * Loads orgs via /api/encompass-tpo/external-orgs, progressively geocodes uncached
 * addresses via /api/encompass-tpo/external-orgs/geocode, and keeps list + map in sync.
 */
(function () {
  'use strict';

  const DEFAULT_CENTER = { lat: 39.8283, lng: -98.5795 };
  const DEFAULT_ZOOM = 4;
  const GEOCODE_BATCH_SIZE = 12;
  const COLOCATION_OFFSET_DEG = 0.0003;

  const PIN_STYLES = {
    Company: { color: '#1f5f8b', label: 'C' },
    CompanyExtension: { color: '#2d7d6e', label: 'CE' },
    Branch: { color: '#c45c26', label: 'B' },
    BranchExtension: { color: '#8a4b9c', label: 'BE' },
  };
  const DISABLED_COLOR = '#6c757d';

  let map = null;
  let mapsReady = false;
  let activeInfoWindow = null;
  let allOrgs = [];
  let filteredOrgs = [];
  let markerByOrgKey = new Map();
  let selectedOrgKey = null;
  let userSelectedOrg = false;
  let geocodeAbort = null;
  let geocodeGeneration = 0;
  let loadingOrgs = false;
  let currentEnvName = 'correspondent';
  const subscribers = new Set();

  function notifySubscribers() {
    subscribers.forEach((fn) => {
      try {
        fn();
      } catch (_) {
        /* ignore subscriber error */
      }
    });
  }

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

  function sanitizeWebsiteUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    if (/^(javascript|data|vbscript):/i.test(s)) return null;
    const candidate = /^https?:\/\//i.test(s) ? s : `https://${s}`;
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      return parsed.href;
    } catch (_) {
      return null;
    }
  }

  function buildGoogleMapsSearchUrl(org) {
    const q = org.address?.formatted || (Number.isFinite(org.lat) && Number.isFinite(org.lng) ? `${org.lat},${org.lng}` : '');
    if (!q) return null;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  }

  function getOrgKey(org, fallbackIndex) {
    if (org && org.id) return String(org.id);
    if (org && org.organizationId) return `orgid:${org.organizationId}`;
    return `idx:${fallbackIndex}`;
  }

  function encompassFetch(url, options) {
    if (window.encompassApi && typeof window.encompassApi.encompassFetch === 'function') {
      return window.encompassApi.encompassFetch(url, options);
    }
    return fetch(url, options);
  }

  function setAlert(message, variant) {
    const el = $('tpoMapAlert');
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

  function setEnvBadge(text, badgeClass) {
    const el = $('tpoMapEnvBadge');
    if (!el) return;
    el.textContent = text;
    el.className = `badge ${badgeClass || 'text-bg-secondary'}`;
  }

  function updateGeocodeProgress(done, total, active) {
    const wrap = $('tpoMapGeocodeProgress');
    const bar = $('tpoMapGeocodeBar');
    const label = $('tpoMapGeocodeLabel');
    const pctEl = $('tpoMapGeocodePct');
    const cancelBtn = $('tpoMapCancelGeocodeBtn');
    if (!wrap || !bar) return;

    if (!active || total <= 0) {
      wrap.hidden = true;
      if (cancelBtn) cancelBtn.hidden = true;
      return;
    }
    const pct = Math.min(100, Math.round((done / total) * 100));
    wrap.hidden = false;
    if (cancelBtn) cancelBtn.hidden = false;
    bar.style.width = `${pct}%`;
    bar.parentElement?.setAttribute('aria-valuenow', String(pct));
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (label) label.textContent = `Geocoding unique addresses (${done} of ${total})…`;
  }

  function cancelGeocoding() {
    geocodeGeneration += 1;
    if (geocodeAbort) {
      try {
        geocodeAbort.abort();
      } catch (_) {
        /* ignore */
      }
      geocodeAbort = null;
    }
    updateGeocodeProgress(0, 0, false);
  }

  function isOrgPinned(org) {
    return Number.isFinite(org.lat) && Number.isFinite(org.lng);
  }

  function getPinStyle(org) {
    const mode = $('tpoMapColorMode')?.value || 'type';
    if (mode === 'mfa') {
      if (org.isMfaEnabled === true) return { color: '#198754', label: 'M' };
      if (org.isMfaEnabled === false) return { color: '#dc3545', label: '!' };
      return { color: '#6c757d', label: '?' };
    }
    const base = PIN_STYLES[org.orgType] || { color: '#1f5f8b', label: 'O' };
    return {
      color: org.disabled ? DISABLED_COLOR : base.color,
      label: base.label,
    };
  }

  function updateLegendVisibility() {
    const mode = $('tpoMapColorMode')?.value || 'type';
    const typeLegend = $('tpoMapLegendType');
    const mfaLegend = $('tpoMapLegendMfa');
    if (typeLegend) typeLegend.hidden = mode === 'mfa';
    if (mfaLegend) mfaLegend.hidden = mode !== 'mfa';
  }

  function showMapFallback(reason) {
    const mapEl = $('tpoOrgsMap');
    const fallback = $('tpoOrgsMapFallback');
    const reasonEl = $('tpoOrgsMapFallbackReason');
    if (mapEl) mapEl.hidden = true;
    if (fallback) fallback.hidden = false;
    if (reasonEl && reason) reasonEl.textContent = reason;
  }

  async function ensureGoogleMap() {
    if (mapsReady && map) return true;
    const mapEl = $('tpoOrgsMap');
    if (!mapEl) return false;

    try {
      const ok =
        typeof window.laneFamilyLoadGoogleMaps === 'function'
          ? await window.laneFamilyLoadGoogleMaps()
          : Boolean(window.google?.maps);
      if (!ok || !window.google?.maps) {
        showMapFallback(
          window.__laneGoogleMapsUnavailableReason ||
            'Google Maps API key is not configured or the script was blocked.',
        );
        return false;
      }
      if (window.googleAdvancedMarkers?.ensureMarkerLibrary) {
        await window.googleAdvancedMarkers.ensureMarkerLibrary();
      }
      const opts = {
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        mapTypeId: google.maps.MapTypeId.ROADMAP,
        streetViewControl: false,
        fullscreenControl: true,
        mapTypeControl: true,
      };
      if (window.googleAdvancedMarkers?.DEFAULT_MAP_ID) {
        opts.mapId = window.googleAdvancedMarkers.DEFAULT_MAP_ID;
      }
      map = new google.maps.Map(mapEl, opts);
      activeInfoWindow = new google.maps.InfoWindow();
      mapsReady = true;
      return true;
    } catch (err) {
      showMapFallback(err?.message || 'Google Maps failed to initialize.');
      return false;
    }
  }

  function clearMarkers() {
    const gam = window.googleAdvancedMarkers;
    markerByOrgKey.forEach((entry) => {
      if (gam?.removeMapMarker) gam.removeMapMarker(entry.marker);
      else entry.marker?.setMap?.(null);
    });
    markerByOrgKey.clear();
  }

  function buildInfoWindowHtml(org) {
    const channels = org.channels?.length ? org.channels.join(', ') : '';
    const uw = org.underwritingTypes?.length ? org.underwritingTypes.join(', ') : '';
    const websiteHref = sanitizeWebsiteUrl(org.website);
    const mapsHref = buildGoogleMapsSearchUrl(org);
    const precisionNote = org.geocodePrecision === 'city_zip' ? 'Approx. city/ZIP pin' : '';
    const inheritedNote = org.address?.inheritedFromParent
      ? `Inherited from ${org.address.inheritedFromName || 'parent org'}`
      : '';

    const parts = [];
    parts.push('<div class="tpo-info-window">');
    parts.push(`<h4>${escapeHtml(org.name)}</h4>`);
    const tags = [org.orgType];
    if (org.disabled) tags.push('Disabled');
    if (org.organizationId) tags.push(`ID ${org.organizationId}`);
    parts.push(`<div class="tpo-iw-muted mb-1">${escapeHtml(tags.join(' · '))}</div>`);
    if (org.legalName && org.legalName !== org.name) {
      parts.push(`<div class="tpo-iw-muted">Legal: ${escapeHtml(org.legalName)}</div>`);
    }
    if (org.address?.formatted) {
      parts.push(`<div class="mt-1">${escapeHtml(org.address.formatted)}</div>`);
    }
    if (inheritedNote) {
      parts.push(`<div class="tpo-iw-muted"><em>${escapeHtml(inheritedNote)}</em></div>`);
    }
    if (precisionNote) {
      parts.push(`<div class="tpo-iw-muted"><em>${escapeHtml(precisionNote)}</em></div>`);
    }
    if (channels) {
      parts.push(`<div class="mt-1"><strong>Channels:</strong> ${escapeHtml(channels)}</div>`);
    }
    if (uw) {
      parts.push(`<div><strong>UW:</strong> ${escapeHtml(uw)}</div>`);
    }
    if (org.nmlsId) {
      parts.push(`<div><strong>NMLS:</strong> ${escapeHtml(org.nmlsId)}</div>`);
    }
    const mfaLabel =
      org.isMfaEnabled === true ? 'Enabled' : org.isMfaEnabled === false ? 'Disabled' : 'Unknown';
    parts.push(`<div><strong>MFA:</strong> ${escapeHtml(mfaLabel)}</div>`);
    if (org.isLoginDisabled === true || org.isLoginDisabled === false) {
      parts.push(`<div><strong>Login:</strong> ${org.isLoginDisabled ? 'Disabled' : 'Active'}</div>`);
    }
    if (org.addToWatchlist === true) {
      parts.push('<div><strong>Watchlist:</strong> Yes</div>');
    }
    if (org.primaryAe) {
      parts.push(`<div><strong>Primary AE:</strong> ${escapeHtml(org.primaryAe)}</div>`);
    }
    if (org.phone) {
      parts.push(`<div><strong>Phone:</strong> ${escapeHtml(org.phone)}</div>`);
    }
    if (org.email) {
      parts.push(`<div><strong>Email:</strong> ${escapeHtml(org.email)}</div>`);
    }
    const links = [];
    if (websiteHref) {
      links.push(`<a href="${escapeHtml(websiteHref)}" target="_blank" rel="noopener noreferrer">Website</a>`);
    }
    if (mapsHref) {
      links.push(`<a href="${escapeHtml(mapsHref)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>`);
    }
    if (links.length) {
      parts.push(`<div class="mt-1 d-flex gap-2 flex-wrap">${links.join(' · ')}</div>`);
    }
    parts.push('</div>');
    return parts.join('');
  }

  function renderMarkers() {
    if (!mapsReady || !map) return;
    clearMarkers();
    const gam = window.googleAdvancedMarkers;
    const coordGroups = new Map();

    filteredOrgs.forEach((org) => {
      if (!isOrgPinned(org)) return;
      const bucket = `${org.lat.toFixed(5)},${org.lng.toFixed(5)}`;
      if (!coordGroups.has(bucket)) coordGroups.set(bucket, []);
      coordGroups.get(bucket).push(org);
    });

    coordGroups.forEach((group) => {
      const n = group.length;
      group.forEach((org, idx) => {
        let lat = org.lat;
        let lng = org.lng;
        if (n > 1) {
          const angle = (2 * Math.PI * idx) / n;
          const radius = COLOCATION_OFFSET_DEG * (1 + Math.floor(idx / 8) * 0.6);
          lat += Math.sin(angle) * radius;
          lng += Math.cos(angle) * radius;
        }
        const position = { lat, lng };
        const style = getPinStyle(org);
        const content = gam?.createPinContent
          ? gam.createPinContent({ color: style.color, label: style.label, size: 32 })
          : undefined;
        const marker = gam?.createMapMarker
          ? gam.createMapMarker({ map, position, title: org.name, content })
          : new google.maps.Marker({ map, position, title: org.name });

        const handler = () => {
          selectedOrgKey = org._key;
          userSelectedOrg = true;
          highlightListItem(org._key, true);
          openInfoForOrg(org, marker);
        };

        if (gam?.onMapMarkerClick) gam.onMapMarkerClick(marker, handler);
        else marker.addListener?.('click', handler);

        markerByOrgKey.set(org._key, { marker, position, org });
      });
    });

    const fitBtn = $('tpoMapFitBtn');
    if (fitBtn) fitBtn.disabled = markerByOrgKey.size === 0;
  }

  function openInfoForOrg(org, marker) {
    if (!activeInfoWindow || !map || !marker) return;
    activeInfoWindow.setContent(buildInfoWindowHtml(org));
    if (window.googleAdvancedMarkers?.openMapInfoWindow) {
      window.googleAdvancedMarkers.openMapInfoWindow(activeInfoWindow, map, marker);
    } else {
      activeInfoWindow.open(map, marker);
    }
  }

  function fitAllPins() {
    if (!mapsReady || !map || markerByOrgKey.size === 0) return;
    const entries = [...markerByOrgKey.values()];
    if (entries.length === 1) {
      map.panTo(entries[0].position);
      map.setZoom(12);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    entries.forEach((entry) => bounds.extend(entry.position));
    map.fitBounds(bounds, 50);
  }

  function highlightListItem(orgKey, scrollIntoView) {
    const list = $('tpoOrgsList');
    if (!list) return;
    list.querySelectorAll('.tpo-org-item').forEach((el) => {
      const match = el.getAttribute('data-org-key') === orgKey;
      el.classList.toggle('is-active', match);
      if (match && scrollIntoView) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
  }

  function renderList() {
    const list = $('tpoOrgsList');
    const countEl = $('tpoOrgsListCount');
    if (countEl) countEl.textContent = String(filteredOrgs.length);
    if (!list) return;

    if (allOrgs.length === 0) {
      list.innerHTML =
        '<div class="p-3 text-center tpo-muted small">No organizations loaded yet.</div>';
      return;
    }

    if (filteredOrgs.length === 0) {
      list.innerHTML =
        '<div class="p-3 text-center tpo-muted small">No organizations match the current filters.</div>';
      return;
    }

    const html = filteredOrgs
      .map((org) => {
        const activeClass = org._key === selectedOrgKey ? ' is-active' : '';
        const place = [org.address?.city, org.address?.state].filter(Boolean).join(', ');
        const statusBadge = isOrgPinned(org)
          ? '<span class="tpo-org-badge" style="background:#d9f0e4;color:#145c3a;">Pinned</span>'
          : org.geocodeStatus === 'pending'
            ? '<span class="tpo-org-badge" style="background:#dde8fb;color:#1a3f8a;">Geocoding…</span>'
            : org.geocodeStatus === 'miss'
              ? '<span class="tpo-org-badge" style="background:#f5e8cf;color:#7a4a10;">Unresolved</span>'
              : '<span class="tpo-org-badge">No address</span>';
        const typeBadge = `<span class="tpo-org-badge">${escapeHtml(org.orgType)}</span>`;
        const disabledBadge = org.disabled
          ? '<span class="tpo-org-badge" style="background:#e5e7eb;color:#4b5563;">Disabled</span>'
          : '';
        const mfaBadge =
          org.isMfaEnabled === true
            ? '<span class="tpo-org-badge" style="background:#d9f0e4;color:#145c3a;">MFA On</span>'
            : org.isMfaEnabled === false
              ? '<span class="tpo-org-badge" style="background:#f8dfdf;color:#8a2424;">MFA Off</span>'
              : '<span class="tpo-org-badge" style="background:#e8eef2;color:#475569;">MFA ?</span>';
        const channelBadges = (org.channels || [])
          .slice(0, 2)
          .map((c) => `<span class="tpo-org-badge">${escapeHtml(c)}</span>`)
          .join('');
        const mapsUrl = buildGoogleMapsSearchUrl(org);
        const mapsLink =
          !mapsReady && mapsUrl
            ? ` <a href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer" class="small ms-1" onclick="event.stopPropagation()">Maps</a>`
            : '';

        return (
          `<button type="button" class="tpo-org-item${activeClass}" role="listitem" data-org-key="${escapeHtml(org._key)}">` +
          `<div class="tpo-org-item-name">${escapeHtml(org.name)}${mapsLink}</div>` +
          `<div class="tpo-org-item-meta">${escapeHtml(place || org.address?.formatted || 'No address on file')}${org.organizationId ? ` · #${escapeHtml(org.organizationId)}` : ''}</div>` +
          `<div>${statusBadge}${mfaBadge}${typeBadge}${disabledBadge}${channelBadges}</div>` +
          '</button>'
        );
      })
      .join('');

    list.innerHTML = html;

    list.querySelectorAll('.tpo-org-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-org-key');
        const org = filteredOrgs.find((o) => o._key === key);
        if (!org) return;
        selectedOrgKey = key;
        userSelectedOrg = true;
        highlightListItem(key, false);
        const entry = markerByOrgKey.get(key);
        if (entry && map) {
          map.panTo(entry.position);
          if ((map.getZoom() || 0) < 10) map.setZoom(11);
          openInfoForOrg(org, entry.marker);
        }
      });
    });
  }

  function updateKpis() {
    const states = new Set();
    let pinned = 0;
    let mfaOn = 0;
    let mfaOff = 0;
    filteredOrgs.forEach((org) => {
      if (org.address?.state) states.add(org.address.state);
      if (isOrgPinned(org)) pinned += 1;
      if (org.isMfaEnabled === true) mfaOn += 1;
      else if (org.isMfaEnabled === false) mfaOff += 1;
    });
    const unmapped = filteredOrgs.length - pinned;
    const set = (id, val) => {
      const el = $(id);
      if (el) el.textContent = String(val);
    };
    set('tpoStatTotal', filteredOrgs.length);
    set('tpoStatPinned', pinned);
    set('tpoStatStates', states.size);
    set('tpoStatUnmapped', unmapped);
    set('tpoStatMfa', mfaOn + mfaOff > 0 ? `${mfaOn} / ${mfaOff}` : '—');
  }

  function populateFilterDropdowns() {
    const types = new Set();
    const channels = new Set();
    const states = new Set();

    allOrgs.forEach((org) => {
      if (org.orgType) types.add(org.orgType);
      (org.channels || []).forEach((c) => channels.add(c));
      if (org.address?.state) states.add(org.address.state);
    });

    const fillSelect = (id, values, allLabel) => {
      const sel = $(id);
      if (!sel) return;
      const prev = sel.value;
      const sorted = [...values].sort((a, b) => a.localeCompare(b));
      sel.innerHTML =
        `<option value="">${escapeHtml(allLabel)}</option>` +
        sorted.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
      if (prev && sorted.includes(prev)) sel.value = prev;
    };

    fillSelect('tpoOrgTypeFilter', types, 'All types');
    fillSelect('tpoOrgChannelFilter', channels, 'All channels');
    fillSelect('tpoOrgStateFilter', states, 'All states');
  }

  function applyFilters() {
    const q = ($('tpoOrgSearch')?.value || '').trim().toLowerCase();
    const typeVal = $('tpoOrgTypeFilter')?.value || '';
    const channelVal = $('tpoOrgChannelFilter')?.value || '';
    const stateVal = $('tpoOrgStateFilter')?.value || '';
    const statusVal = $('tpoOrgStatusFilter')?.value || 'all';
    const mfaVal = $('tpoOrgMfaFilter')?.value || '';

    filteredOrgs = allOrgs.filter((org) => {
      if (typeVal && org.orgType !== typeVal) return false;
      if (channelVal && !(org.channels || []).includes(channelVal)) return false;
      if (stateVal && org.address?.state !== stateVal) return false;
      if (statusVal === 'active' && org.disabled) return false;
      if (statusVal === 'mapped' && !isOrgPinned(org)) return false;
      if (statusVal === 'unmapped' && isOrgPinned(org)) return false;
      if (mfaVal === 'enabled' && org.isMfaEnabled !== true) return false;
      if (mfaVal === 'disabled' && org.isMfaEnabled !== false) return false;
      if (mfaVal === 'unknown' && org.isMfaEnabled !== null && org.isMfaEnabled !== undefined) {
        return false;
      }
      if (q) {
        const haystack = [
          org.name,
          org.legalName,
          org.organizationId,
          org.id,
          org.nmlsId,
          org.primaryAe,
          org.address?.city,
          org.address?.state,
          org.address?.zip,
          org.address?.formatted,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    updateLegendVisibility();
    updateKpis();
    renderList();
    renderMarkers();
    notifySubscribers();
  }

  async function runProgressiveGeocoding(gen) {
    const pendingByKey = new Map();
    allOrgs.forEach((org) => {
      if (org.geocodeStatus !== 'pending' || !org.geocodeKey || !org.address?.hasAddress) return;
      if (!pendingByKey.has(org.geocodeKey)) {
        pendingByKey.set(org.geocodeKey, {
          key: org.geocodeKey,
          street1: org.address.street1,
          city: org.address.city,
          state: org.address.state,
          zip: org.address.zip,
          formatted: org.address.formatted,
        });
      }
    });

    const queue = [...pendingByKey.values()];
    if (queue.length === 0) {
      updateGeocodeProgress(0, 0, false);
      return;
    }

    const total = queue.length;
    let done = 0;
    geocodeAbort = new AbortController();
    updateGeocodeProgress(0, total, true);

    for (let i = 0; i < queue.length; i += GEOCODE_BATCH_SIZE) {
      if (gen !== geocodeGeneration) return;
      const batch = queue.slice(i, i + GEOCODE_BATCH_SIZE);
      try {
        const res = await encompassFetch('/api/encompass-tpo/external-orgs/geocode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ addresses: batch }),
          signal: geocodeAbort.signal,
        });
        if (gen !== geocodeGeneration) return;
        if (!res.ok) {
          done += batch.length;
          updateGeocodeProgress(done, total, true);
          continue;
        }
        const data = await res.json();
        const results = data?.results || {};
        allOrgs.forEach((org) => {
          if (!org.geocodeKey) return;
          const hit = results[org.geocodeKey];
          if (!hit) return;
          if (hit.status === 'ok' && Number.isFinite(hit.lat) && Number.isFinite(hit.lng)) {
            org.lat = hit.lat;
            org.lng = hit.lng;
            org.geocodeStatus = 'cached';
            org.geocodeSource = hit.source || 'geocode';
            org.geocodePrecision = hit.precision || 'street';
          } else {
            org.geocodeStatus = 'miss';
            org.geocodeSource = hit.source || 'miss';
            org.geocodePrecision = null;
          }
        });
        done += batch.length;
        updateGeocodeProgress(done, total, true);
        applyFilters();
      } catch (err) {
        if (err?.name === 'AbortError' || gen !== geocodeGeneration) return;
        done += batch.length;
        updateGeocodeProgress(done, total, true);
      }
    }

    if (gen === geocodeGeneration) {
      geocodeAbort = null;
      updateGeocodeProgress(total, total, false);
      if (!userSelectedOrg) fitAllPins();
    }
  }

  async function loadExternalOrgs(forceRefresh) {
    if (loadingOrgs) return;
    loadingOrgs = true;
    cancelGeocoding();
    const gen = geocodeGeneration;
    userSelectedOrg = false;
    selectedOrgKey = null;

    const loadBtn = $('tpoMapLoadBtn');
    const refreshBtn = $('tpoMapRefreshBtn');
    if (loadBtn) loadBtn.disabled = true;
    if (refreshBtn) refreshBtn.disabled = true;
    setAlert('Loading external organizations from Encompass…', 'info');

    try {
      await ensureGoogleMap();
      const qs = forceRefresh ? '?refresh=true' : '';
      const res = await encompassFetch(`/api/encompass-tpo/external-orgs${qs}`);
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = payload.details || payload.error || `HTTP ${res.status}`;
        setAlert(`Could not load external organizations: ${msg}`, 'danger');
        return;
      }

      const items = Array.isArray(payload.items) ? payload.items : [];
      currentEnvName = payload.encompassEnv || currentEnvName;
      allOrgs = items.map((item, idx) => ({
        ...item,
        _key: getOrgKey(item, idx),
      }));

      populateFilterDropdowns();
      applyFilters();
      if (markerByOrgKey.size > 0) fitAllPins();

      const notes = [];
      if (payload.truncated) notes.push('list capped at max limit');
      if (payload.detailsTruncated) notes.push('detail hydration capped at 60 orgs');
      const noteText = notes.length ? ` (${notes.join('; ')})` : '';
      setAlert(
        `Loaded ${allOrgs.length} external organization${allOrgs.length === 1 ? '' : 's'} from ${payload.encompassEnv || 'Encompass'}${noteText}.`,
        'success',
      );

      await runProgressiveGeocoding(gen);
    } catch (err) {
      setAlert(`Failed to load external organizations: ${err?.message || err}`, 'danger');
    } finally {
      loadingOrgs = false;
      if (loadBtn) loadBtn.disabled = false;
      if (refreshBtn) refreshBtn.disabled = false;
    }
  }

  async function checkStatusAndMaybeLoad() {
    currentEnvName =
      window.encompassApi?.getEncompassEnv?.() === 'retail' ? 'retail' : 'correspondent';
    const envName = currentEnvName === 'retail' ? 'Retail' : 'Correspondent';
    try {
      const res = await encompassFetch('/api/encompass-hub/status');
      const data = await res.json().catch(() => ({}));
      if (data && data.connected) {
        setEnvBadge(`${envName} · Connected`, 'text-bg-success');
        await loadExternalOrgs(false);
        return;
      }
      const reason =
        data?.reason === 'missing-env'
          ? `Missing ${envName} Encompass credentials (${(data.missing || []).join(', ') || 'check .env'}).`
          : data?.message || `Encompass (${envName}) is not connected.`;
      setEnvBadge(`${envName} · Disconnected`, 'text-bg-warning');
      setAlert(`${reason} Switch environment or click Load External Orgs to retry.`, 'warning');
      await ensureGoogleMap();
    } catch (err) {
      setEnvBadge(`${envName} · Status error`, 'text-bg-danger');
      setAlert(`Unable to check Encompass status: ${err?.message || err}`, 'warning');
      await ensureGoogleMap();
    }
  }

  function bindEvents() {
    $('tpoMapLoadBtn')?.addEventListener('click', () => loadExternalOrgs(false));
    $('tpoMapRefreshBtn')?.addEventListener('click', () => loadExternalOrgs(true));
    $('tpoMapFitBtn')?.addEventListener('click', () => {
      userSelectedOrg = false;
      fitAllPins();
    });
    $('tpoMapCancelGeocodeBtn')?.addEventListener('click', () => {
      cancelGeocoding();
      setAlert('Geocoding stopped. Cached pins remain on the map.', 'secondary');
    });

    [
      'tpoOrgSearch',
      'tpoOrgTypeFilter',
      'tpoOrgChannelFilter',
      'tpoOrgStateFilter',
      'tpoOrgStatusFilter',
      'tpoOrgMfaFilter',
      'tpoMapColorMode',
    ].forEach((id) => {
      const el = $(id);
      if (!el) return;
      const evt = id === 'tpoOrgSearch' ? 'input' : 'change';
      el.addEventListener(evt, () => {
        applyFilters();
        if (id !== 'tpoMapColorMode' && !userSelectedOrg && markerByOrgKey.size > 0) fitAllPins();
      });
    });

    window.addEventListener('encompassEnvChanged', () => {
      cancelGeocoding();
      allOrgs = [];
      filteredOrgs = [];
      clearMarkers();
      updateKpis();
      renderList();
      notifySubscribers();
      checkStatusAndMaybeLoad();
    });
  }

  function focusOrg(orgKey) {
    const org = allOrgs.find((o) => o._key === orgKey);
    if (!org) return;
    selectedOrgKey = orgKey;
    userSelectedOrg = true;
    highlightListItem(orgKey, true);
    const entry = markerByOrgKey.get(orgKey);
    if (entry && map) {
      map.panTo(entry.position);
      if ((map.getZoom() || 0) < 10) map.setZoom(11);
      openInfoForOrg(org, entry.marker);
    }
  }

  function mergeOrgUpdates(updates = []) {
    if (!Array.isArray(updates) || updates.length === 0) return;
    const byId = new Map();
    allOrgs.forEach((org) => {
      if (org.id) byId.set(String(org.id), org);
    });
    const triKeys = [
      'isMfaEnabled',
      'isLoginDisabled',
      'noAfterHourWires',
      'canAcceptFirstPayments',
      'addToWatchlist',
      'canFundInOwnName',
      'canCloseInOwnName',
      'isLpaSponsored',
    ];
    updates.forEach((u) => {
      if (!u || !u.id) return;
      const target = byId.get(String(u.id));
      if (!target) return;
      if (u.org && typeof u.org === 'object') {
        triKeys.forEach((k) => {
          if (u.org[k] === true || u.org[k] === false) target[k] = u.org[k];
        });
        if (u.org.isLoginDisabled === true || u.org.isLoginDisabled === false) {
          target.disabled = u.org.isLoginDisabled;
        }
        if (u.org.brokerOptions) target.brokerOptions = u.org.brokerOptions;
        if (u.org.timeZone) target.timeZone = u.org.timeZone;
        if (u.org.auditHydrated) target.auditHydrated = true;
      } else if (u.optimisticChanges && typeof u.optimisticChanges === 'object') {
        Object.entries(u.optimisticChanges).forEach(([k, v]) => {
          if (v === undefined) return;
          target[k] = v;
          if (k === 'isLoginDisabled' && typeof v === 'boolean') target.disabled = v;
        });
        target.auditHydrated = true;
      }
      if (u.lastOp !== undefined) target._lastOp = u.lastOp;
      if (u.lastOpError !== undefined) target._lastOpError = u.lastOpError;
    });
    applyFilters();
  }

  window.tpoOrgsMap = {
    getAllOrgs: () => allOrgs.slice(),
    getFilteredOrgs: () => filteredOrgs.slice(),
    getEncompassEnv: () => currentEnvName,
    focusOrg,
    mergeOrgUpdates,
    subscribe: (listener) => {
      if (typeof listener === 'function') subscribers.add(listener);
      return () => subscribers.delete(listener);
    },
  };

  function init() {
    if (!$('external-orgs-map')) return;
    bindEvents();
    checkStatusAndMaybeLoad();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
