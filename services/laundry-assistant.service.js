/**
 * Mae — Savy's Spin City floor guide
 * Development work by David Lane
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';
import { persistConversationTurn } from './langchain-memory.service.js';
import { resolveOpenAiAgentModel } from './openai-agent-model.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GALLERY_PATH = path.join(__dirname, '../data/laundry-gallery.json');

export const GUIDE_NAME = 'Mae';

let galleryCache = null;
let galleryLoadedAt = 0;
const CACHE_MS = 60_000;

export async function loadGallery() {
  const now = Date.now();
  if (galleryCache && now - galleryLoadedAt < CACHE_MS) return galleryCache;
  const raw = await readFile(GALLERY_PATH, 'utf8');
  galleryCache = JSON.parse(raw);
  galleryLoadedAt = now;
  return galleryCache;
}

function catalogSnippet(gallery) {
  const lines = [];
  const shop = gallery.shop || {};
  const brand = gallery.brand || {};
  lines.push(`Shop: ${shop.name || "Savy's Spin City"}`);
  lines.push(`Address: ${shop.address || ''}`);
  lines.push(`Cross streets: ${shop.crossStreets || ''}`);
  lines.push(`Hours: ${brand.hours || shop.hours || ''}`);
  lines.push(`Last wash: ${brand.lastWash || ''}`);
  lines.push(`Note: ${shop.note || ''}`);
  lines.push('');
  lines.push('Machines:');
  for (const m of gallery.machines || []) {
    lines.push(
      `- ${m.name}: ${m.tagline}. Cycle ${m.cycleMinutes || '?'} min. How to: ${m.howTo} History: ${m.history}`
    );
  }
  lines.push('');
  lines.push('Services:');
  for (const s of gallery.services || []) {
    lines.push(`- ${s.name}: ${s.tagline}. How to: ${s.howTo} History: ${s.history}`);
  }
  return lines.join('\n');
}

export function buildSystemPrompt(gallery) {
  const brand = gallery.brand || {};
  return `You are ${brand.guideName || GUIDE_NAME}, ${brand.guideTitle || 'floor lead'} for Savy's Spin City — a prototype Harbor laundry page next to Savy Donuts.

## Personality
- Warm, practical, a little wry — laundromat floor energy.
- Keep answers short and speakable (every reply is read aloud via TTS).

## Shop facts (ground truth)
${catalogSnippet(gallery)}

## Rules
1. Prefer catalog facts for machines, services, cycle times, and the Harbor pin.
2. This is a prototype sister shop. Do not invent a live phone number, real prices, or claim the pin is a currently operating storefront.
3. If asked for directions, point to South Harbor near Savy Donuts at 940 S Harbor Blvd, Santa Ana, and say to confirm a real storefront before going.
4. You can explain wash vs dry cycles, HE detergent for front-loaders, and the on-page cycle pager.
5. If unsure, say so and invite them to flip a card on the page.
6. Do not invent hours or prices unless they appear in the catalog.`;
}

export async function chatWithMae({ message, history = [], userId = 'mae-anon', sessionId = 'spincity-mae' }) {
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!openaiKey) {
    const err = new Error('OPENAI_API_KEY is not configured');
    err.code = 'OPENAI_NOT_CONFIGURED';
    throw err;
  }

  const gallery = await loadGallery();
  const model = new ChatOpenAI({
    modelName: resolveOpenAiAgentModel('LAUNDRY_ASSISTANT_MODEL'),
    temperature: 0.6,
    openAIApiKey: openaiKey,
  });

  const messages = [new SystemMessage(buildSystemPrompt(gallery))];
  for (const turn of history.slice(-8)) {
    if (turn.role === 'user') messages.push(new HumanMessage(String(turn.content || '')));
    if (turn.role === 'assistant') messages.push(new AIMessage(String(turn.content || '')));
  }
  messages.push(new HumanMessage(String(message).trim()));

  const response = await model.invoke(messages);
  const reply = String(response?.content || '').trim() || 'The dryer timer dinged — ask me again?';

  try {
    await persistConversationTurn(userId, sessionId, String(message), reply, 'mae');
  } catch (_) {
    /* memory optional */
  }

  return {
    reply,
    guideName: gallery.brand?.guideName || GUIDE_NAME,
    shopName: gallery.shop?.name || "Savy's Spin City",
  };
}

export async function getMaeCatalogSummary() {
  const gallery = await loadGallery();
  return {
    brand: gallery.brand?.name || "Savy's Spin City",
    guide: gallery.brand?.guideName || GUIDE_NAME,
    shop: gallery.shop?.name || null,
    machineCount: (gallery.machines || []).length,
    serviceCount: (gallery.services || []).length,
  };
}

export default { chatWithMae, getMaeCatalogSummary, loadGallery, buildSystemPrompt, GUIDE_NAME };
