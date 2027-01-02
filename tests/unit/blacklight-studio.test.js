import fs from 'node:fs/promises';
import path from 'node:path';
import {
  computePipeSpecs,
  computeSymmetryPoints,
  uvFluoresceHex,
  validateSavedItem,
} from '../../apps/blacklight-studio/src/lib/studioSpecs.js';

const REPO_ROOT = process.cwd();

describe('blacklight-studio specs & wiring', () => {
  test('computePipeSpecs calculates realistic dimensions, weight, and UV rating', () => {
    const spoon = computePipeSpecs({
      style: 'spoon',
      material: 'uranium',
      length: 1.0,
      bowlSize: 1.0,
      thickness: 1.0,
      uvReactive: true,
      mariaRings: true,
      horns: false,
      opalMarble: true,
    });
    expect(spoon.lengthInches).toBe(4.5);
    expect(spoon.lengthCm).toBeCloseTo(11.4, 1);
    expect(spoon.weightGrams).toBeGreaterThan(50);
    expect(spoon.uvRating).toBe(5);
    expect(spoon.uvLabel).toBe('Radioactive 365nm');
    expect(spoon.summary).toMatch(/Glass Spoon/);

    const briar = computePipeSpecs({
      style: 'billiard',
      material: 'briar',
      length: 1.0,
      bowlSize: 1.0,
      thickness: 1.0,
      uvReactive: false,
    });
    expect(briar.uvRating).toBe(0);
    expect(briar.uvLabel).toBe('Daylight Only');
    expect(briar.weightGrams).toBeLessThan(spoon.weightGrams);

    const churchwarden = computePipeSpecs({
      style: 'churchwarden',
      material: 'illuminati',
      length: 1.2,
      bowlSize: 1.2,
      thickness: 1.1,
      uvReactive: true,
    });
    expect(churchwarden.lengthInches).toBeGreaterThan(12);
    expect(churchwarden.bowlDiameterMm).toBeGreaterThan(spoon.bowlDiameterMm);
  });

  test('computeSymmetryPoints expands strokes accurately for all modes', () => {
    const cx = 450;
    const cy = 600;
    expect(computeSymmetryPoints(500, 620, cx, cy, 'none')).toEqual([{ x: 500, y: 620 }]);

    const mirror = computeSymmetryPoints(500, 620, cx, cy, 'mirror-x');
    expect(mirror).toEqual([
      { x: 500, y: 620 },
      { x: 400, y: 620 },
    ]);

    const quad = computeSymmetryPoints(500, 620, cx, cy, 'quad');
    expect(quad).toHaveLength(4);
    expect(quad).toContainEqual({ x: 400, y: 580 });

    expect(computeSymmetryPoints(500, 620, cx, cy, 'radial-8')).toHaveLength(8);
    expect(computeSymmetryPoints(500, 620, cx, cy, 'radial-12')).toHaveLength(12);
  });

  test('uvFluoresceHex shifts colors brighter under UV than daylight', () => {
    const daylight = uvFluoresceHex('#aa22cc', 0);
    const uv = uvFluoresceHex('#aa22cc', 1);
    expect(daylight).toMatch(/^#[0-9a-f]{6}$/);
    expect(uv).toMatch(/^#[0-9a-f]{6}$/);
    expect(uv).not.toBe(daylight);
    const lum = (hex) =>
      parseInt(hex.slice(1, 3), 16) +
      parseInt(hex.slice(3, 5), 16) +
      parseInt(hex.slice(5, 7), 16);
    expect(lum(uv)).toBeGreaterThan(lum(daylight));
  });

  test('validateSavedItem accepts valid records and rejects malformed ones', () => {
    expect(
      validateSavedItem({
        id: 'poster-1',
        kind: 'poster',
        name: 'Cosmic Bloom',
        thumbnail: 'data:image/png;base64,abc',
        createdAt: Date.now(),
        config: {},
      })
    ).toBe(true);

    expect(validateSavedItem(null)).toBe(false);
    expect(validateSavedItem({ id: 'x', kind: 'bong', name: 'bad' })).toBe(false);
    expect(
      validateSavedItem({
        id: 'p-1',
        kind: 'pipe',
        name: 'Bad Thumb',
        thumbnail: 'https://evil.example/a.png',
        createdAt: Date.now(),
        config: {},
      })
    ).toBe(false);
  });

  test('built bundle, server route, and menu link are wired', async () => {
    const builtHtml = await fs.readFile(
      path.join(REPO_ROOT, 'public/blacklight-studio/index.html'),
      'utf8'
    );
    expect(builtHtml).toMatch(/\/blacklight-studio\/assets\//);

    const serverJs = await fs.readFile(path.join(REPO_ROOT, 'server.js'), 'utf8');
    expect(serverJs).toMatch(/\/blacklight-studio/);

    const menuJs = await fs.readFile(
      path.join(REPO_ROOT, 'public/shared/menu-config.js'),
      'utf8'
    );
    expect(menuJs).toMatch(/\/blacklight-studio\//);

    const homeHtml = await fs.readFile(
      path.join(REPO_ROOT, 'public/index.html'),
      'utf8'
    );
    expect(homeHtml).toMatch(/\/blacklight-studio\//);

    const searchIndexJs = await fs.readFile(
      path.join(REPO_ROOT, 'public/shared/tool-search-index.js'),
      'utf8'
    );
    expect(searchIndexJs).toMatch(/\/blacklight-studio\//);
  });
});
