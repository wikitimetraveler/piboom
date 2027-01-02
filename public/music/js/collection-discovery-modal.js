/**
 * Band & Recording Discovery modal for My Collection (`collection.html`).
 * Shows band members (instruments, birthplaces, birth years), recording studio,
 * interactive Google Map pins, producers, and tracklist.
 */
(function () {
  const MODAL_ID = 'albumDiscoveryModal';
  let mapInstance = null;
  let activeMarkers = [];
  let activeInfoWindow = null;
  let currentRecordId = null;

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ensureStylesAndModal() {
    if (!document.getElementById('albumDiscoveryStyles')) {
      const style = document.createElement('style');
      style.id = 'albumDiscoveryStyles';
      style.textContent = `
        .discovery-modal-header {
          background: linear-gradient(135deg, #1a2940, #2c4a6e);
          color: #fff;
        }
        .discovery-modal-header .close { color: #fff; opacity: 0.85; }
        #albumDiscoveryModal .modal-content {
          background: #ffffff;
          color: #1a202c;
        }
        #albumDiscoveryModal .modal-body {
          background: #f8fafc;
          color: #1a202c;
        }
        #albumDiscoveryModal h4,
        #albumDiscoveryModal h6,
        #albumDiscoveryModal summary,
        #albumDiscoveryModal strong,
        #albumDiscoveryModal li {
          color: #1a202c;
        }
        #albumDiscoveryModal .text-muted {
          color: #4a5568 !important;
        }
        #albumDiscoveryModal .btn-outline-secondary {
          color: #2d3748;
          border-color: #cbd5e0;
          background: #ffffff;
        }
        #albumDiscoveryModal .btn-outline-secondary:hover {
          background: #edf2f7;
          color: #1a202c;
        }
        .discovery-album-banner {
          display: flex;
          gap: 16px;
          align-items: flex-start;
          flex-wrap: wrap;
          margin-bottom: 16px;
          color: #1a202c;
        }
        .discovery-cover {
          width: 96px;
          height: 96px;
          object-fit: cover;
          border-radius: 10px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.18);
          flex-shrink: 0;
        }
        .discovery-map-box {
          height: 360px;
          width: 100%;
          border-radius: 10px;
          background: #eef2f6;
          border: 1px solid #d8e1eb;
          overflow: hidden;
        }
        .discovery-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 0.8rem;
          margin-top: 8px;
          color: #4a5568;
        }
        .discovery-legend-dot {
          display: inline-block;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          margin-right: 4px;
        }
        .discovery-member-card {
          background: #ffffff;
          color: #1a202c;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          padding: 10px 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          height: 100%;
        }
        .discovery-member-card .font-weight-bold {
          color: #0f172a;
        }
        .discovery-member-card .text-primary {
          color: #1d4ed8 !important;
        }
        .discovery-member-card:hover,
        .discovery-member-card.active {
          border-color: #3498db;
          box-shadow: 0 4px 12px rgba(52, 152, 219, 0.18);
          transform: translateY(-1px);
        }
        .discovery-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 600;
        }
        .discovery-badge.recording { background: #f3e8ff; color: #6b21a8; }
        .discovery-badge.formation { background: #dcfce7; color: #166534; }
        .discovery-badge.member { background: #dbeafe; color: #1e40af; }
        .discovery-badge.found { background: #fef3c7; color: #92400e; }
        .discovery-infowindow { max-width: 240px; font-family: inherit; }
      `;
      document.head.appendChild(style);
    }

    if (!document.getElementById(MODAL_ID)) {
      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <div class="modal fade" id="${MODAL_ID}" tabindex="-1" role="dialog" aria-labelledby="albumDiscoveryTitle" aria-hidden="true">
          <div class="modal-dialog modal-xl modal-dialog-scrollable" role="document">
            <div class="modal-content">
              <div class="modal-header discovery-modal-header">
                <h5 class="modal-title" id="albumDiscoveryTitle">
                  <i class="bi-globe-americas mr-2"></i>Band & Recording Discovery
                </h5>
                <div class="ml-auto d-flex align-items-center" style="gap: 8px;">
                  <button type="button" class="btn btn-sm btn-outline-light" id="discoveryEnrichBtn" title="Refresh from MusicBrainz & Wikipedia">
                    <i class="bi-arrow-clockwise"></i> Enrich / Refresh
                  </button>
                  <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                  </button>
                </div>
              </div>
              <div class="modal-body" id="albumDiscoveryBody">
                <p class="text-muted">Loading discovery data...</p>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(wrap.firstElementChild);

      document.getElementById('discoveryEnrichBtn')?.addEventListener('click', async () => {
        if (!currentRecordId) return;
        const btn = document.getElementById('discoveryEnrichBtn');
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Enriching...';
        try {
          const res = await fetch(`/api/collection/${currentRecordId}/enrich?force=1`, { method: 'POST' });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Enrichment failed');
          await renderDiscoveryPayload(data);
        } catch (err) {
          alert(`Could not enrich album: ${err.message}`);
        } finally {
          btn.disabled = false;
          btn.innerHTML = '<i class="bi-arrow-clockwise"></i> Enrich / Refresh';
        }
      });
    }
  }

  async function ensureGoogleMapsLoaded() {
    if (window.google && window.google.maps) return true;
    try {
      const res = await fetch('/api/music-research/google-api-key');
      const data = await res.json();
      if (!data.apiKey) return false;

      await new Promise((resolve, reject) => {
        if (window.google && window.google.maps) return resolve();
        const existing = document.querySelector('script[data-discovery-gmaps="1"]');
        if (existing) {
          existing.addEventListener('load', resolve);
          existing.addEventListener('error', reject);
          return;
        }
        const script = document.createElement('script');
        script.dataset.discoveryGmaps = '1';
        script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(data.apiKey)}`;
        script.async = true;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
      return Boolean(window.google && window.google.maps);
    } catch {
      return false;
    }
  }

  function makePinIcon(colorHex) {
    if (!window.google?.maps?.SymbolPath) return undefined;
    return {
      path: window.google.maps.SymbolPath.CIRCLE,
      scale: 9,
      fillColor: colorHex,
      fillOpacity: 0.95,
      strokeColor: '#ffffff',
      strokeWeight: 2
    };
  }

  function renderMapPins(payload) {
    const mapEl = document.getElementById('discoveryMap');
    if (!mapEl) return;

    const pins = [];
    const { record, artist, members } = payload;

    if (record.recording_latitude != null && record.recording_longitude != null) {
      pins.push({
        key: 'studio',
        lat: Number(record.recording_latitude),
        lng: Number(record.recording_longitude),
        color: '#8e44ad',
        badgeClass: 'recording',
        badge: 'Recorded Here',
        title: record.recording_studio || record.recording_city || 'Recording Studio',
        meta: [record.recording_city, record.recording_country].filter(Boolean).join(', ')
      });
    }

    if (artist?.latitude != null && artist?.longitude != null) {
      pins.push({
        key: 'origin',
        lat: Number(artist.latitude),
        lng: Number(artist.longitude),
        color: '#2ecc71',
        badgeClass: 'formation',
        badge: 'Band Origin',
        title: artist.name,
        meta: [artist.birth_place, artist.formed_year ? `Formed ${artist.formed_year}` : null].filter(Boolean).join(' · ')
      });
    }

    (members || []).forEach((m, idx) => {
      if (m.latitude != null && m.longitude != null) {
        pins.push({
          key: `member-${idx}`,
          memberIdx: idx,
          lat: Number(m.latitude),
          lng: Number(m.longitude),
          color: '#3498db',
          badgeClass: 'member',
          badge: 'Band Member',
          title: m.name,
          meta: [
            m.instrument ? `🎸 ${m.instrument}` : null,
            m.birth_place ? `📍 Born: ${m.birth_place}` : null,
            m.birth_date ? `🎂 ${m.birth_date}` : null
          ].filter(Boolean).join('<br>')
        });
      }
    });

    if (record.discovery_latitude != null && record.discovery_longitude != null) {
      pins.push({
        key: 'found',
        lat: Number(record.discovery_latitude),
        lng: Number(record.discovery_longitude),
        color: '#f39c12',
        badgeClass: 'found',
        badge: 'Your Collection Pin',
        title: record.discovery_label || record.album,
        meta: 'Saved location on your record'
      });
    }

    if (!pins.length) {
      mapEl.innerHTML = `
        <div class="d-flex flex-column align-items-center justify-content-center h-100 text-muted p-3 text-center">
          <i class="bi-geo-alt" style="font-size: 2.2rem;"></i>
          <p class="mt-2 mb-0">No geocoded studio or member locations yet. Click <strong>Enrich / Refresh</strong> above to fetch them.</p>
        </div>
      `;
      return;
    }

    ensureGoogleMapsLoaded().then((ok) => {
      if (!ok) {
        mapEl.innerHTML = `
          <div class="p-3 text-muted small">
            <strong>Map unavailable (no Google Maps API key).</strong> Locations found:
            <ul class="mt-2 mb-0">${pins.map((p) => `<li><strong>${esc(p.badge)}:</strong> ${esc(p.title)} (${p.lat.toFixed(3)}, ${p.lng.toFixed(3)})</li>`).join('')}</ul>
          </div>
        `;
        return;
      }

      activeMarkers.forEach((m) => m.setMap(null));
      activeMarkers = [];
      const bounds = new window.google.maps.LatLngBounds();

      mapInstance = new window.google.maps.Map(mapEl, {
        center: { lat: pins[0].lat, lng: pins[0].lng },
        zoom: 4,
        mapTypeControl: false,
        streetViewControl: false
      });
      activeInfoWindow = new window.google.maps.InfoWindow();

      const markerByKey = new Map();
      pins.forEach((p) => {
        const pos = { lat: p.lat, lng: p.lng };
        bounds.extend(pos);
        const marker = new window.google.maps.Marker({
          position: pos,
          map: mapInstance,
          title: p.title,
          icon: makePinIcon(p.color)
        });
        const html = `
          <div class="discovery-infowindow">
            <span class="discovery-badge ${p.badgeClass}">${esc(p.badge)}</span>
            <div style="font-weight:700; margin-top:4px;">${esc(p.title)}</div>
            <div style="font-size:0.82rem; color:#4a5568; margin-top:4px;">${p.meta || ''}</div>
          </div>
        `;
        marker.addListener('click', () => {
          activeInfoWindow.setContent(html);
          activeInfoWindow.open(mapInstance, marker);
          if (p.memberIdx != null) highlightMemberCard(p.memberIdx);
        });
        activeMarkers.push(marker);
        markerByKey.set(p.key, { marker, html });
      });

      if (pins.length > 1) {
        mapInstance.fitBounds(bounds, 48);
      } else {
        mapInstance.setZoom(9);
      }

      document.querySelectorAll('.discovery-member-card[data-member-idx]').forEach((card) => {
        card.addEventListener('click', () => {
          const idx = card.getAttribute('data-member-idx');
          highlightMemberCard(Number(idx));
          const entry = markerByKey.get(`member-${idx}`);
          if (entry && mapInstance) {
            mapInstance.panTo(entry.marker.getPosition());
            mapInstance.setZoom(7);
            activeInfoWindow.setContent(entry.html);
            activeInfoWindow.open(mapInstance, entry.marker);
          }
        });
      });
    });
  }

  function highlightMemberCard(idx) {
    document.querySelectorAll('.discovery-member-card').forEach((el) => {
      el.classList.toggle('active', Number(el.getAttribute('data-member-idx')) === idx);
    });
  }

  function formatDuration(ms) {
    if (!ms || !Number.isFinite(Number(ms))) return '';
    const totalSec = Math.round(Number(ms) / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  async function renderDiscoveryPayload(payload) {
    const body = document.getElementById('albumDiscoveryBody');
    const { record, artist, members } = payload;

    const studioLine = [record.recording_studio, record.recording_city, record.recording_country]
      .filter(Boolean)
      .join(', ');

    const producers = (record.producers || []).join(', ');
    const tracks = record.tracklist || [];

    body.innerHTML = `
      <div class="discovery-album-banner">
        ${record.cover_url ? `<img class="discovery-cover" src="${esc(record.cover_url)}" alt="${esc(record.album)}">` : ''}
        <div style="flex:1; min-width: 220px;">
          <h4 class="mb-1">${esc(record.album)}</h4>
          <div class="text-muted mb-2">
            <strong>${esc(record.artist)}</strong>
            ${record.release_date || record.year ? ` · ${esc(record.release_date || record.year)}` : ''}
            ${record.label ? ` · ${esc(record.label)}` : ''}
          </div>
          ${studioLine ? `<div class="mb-1"><span class="discovery-badge recording"><i class="bi-mic-fill"></i> Recorded at</span> <strong>${esc(studioLine)}</strong></div>` : ''}
          ${artist?.birth_place ? `<div class="mb-1"><span class="discovery-badge formation"><i class="bi-geo-alt-fill"></i> Origin</span> ${esc(artist.birth_place)}${artist.formed_year ? ` (${esc(artist.formed_year)})` : ''}</div>` : ''}
          ${producers ? `<div class="small text-muted mt-1"><strong>Producers / Engineers:</strong> ${esc(producers)}</div>` : ''}
          ${record.enriched_summary ? `<p class="small mt-2 mb-1" style="line-height:1.45;">${esc(record.enriched_summary)}</p>` : ''}
          <div class="mt-2 d-flex flex-wrap" style="gap: 8px;">
            ${record.wikipedia_url ? `<a class="btn btn-xs btn-sm btn-outline-secondary" href="${esc(record.wikipedia_url)}" target="_blank" rel="noopener"><i class="bi-book"></i> Album Wikipedia</a>` : ''}
            ${artist?.wikipedia_url ? `<a class="btn btn-xs btn-sm btn-outline-secondary" href="${esc(artist.wikipedia_url)}" target="_blank" rel="noopener"><i class="bi-person-badge"></i> Artist Wikipedia</a>` : ''}
          </div>
        </div>
      </div>

      <div class="row">
        <div class="col-lg-6 mb-3">
          <h6 class="font-weight-bold mb-2"><i class="bi-map"></i> Origin, Birthplaces & Recording Studio Map</h6>
          <div id="discoveryMap" class="discovery-map-box"></div>
          <div class="discovery-legend">
            <span><i class="discovery-legend-dot" style="background:#8e44ad;"></i>Studio</span>
            <span><i class="discovery-legend-dot" style="background:#2ecc71;"></i>Band Origin</span>
            <span><i class="discovery-legend-dot" style="background:#3498db;"></i>Member Birthplace</span>
            <span><i class="discovery-legend-dot" style="background:#f39c12;"></i>Collection Pin</span>
          </div>
        </div>

        <div class="col-lg-6 mb-3">
          <h6 class="font-weight-bold mb-2"><i class="bi-people"></i> Band Members (${(members || []).length}) <small class="text-muted font-weight-normal">(click to focus map)</small></h6>
          ${(members || []).length ? `
            <div class="row" style="max-height: 390px; overflow-y: auto;">
              ${members.map((m, idx) => `
                <div class="col-sm-6 mb-2">
                  <div class="discovery-member-card" data-member-idx="${idx}">
                    <div class="font-weight-bold">${esc(m.name)}</div>
                    ${m.instrument ? `<div class="small text-primary mt-1"><i class="bi-music-note-beamed"></i> ${esc(m.instrument)}</div>` : ''}
                    <div class="small text-muted mt-1">
                      ${m.birth_place ? `<i class="bi-geo-alt"></i> ${esc(m.birth_place)}` : 'Birthplace unknown'}
                      ${m.birth_date ? ` · b. ${esc(m.birth_date)}` : ''}
                    </div>
                    ${(m.begin_year || m.end_year) ? `<div class="small text-muted">${esc(m.begin_year || '?')}–${esc(m.end_year || 'present')}</div>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="alert alert-light border small">
              No band members stored yet. Click <strong>Enrich / Refresh</strong> above to pull lineup, instruments, and birthplaces from MusicBrainz.
            </div>
          `}
        </div>
      </div>

      ${tracks.length ? `
        <details class="mt-2">
          <summary class="font-weight-bold" style="cursor:pointer;">Tracklist (${tracks.length} tracks)</summary>
          <ol class="small mt-2 mb-0">
            ${tracks.map((t) => `<li>${esc(t.title)} ${t.lengthMs ? `<span class="text-muted">(${formatDuration(t.lengthMs)})</span>` : ''}</li>`).join('')}
          </ol>
        </details>
      ` : ''}
    `;

    renderMapPins(payload);
  }

  window.openAlbumDiscovery = async function openAlbumDiscovery(albumId) {
    ensureStylesAndModal();
    currentRecordId = albumId;
    const body = document.getElementById('albumDiscoveryBody');
    body.innerHTML = '<div class="text-center py-4"><span class="spinner-border text-primary"></span><p class="mt-2 text-muted">Loading band & recording discovery...</p></div>';
    if (window.jQuery) {
      window.jQuery(`#${MODAL_ID}`).modal('show');
    }

    try {
      const res = await fetch(`/api/collection/${albumId}/discovery`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to load discovery data');
      await renderDiscoveryPayload(data);
    } catch (err) {
      body.innerHTML = `<div class="alert alert-danger">${esc(err.message)}</div>`;
    }
  };
})();
