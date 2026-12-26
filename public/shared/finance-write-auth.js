/**
 * Lets a page find out whether this browser may change data, and ask for a password if not.
 * Pairs with the HttpOnly dc_finance_write cookie (lib/finance-session.js).
 *
 * Add data-auto-prompt to the script tag on pages that already require sign-in: people whose
 * sign-in predates the write cookie are asked once on load, before they start entering anything.
 *
 * Development work by David Lane
 */
(function (global) {
  'use strict';

  const script = document.currentScript;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(el);
    });
  }

  async function canWrite() {
    try {
      const res = await fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' });
      if (!res.ok) return false;
      return (await res.json()).canWrite === true;
    } catch (_) {
      return false;
    }
  }

  /** Opens the shared login popup, which reloads the page after a correct password. */
  async function signIn() {
    if (!global.DEMO_USERS) await loadScript('/shared/demo-users.js');
    if (typeof global.showLoginPopup !== 'function') await loadScript('/shared/user-login.js');
    global.showLoginPopup();
  }

  global.FinanceWriteAuth = { canWrite, signIn };

  if (script && script.hasAttribute('data-auto-prompt')) {
    global.addEventListener('load', async () => {
      // Signed-out visitors are already handled by finance-auth-guard.js.
      if (!localStorage.getItem('loggedInUserId') || (await canWrite())) return;
      signIn().catch((err) => console.error('Sign-in prompt failed', err));
    });
  }
})(window);
