/**
 * Mae AI chat widget for Savy's Spin City
 * Development work by David Lane
 */
import AIChatWidget from '/shared/ai-chat-widget.js';

const MAE_TTS_VOICE = 'en-US-Neural2-F';
const MAE_TTS_OPTS = {
  preferFemale: true,
  gender: 'female',
  pitch: 1.5,
  speakingRate: 1.02,
};

function forSpeech(text) {
  return String(text || '')
    .replace(/[*_`#~>]/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 800);
}

function speakMae(text) {
  const clean = forSpeech(text);
  if (!clean) return;
  if (typeof window.scSpeakMae === 'function') {
    window.scSpeakMae(clean);
    return;
  }
  if (typeof window.speakWithGoogle === 'function') {
    window.speakWithGoogle(clean, MAE_TTS_VOICE, MAE_TTS_OPTS);
  }
}

function openMae(prefillMessage) {
  if (!window.aiChatWidget) return;
  if (typeof window.aiChatWidget.open === 'function') window.aiChatWidget.open();
  else if (typeof window.aiChatWidget.toggle === 'function') window.aiChatWidget.toggle();
  const msg = String(prefillMessage || '').trim();
  if (msg && typeof window.aiChatWidget.sendMessage === 'function') {
    window.setTimeout(() => window.aiChatWidget.sendMessage(msg), 180);
  }
}

function initMaeChat() {
  window.aiChatWidget = new AIChatWidget({
    apiEndpoint: '/api/laundry/assistant/chat',
    userId: 'spincity-guest',
    sessionId: 'spincity-mae',
    title: 'Mae',
    buttonTitle: 'Ask Mae',
    inputPlaceholder: 'Ask Mae about cycles, hours, or the Harbor pin…',
    welcomeHtml: `
      <img src="/laundry/assets/mae-portrait.svg" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover;margin-bottom:8px;border:2px solid #f0b429"/>
      <p>Hey — I'm <strong>Mae</strong>, floor lead at Savy's Spin City. Ask me about a cycle, a service, or the Harbor pin.</p>
      <small class="text-muted">Try: "How long is a front-load?" or "Where is Spin City?"</small>`,
    onMessageReceived: (response) => {
      speakMae(response);
    },
  });

  const style = document.createElement('style');
  style.textContent = `
    body.sc-page .ai-chat-button {
      background: linear-gradient(135deg, #7ad0c4, #1b8a8a) !important;
      bottom: 24px;
      right: 24px;
      z-index: 1200;
    }
    body.sc-page .ai-chat-header {
      background: linear-gradient(135deg, #123844, #07161c) !important;
    }
    body.sc-page .ai-chat-send-btn {
      background: #1b8a8a !important;
    }
  `;
  document.head.appendChild(style);

  document.getElementById('scAskMae')?.addEventListener('click', () => openMae());
  window.SpinCityAskMae = (message) => openMae(message);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMaeChat);
} else {
  initMaeChat();
}
