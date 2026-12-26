/**
 * Savy's Spin City cycle pager — demo timer + page buzz
 * Development work by David Lane
 */
(function () {
  'use strict';

  let timerId = 0;
  let remaining = 35 * 60;
  let running = false;

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function formatClock(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${pad(m)}:${pad(s)}`;
  }

  function setStatus(text) {
    const el = document.getElementById('scPagerStatus');
    if (el) el.textContent = text;
  }

  function renderClock() {
    const clock = document.getElementById('scPagerClock');
    if (clock) clock.textContent = formatClock(Math.max(0, remaining));
  }

  function selectedMachine() {
    const select = document.getElementById('scPagerMachine');
    const id = select?.value;
    return window.SpinCityCatalog?.byId?.[id] || null;
  }

  function fillMachines() {
    const select = document.getElementById('scPagerMachine');
    const minutes = document.getElementById('scPagerMinutes');
    const machines = window.SpinCityCatalog?.machines || [];
    if (!select) return;
    select.innerHTML = machines
      .map((m) => `<option value="${m.id}">${m.name} · ${m.cycleMinutes || 35} min</option>`)
      .join('');
    const first = machines[0];
    if (first && minutes) minutes.value = String(first.cycleMinutes || 35);
    remaining = Number(minutes?.value || 35) * 60;
    renderClock();
  }

  function stopTimer(message) {
    running = false;
    if (timerId) {
      window.clearInterval(timerId);
      timerId = 0;
    }
    if (message) setStatus(message);
  }

  function notifyDone(machineName) {
    const done = document.getElementById('scPagerDone');
    if (done) done.hidden = false;
    setStatus(`${machineName || 'Cycle'} is done — come fold.`);
    if (typeof window.scSpeakMae === 'function') {
      window.scSpeakMae(`${machineName || 'Your cycle'} is done. Come back to the floor and fold.`);
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification("Savy's Spin City", {
          body: `${machineName || 'Your cycle'} is done. Clothes are ready.`,
        });
      } catch (_) {
        /* ignore */
      }
    }
    document.getElementById('scPager')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function startTimer() {
    const minutesInput = document.getElementById('scPagerMinutes');
    const machine = selectedMachine();
    const minutes = Math.max(1, Math.min(90, Number(minutesInput?.value) || machine?.cycleMinutes || 35));
    if (minutesInput) minutesInput.value = String(minutes);
    remaining = minutes * 60;
    running = true;
    const done = document.getElementById('scPagerDone');
    if (done) done.hidden = true;
    renderClock();
    setStatus(`${machine?.name || 'Cycle'} running · ${minutes} minute demo timer.`);

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    if (timerId) window.clearInterval(timerId);
    timerId = window.setInterval(() => {
      if (!running) return;
      remaining -= 1;
      renderClock();
      if (remaining <= 0) {
        stopTimer();
        notifyDone(machine?.name);
      }
    }, 1000);
  }

  function bind() {
    document.getElementById('scPagerMachine')?.addEventListener('change', () => {
      if (running) return;
      const machine = selectedMachine();
      const minutes = document.getElementById('scPagerMinutes');
      if (machine && minutes) minutes.value = String(machine.cycleMinutes || 35);
      remaining = Number(minutes?.value || 35) * 60;
      renderClock();
    });
    document.getElementById('scPagerStart')?.addEventListener('click', startTimer);
    document.getElementById('scPagerStop')?.addEventListener('click', () => {
      stopTimer('Stopped · start again when the next load goes in.');
    });
  }

  function init() {
    bind();
    if (window.SpinCityCatalog?.machines?.length) fillMachines();
    window.addEventListener('spincity-catalog-ready', fillMachines);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
