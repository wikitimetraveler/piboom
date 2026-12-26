/**
 * Development work by David Lane
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { buildSystemPrompt, GUIDE_NAME } from '../../services/laundry-assistant.service.js';

describe('laundry-assistant.service', () => {
  test('guide name is Mae', () => {
    expect(GUIDE_NAME).toBe('Mae');
  });

  test('buildSystemPrompt embeds machines, prototype pin, and no invented prices', async () => {
    const catalog = JSON.parse(await readFile(path.join(process.cwd(), 'data/laundry-gallery.json'), 'utf8'));
    const prompt = buildSystemPrompt(catalog);
    expect(prompt).toContain('Mae');
    expect(prompt).toContain("Savy's Spin City");
    expect(prompt).toContain('Front-load washer');
    expect(prompt).toContain('Wash and fold');
    expect(prompt).toContain('940 S Harbor');
    expect(prompt).toMatch(/prototype/i);
    expect(prompt).toMatch(/Do not invent hours or prices/i);
  });
});
