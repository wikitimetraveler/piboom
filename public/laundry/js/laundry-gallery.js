/**
 * Savy's Spin City gallery — machines, services, flip cards, Mae guide
 * Development work by David Lane
 */
(function () {
  'use strict';

  const DATA_URL = '/data/laundry-gallery.json';
  const MAE_TTS_VOICE = 'en-US-Neural2-F';
  const MAE_TTS_OPTS = {
    preferFemale: true,
    gender: 'female',
    pitch: 1.5,
    speakingRate: 1.02,
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function speak(text) {
    if (!text) return;
    if (typeof window.ensureAudioUnlock === 'function') window.ensureAudioUnlock();
    if (typeof window.primeSpeechSynthesis === 'function') window.primeSpeechSynthesis();
    if (typeof window.speakWithGoogle === 'function') {
      window.speakWithGoogle(text, MAE_TTS_VOICE, MAE_TTS_OPTS);
      return;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.02;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    }
  }

  function stopSpeak() {
    if (typeof window.stopSpeaking === 'function') window.stopSpeaking();
    else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  window.scSpeakMae = speak;
  window.scStopMaeSpeak = stopSpeak;

  function machineSvg(item) {
    const v = item.visual || {};
    const body = v.body || '#d7eef5';
    const door = v.door || '#1b6f86';
    const accent = v.accent || '#f0b429';
    const drum = v.drum || '#8ec8d8';
    const isDryer = item.kind === 'dryer';
    return `<svg class="sc-machine-svg" viewBox="0 0 160 180" aria-hidden="true">
      <rect x="18" y="12" width="124" height="156" rx="16" fill="${esc(body)}" stroke="${esc(door)}" stroke-width="4"/>
      <rect x="30" y="24" width="100" height="14" rx="7" fill="${esc(door)}"/>
      <circle cx="118" cy="31" r="4" fill="${esc(accent)}"/>
      <circle cx="80" cy="104" r="42" fill="${esc(door)}"/>
      <circle cx="80" cy="104" r="30" fill="${esc(drum)}"/>
      <circle cx="80" cy="104" r="8" fill="${esc(accent)}"/>
      ${isDryer ? `<path d="M62 104c8-10 28-10 36 0" fill="none" stroke="${esc(door)}" stroke-width="3"/>` : ''}
    </svg>`;
  }

  function serviceSvg(item) {
    const v = item.visual || {};
    return `<svg class="sc-machine-svg" viewBox="0 0 160 180" aria-hidden="true">
      <rect x="28" y="28" width="104" height="124" rx="18" fill="${esc(v.body || '#d7eef5')}" stroke="${esc(v.door || '#1b6f86')}" stroke-width="4"/>
      <rect x="46" y="52" width="68" height="12" rx="6" fill="${esc(v.accent || '#f0b429')}"/>
      <rect x="46" y="76" width="68" height="12" rx="6" fill="${esc(v.door || '#1b6f86')}" opacity="0.55"/>
      <rect x="46" y="100" width="48" height="12" rx="6" fill="${esc(v.door || '#1b6f86')}" opacity="0.35"/>
    </svg>`;
  }

  function originHtml(origin, id) {
    if (!origin || !origin.place) return '';
    return `
      <div class="sc-back-block">
        <h4>Where it began</h4>
        <p>${esc(origin.place)}${origin.year ? ` · ${esc(String(origin.year))}` : ''}</p>
        ${origin.note ? `<p>${esc(origin.note)}</p>` : ''}
        ${
          Number.isFinite(Number(origin.lat)) && Number.isFinite(Number(origin.lng))
            ? `<button type="button" class="sc-btn sc-btn-ghost sc-btn-sm sc-origin-jump" data-origin-id="${esc(id)}">Show on cycle map</button>`
            : ''
        }
      </div>`;
  }

  function cardHtml(item, kind) {
    const tags = (item.tags || [])
      .slice(0, 2)
      .map((t) => `<span class="sc-tag">${esc(t)}</span>`)
      .join('');
    const kicker = kind === 'service' ? 'Service' : item.kind === 'dryer' ? 'Dryer' : 'Washer';
    const art = kind === 'service' ? serviceSvg(item) : machineSvg(item);
    return `
      <article class="sc-card" data-id="${esc(item.id)}" data-kind="${esc(kind)}" tabindex="0" role="button" aria-pressed="false" aria-label="${esc(item.name)} — flip for cycle notes">
        <div class="sc-card-inner">
          <div class="sc-face sc-face--front">
            <div class="sc-machine-stage">${art}</div>
            <div class="sc-front-body">
              <p class="sc-card-kicker">${kicker}</p>
              <h3>${esc(item.name)}</h3>
              <p class="sc-tagline">${esc(item.tagline || '')}</p>
              ${item.priceNote ? `<p class="sc-price">${esc(item.priceNote)}</p>` : ''}
              <div class="sc-tags">${tags}</div>
              <p class="sc-flip-hint"><i class="bi bi-arrow-repeat"></i> Flip for cycle notes</p>
            </div>
          </div>
          <div class="sc-face sc-face--back">
            <div class="sc-back-scroll">
              <p class="sc-back-kicker">How to run it</p>
              <h3 class="sc-back-title">${esc(item.name)}</h3>
              <div class="sc-back-block">
                <h4>On the floor</h4>
                <p>${esc(item.howTo || '')}</p>
              </div>
              <div class="sc-back-block">
                <h4>History</h4>
                <p>${esc(item.history || '')}</p>
              </div>
              ${originHtml(item.origin, item.id)}
            </div>
            <div class="sc-back-actions">
              <button type="button" class="sc-btn sc-btn-sm sc-btn-soap sc-hear" data-hear="${esc(item.id)}">
                <i class="bi bi-soundwave"></i> Hear Mae
              </button>
              <button type="button" class="sc-btn sc-btn-sm sc-btn-ghost sc-open-story" data-story="${esc(item.id)}">
                <i class="bi bi-book-half"></i> Open story
              </button>
              <button type="button" class="sc-btn sc-btn-sm sc-btn-ghost sc-flip-back">
                <i class="bi bi-arrow-counterclockwise"></i> Flip back
              </button>
            </div>
          </div>
        </div>
      </article>`;
  }

  function setCardFlipped(card, flipped) {
    card.classList.toggle('is-flipped', flipped);
    card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
  }

  function openStorySheet(item) {
    const sheet = document.getElementById('scStorySheet');
    const title = document.getElementById('scStorySheetTitle');
    const body = document.getElementById('scStorySheetBody');
    if (!sheet || !body || !item) return;
    if (title) title.textContent = item.name || 'Cycle story';
    body.innerHTML = `
      <p>${esc(item.tagline || '')}</p>
      <h3>On the floor</h3>
      <p>${esc(item.howTo || '')}</p>
      <h3>History</h3>
      <p>${esc(item.history || '')}</p>`;
    sheet.hidden = false;
  }

  function closeStorySheet() {
    const sheet = document.getElementById('scStorySheet');
    if (sheet) sheet.hidden = true;
  }

  function bindCards(items, gridId) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    const byId = {};
    items.forEach((item) => {
      byId[item.id] = item;
    });

    grid.onclick = (e) => {
      const hear = e.target.closest('.sc-hear');
      if (hear) {
        e.stopPropagation();
        const item = byId[hear.getAttribute('data-hear')];
        speak(item?.avatarScript || item?.tagline || '');
        return;
      }
      const story = e.target.closest('.sc-open-story');
      if (story) {
        e.stopPropagation();
        openStorySheet(byId[story.getAttribute('data-story')]);
        return;
      }
      const jump = e.target.closest('.sc-origin-jump');
      if (jump) {
        e.stopPropagation();
        const id = jump.getAttribute('data-origin-id');
        document.getElementById('scOrigins')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.SpinCityOriginsMap?.focusPin(id);
        return;
      }
      if (e.target.closest('.sc-flip-back')) {
        e.stopPropagation();
        const card = e.target.closest('.sc-card');
        if (card) setCardFlipped(card, false);
        return;
      }
      if (e.target.closest('button')) return;
      const card = e.target.closest('.sc-card');
      if (!card) return;
      setCardFlipped(card, !card.classList.contains('is-flipped'));
    };

    grid.onkeydown = (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.sc-card');
      if (!card) return;
      e.preventDefault();
      setCardFlipped(card, !card.classList.contains('is-flipped'));
    };
  }

  function wireBubbles() {
    const host = document.getElementById('scBubbles');
    if (!host || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    host.innerHTML = Array.from({ length: 18 }, (_, i) => {
      const size = 8 + (i % 5) * 5;
      const left = (i * 17) % 100;
      const delay = (i % 7) * 0.8;
      const dur = 10 + (i % 6);
      return `<span style="width:${size}px;height:${size}px;left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s"></span>`;
    }).join('');
  }

  function bindGuide(brand) {
    const nameEl = document.getElementById('scGuideName');
    const titleEl = document.getElementById('scGuideTitle');
    const portrait = document.getElementById('scGuidePortrait');
    const statusEl = document.getElementById('scGuideStatus');
    if (nameEl) nameEl.textContent = brand.guideName || 'Mae';
    if (titleEl) titleEl.textContent = brand.guideTitle || 'Floor lead';
    if (portrait && brand.guidePortrait) portrait.src = brand.guidePortrait;

    document.getElementById('scMeetMae')?.addEventListener('click', () => {
      if (statusEl) statusEl.textContent = 'Mae is talking…';
      speak(brand.welcomeScript || '');
      window.setTimeout(() => {
        if (statusEl) statusEl.textContent = 'Welcome done · try Play reel for the floor tour.';
      }, Math.min(12000, (brand.welcomeScript || '').length * 50));
    });
    document.getElementById('scStopMae')?.addEventListener('click', () => {
      stopSpeak();
      if (statusEl) statusEl.textContent = 'Stopped · Hear welcome or Play reel.';
    });
  }

  async function init() {
    wireBubbles();
    const yearEl = document.getElementById('scFooterYear');
    if (yearEl) yearEl.textContent = `© ${new Date().getFullYear()}`;

    document.getElementById('scHeroWasher')?.addEventListener('click', () => {
      const washer = document.getElementById('scHeroWasher');
      washer?.classList.add('is-fast');
      window.setTimeout(() => washer?.classList.remove('is-fast'), 2400);
    });

    document.getElementById('scStorySheetClose')?.addEventListener('click', closeStorySheet);
    document.getElementById('scStorySheetBackdrop')?.addEventListener('click', closeStorySheet);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeStorySheet();
    });

    const machineGrid = document.getElementById('scMachineGrid');
    const serviceGrid = document.getElementById('scServiceGrid');
    const loading = document.getElementById('scLoading');

    try {
      const res = await fetch(DATA_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const brand = data.brand || {};
      const machines = Array.isArray(data.machines) ? data.machines : [];
      const services = Array.isArray(data.services) ? data.services : [];

      const heroLine = document.getElementById('scHeroLine');
      if (heroLine) heroLine.textContent = brand.tagline || heroLine.textContent;
      const hoursValue = document.getElementById('scHoursValue');
      if (hoursValue && brand.hours) hoursValue.textContent = brand.hours;
      const hoursNote = document.getElementById('scHoursNote');
      if (hoursNote && brand.lastWash) hoursNote.textContent = `Last wash ${brand.lastWash} · prototype clock`;
      bindGuide(brand);

      if (data.shop && window.SpinCityShopMap?.initMap) {
        window.SpinCityShopMap.initMap(data.shop);
      }
      if (window.SpinCityShopMap?.initOriginsMap) {
        window.SpinCityShopMap.initOriginsMap(machines);
      }

      if (loading) loading.hidden = true;

      const byId = {};
      machines.forEach((m) => {
        byId[m.id] = { ...m, cardKind: 'machine' };
      });
      services.forEach((s) => {
        byId[s.id] = { ...s, cardKind: 'service' };
      });
      window.SpinCityCatalog = { machines, services, byId, shop: data.shop || null, brand };
      window.dispatchEvent(new CustomEvent('spincity-catalog-ready'));

      if (machineGrid) {
        machineGrid.innerHTML = machines.length
          ? machines.map((m) => cardHtml(m, 'machine')).join('')
          : '<p>The floor is empty right now — refresh in a moment.</p>';
        bindCards(machines, 'scMachineGrid');
      }
      if (serviceGrid) {
        serviceGrid.innerHTML = services.length
          ? services.map((s) => cardHtml(s, 'service')).join('')
          : '<p>Services coming soon.</p>';
        bindCards(services, 'scServiceGrid');
      }
    } catch (err) {
      if (loading) loading.textContent = 'Couldn’t load the floor catalog. Refresh in a moment.';
      console.warn('Spin City catalog failed', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
