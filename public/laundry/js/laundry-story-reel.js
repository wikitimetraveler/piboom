/**
 * Savy's Spin City highlight reel
 * Development work by David Lane
 */
(function () {
  'use strict';

  const REEL_URLS = ['/data/laundry-story-reel.json', '/laundry/data/laundry-story-reel.json'];
  const GAP_MS = 280;
  const state = {
    ready: false,
    running: false,
    scenes: [],
    config: null,
    index: 0,
    token: 0,
  };

  function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function narrateOn() {
    return document.getElementById('scStoryNarrate')?.checked !== false;
  }

  function setOverlay(scene) {
    const root = document.getElementById('scStoryOverlay');
    if (!root) return;
    if (!scene) {
      root.hidden = true;
      root.setAttribute('aria-hidden', 'true');
      return;
    }
    const kicker = document.getElementById('scStoryKicker');
    const title = document.getElementById('scStoryTitle');
    const copy = document.getElementById('scStoryCopy');
    const progress = document.getElementById('scStoryProgress');
    if (kicker) kicker.textContent = scene.kicker || '';
    if (title) title.textContent = scene.title || '';
    if (copy) copy.textContent = scene.copy || '';
    if (progress) progress.textContent = `${state.index + 1} / ${state.scenes.length}`;
    root.hidden = false;
    root.setAttribute('aria-hidden', 'false');
  }

  function clearSpotlight() {
    document.querySelectorAll('.sc-story-spotlight').forEach((el) => {
      el.classList.remove('sc-story-spotlight');
    });
  }

  function resolveEl(selectorOrId) {
    if (!selectorOrId) return null;
    if (selectorOrId.startsWith('#') || selectorOrId.startsWith('.')) {
      return document.querySelector(selectorOrId);
    }
    return document.getElementById(selectorOrId);
  }

  function applySpotlight(scene) {
    clearSpotlight();
    const spot = resolveEl(scene.spotlight) || resolveEl(scene.anchor);
    if (spot) {
      spot.classList.add('sc-story-spotlight');
      spot.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function runAction(action) {
    if (action === 'spinHero') {
      document.getElementById('scHeroWasher')?.click();
    }
    if (action === 'flipFirstMachine') {
      const card = document.querySelector('#scMachineGrid .sc-card');
      if (card && !card.classList.contains('is-flipped')) card.click();
    }
    if (action === 'unflipCards') {
      document.querySelectorAll('.sc-card.is-flipped').forEach((card) => {
        card.classList.remove('is-flipped');
        card.setAttribute('aria-pressed', 'false');
      });
    }
  }

  function stopReel() {
    state.running = false;
    state.token += 1;
    setOverlay(null);
    clearSpotlight();
    if (typeof window.scStopMaeSpeak === 'function') window.scStopMaeSpeak();
    const play = document.getElementById('scStoryPlay');
    const stop = document.getElementById('scStoryStop');
    const status = document.getElementById('scStoryStatus');
    if (play) play.innerHTML = '<i class="bi bi-film"></i> Play highlight reel';
    if (stop) stop.hidden = true;
    if (status) status.hidden = true;
  }

  async function playScene(scene, token) {
    if (!state.running || token !== state.token) return;
    state.index = state.scenes.indexOf(scene);
    setOverlay(scene);
    applySpotlight(scene);
    runAction(scene.action);
    const status = document.getElementById('scStoryStatus');
    const statusText = document.getElementById('scStoryStatusText');
    if (status) status.hidden = false;
    if (statusText) statusText.textContent = `Playing ${state.index + 1}/${state.scenes.length}…`;
    if (narrateOn() && scene.narration && typeof window.scSpeakMae === 'function') {
      window.scSpeakMae(scene.narration);
    }
    await sleep(scene.durationMs || 5000);
  }

  async function runReel() {
    if (!state.scenes.length) return;
    state.running = true;
    const token = ++state.token;
    const play = document.getElementById('scStoryPlay');
    const stop = document.getElementById('scStoryStop');
    if (play) play.innerHTML = '<i class="bi bi-film"></i> Playing reel';
    if (stop) stop.hidden = false;
    for (let i = 0; i < state.scenes.length; i += 1) {
      if (!state.running || token !== state.token) break;
      await playScene(state.scenes[i], token);
      if (!state.running || token !== state.token) break;
      await sleep(GAP_MS);
    }
    if (token === state.token) stopReel();
  }

  async function loadConfig() {
    for (const url of REEL_URLS) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (Array.isArray(data.scenes) && data.scenes.length) {
          state.config = data;
          state.scenes = data.scenes;
          return;
        }
      } catch (err) {
        console.warn('Spin City reel fetch failed', url, err);
      }
    }
    const errEl = document.getElementById('scStoryError');
    if (errEl) {
      errEl.hidden = false;
      errEl.textContent = 'Highlight reel JSON is missing.';
    }
  }

  async function waitForFloor(timeoutMs = 10000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (document.querySelector('#scMachineGrid .sc-card')) return true;
      await sleep(120);
    }
    return Boolean(document.querySelector('#scMachineGrid .sc-card'));
  }

  async function init() {
    document.getElementById('scStoryPlay')?.addEventListener('click', () => {
      if (!state.running) runReel();
    });
    document.getElementById('scStoryStop')?.addEventListener('click', stopReel);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.running) stopReel();
    });
    await loadConfig();
    state.ready = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('reel') === '1' && state.scenes.length) {
      await waitForFloor();
      runReel();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
