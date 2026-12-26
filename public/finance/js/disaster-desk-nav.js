/**
 * Shared Disaster Desk navigation bar (Bootstrap 5 + vanilla JS).
 * Renders consistent links across all disaster pages and marks login-gated
 * destinations (Policy Desk, Pipeline) with a lock hint so public Open Lender
 * Suite visitors know sign-in is required.
 *
 * Usage:
 *   <div class="du-hero-actions d-flex flex-wrap gap-2 align-items-center"
 *        data-disaster-desk-nav
 *        data-current="unified"
 *        data-btn-class="btn btn-outline-light btn-sm"
 *        aria-label="Disaster desk pages">
 *     <!-- Optional page-specific buttons stay after the nav links -->
 *   </div>
 *
 * Development work by David Lane
 */
(function (global) {
  'use strict';

  const DESK_LINKS = [
    {
      id: 'unified',
      label: 'Unified Disasters',
      href: '/finance/disasters-unified.html',
      icon: 'bi-arrow-left',
      title: 'Unified Disasters 90-day multi-hazard desk',
      requiresLogin: false,
    },
    {
      id: 'hurricanes',
      label: 'Hurricanes',
      href: '/finance/disasters-hurricanes.html',
      icon: 'bi-hurricane',
      title: 'NHC Hurricane Tracker, cone & Governor SoE windows',
      requiresLogin: false,
    },
    {
      id: 'governor',
      label: 'Governor declarations',
      href: '/finance/disasters-governor-declarations.html',
      icon: 'bi-megaphone',
      title: 'Editable governor SoE and live OpenFEMA DR/EM/FM list (sign-in required to edit)',
      requiresLogin: false,
    },
    {
      id: 'policy',
      label: 'Policy Desk',
      href: '/finance/disaster-policy/',
      icon: 'bi-clipboard2-check',
      title: 'Credit Admin Declared / Pending policy desk (Sign-in required)',
      requiresLogin: true,
    },
    {
      id: 'webcams',
      label: 'Webcams',
      href: '/finance/disasters-webcams.html',
      icon: 'bi-camera-video',
      title: 'National hazard webcams catalog',
      requiresLogin: false,
    },
    {
      id: 'proximity',
      label: 'Proximity map',
      href: '/finance/disasters-encompass-map.html',
      icon: 'bi-geo-alt',
      title: 'Fullscreen Google map · live proximity sample loan pins',
      requiresLogin: false,
    },
    {
      id: 'graph',
      label: 'Impact Graph',
      href: '/disaster-impact-graph.html',
      icon: 'bi-diagram-3',
      title: 'Persisted graph NEAR — as-of reseed, not live /near',
      requiresLogin: false,
    },
    {
      id: 'pipeline',
      label: 'Pipeline',
      href: '/finance/pipeline-risk-dashboard.html',
      icon: 'bi-bar-chart',
      title: 'Loan pipeline FEMA ops triage — not a loss probability (Sign-in required)',
      requiresLogin: true,
    },
  ];

  function detectCurrentPage() {
    const p = String((global.location && global.location.pathname) || '').toLowerCase();
    if (p.includes('disasters-unified')) return 'unified';
    if (p.includes('disasters-hurricanes')) return 'hurricanes';
    if (p.includes('disasters-governor-declarations')) return 'governor';
    if (p.includes('disaster-policy')) return 'policy';
    if (p.includes('disasters-webcams')) return 'webcams';
    if (p.includes('disasters-encompass-map')) return 'proximity';
    if (p.includes('disaster-impact-graph')) return 'graph';
    if (p.includes('pipeline-risk-dashboard')) return 'pipeline';
    return '';
  }

  function renderDeskNav(container) {
    if (!container || container.dataset.disasterDeskNavRendered === '1') return;
    const current = (container.dataset.current || detectCurrentPage()).toLowerCase();
    const btnClass = container.dataset.btnClass || 'btn btn-outline-light btn-sm';
    const backLinkId = container.dataset.backLinkId || '';

    const frag = document.createDocumentFragment();
    for (const item of DESK_LINKS) {
      if (item.id === current) continue;
      const a = document.createElement('a');
      a.className = btnClass;
      a.href = item.href;
      a.title = item.title;
      a.dataset.deskNavId = item.id;
      if (item.id === 'unified' && backLinkId) {
        a.id = backLinkId;
      }
      if (item.requiresLogin) {
        a.dataset.requiresLogin = 'true';
        a.setAttribute('aria-label', `${item.label} (sign-in required)`);
      }

      const icon = document.createElement('i');
      icon.className = `${item.icon} me-1`;
      icon.setAttribute('aria-hidden', 'true');
      a.appendChild(icon);
      a.appendChild(document.createTextNode(item.label));

      if (item.requiresLogin) {
        const lock = document.createElement('i');
        lock.className = 'bi-lock-fill ms-1 opacity-75';
        lock.style.fontSize = '0.72em';
        lock.setAttribute('aria-hidden', 'true');
        a.appendChild(lock);
      }

      frag.appendChild(a);
    }

    container.insertBefore(frag, container.firstChild);
    container.dataset.disasterDeskNavRendered = '1';
  }

  function initAll() {
    const nodes = document.querySelectorAll('[data-disaster-desk-nav]');
    nodes.forEach(renderDeskNav);
  }

  global.DisasterDeskNav = { DESK_LINKS, renderDeskNav, initAll };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAll);
    } else {
      initAll();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
