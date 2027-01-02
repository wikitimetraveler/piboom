/**
 * Pure shared specifications and helpers for UV Velvet & Glass studio.
 * Kept as plain ES module JS so Jest unit tests can import it directly without a TS transform.
 */

const STYLE_BASE_LENGTH_IN = {
  spoon: 4.5,
  sherlock: 5.5,
  churchwarden: 10.5,
  billiard: 5.8,
  chillum: 4.0,
  steamroller: 7.5,
};

const STYLE_BASE_WEIGHT_G = {
  spoon: 52,
  sherlock: 74,
  churchwarden: 96,
  billiard: 46,
  chillum: 34,
  steamroller: 118,
};

const STYLE_LABELS = {
  spoon: 'Glass Spoon',
  sherlock: 'Sherlock',
  churchwarden: 'Churchwarden',
  billiard: 'Briar Billiard',
  chillum: 'Chillum Bat',
  steamroller: 'Steamroller',
};

const MATERIAL_DENSITY = {
  borosilicate: 1.0,
  uranium: 1.12,
  illuminati: 1.1,
  'heady-swirl': 1.24,
  briar: 0.68,
  ceramic: 1.32,
};

const MATERIAL_UV_BASE = {
  borosilicate: 2,
  uranium: 5,
  illuminati: 5,
  'heady-swirl': 4,
  briar: 1,
  ceramic: 2,
};

const MATERIAL_LABELS = {
  borosilicate: 'Fumed Borosilicate',
  uranium: 'UV Uranium Glass',
  illuminati: 'UV Illuminati Magenta',
  'heady-swirl': 'Heady Swirl Glass',
  briar: 'Carved Briar Wood',
  ceramic: 'Raku Ceramic',
};

/**
 * Compute craft specifications for a smoking pipe configuration.
 * @param {object} config
 */
export function computePipeSpecs(config = {}) {
  const style = STYLE_BASE_LENGTH_IN[config.style] ? config.style : 'spoon';
  const material = MATERIAL_DENSITY[config.material] ? config.material : 'borosilicate';
  const lengthScale = clampNum(config.length, 0.7, 1.5, 1.0);
  const bowlScale = clampNum(config.bowlSize, 0.7, 1.45, 1.0);
  const thicknessScale = clampNum(config.thickness, 0.7, 1.5, 1.0);
  const uvReactive = config.uvReactive !== false;

  const lengthInches = round1(STYLE_BASE_LENGTH_IN[style] * lengthScale);
  const lengthCm = round1(lengthInches * 2.54);
  const bowlDiameterMm = Math.round(18 + (bowlScale - 0.7) * 14);
  const rawWeight =
    STYLE_BASE_WEIGHT_G[style] *
    MATERIAL_DENSITY[material] *
    (0.45 + 0.55 * lengthScale) *
    (0.65 + 0.35 * bowlScale) *
    (0.6 + 0.4 * thicknessScale);
  const extraWeight =
    (config.mariaRings ? 6 : 0) +
    (config.horns ? 9 : 0) +
    (config.opalMarble ? 7 : 0);
  const weightGrams = Math.round(rawWeight + extraWeight);

  let uvRating = MATERIAL_UV_BASE[material];
  if (!uvReactive) {
    uvRating = 0;
  } else if (material === 'borosilicate' || material === 'ceramic' || material === 'briar') {
    uvRating = Math.min(5, uvRating + 1);
  }

  const uvLabels = [
    'Daylight Only',
    'Subtle Sheen',
    'Soft Edge Glow',
    'Bright Reactive',
    'High-Voltage UV',
    'Radioactive 365nm',
  ];
  const uvLabel = uvLabels[uvRating] || 'Daylight Only';
  const summary = `${STYLE_LABELS[style]} · ${MATERIAL_LABELS[material]} · ${lengthInches}" (${weightGrams}g)`;

  return {
    lengthInches,
    lengthCm,
    bowlDiameterMm,
    weightGrams,
    uvRating,
    uvLabel,
    summary,
  };
}

/**
 * Compute symmetry-expanded coordinates around a center point (cx, cy).
 * @param {number} x
 * @param {number} y
 * @param {number} cx
 * @param {number} cy
 * @param {'none'|'mirror-x'|'quad'|'radial-8'|'radial-12'} mode
 */
export function computeSymmetryPoints(x, y, cx, cy, mode = 'none') {
  const dx = x - cx;
  const dy = y - cy;

  if (mode === 'mirror-x') {
    return [
      { x, y },
      { x: cx - dx, y },
    ];
  }

  if (mode === 'quad') {
    return [
      { x: cx + dx, y: cy + dy },
      { x: cx - dx, y: cy + dy },
      { x: cx + dx, y: cy - dy },
      { x: cx - dx, y: cy - dy },
    ];
  }

  if (mode === 'radial-8' || mode === 'radial-12') {
    const count = mode === 'radial-8' ? 8 : 12;
    const pts = [];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      pts.push({
        x: cx + dx * cos - dy * sin,
        y: cy + dx * sin + dy * cos,
      });
    }
    return pts;
  }

  return [{ x, y }];
}

/**
 * Shift a hex color between matte day-glo pigment (uvIntensity = 0)
 * and vivid 365nm UV fluorescence (uvIntensity = 1).
 * @param {string} hex
 * @param {number} uvIntensity 0..1
 */
export function uvFluoresceHex(hex, uvIntensity = 1) {
  const parsed = parseHex(hex);
  const t = clampNum(uvIntensity, 0, 1, 1);

  if (t <= 0.001) {
    // Daylight: slightly deeper, richer physical ink on dark velvet
    const r = Math.round(parsed.r * 0.78 + 12);
    const g = Math.round(parsed.g * 0.78 + 10);
    const b = Math.round(parsed.b * 0.78 + 14);
    return toHex(r, g, b);
  }

  // UV fluorescence: lift luminance and push high-chroma channels toward neon pop
  const maxC = Math.max(parsed.r, parsed.g, parsed.b, 1);
  const lift = 1 + 0.28 * t;
  const r = clampByte(
    parsed.r * lift + (parsed.r >= maxC * 0.65 ? 26 * t : -10 * t) + 12 * t
  );
  const g = clampByte(
    parsed.g * lift + (parsed.g >= maxC * 0.65 ? 28 * t : -12 * t) + 8 * t
  );
  const b = clampByte(
    parsed.b * lift + (parsed.b >= maxC * 0.65 ? 32 * t : 4 * t) + 18 * t
  );

  return toHex(r, g, b);
}

/**
 * Validate a saved creation loaded from localStorage.
 * @param {unknown} raw
 */
export function validateSavedItem(raw) {
  if (!raw || typeof raw !== 'object') return false;
  const item = /** @type {Record<string, unknown>} */ (raw);
  if (typeof item.id !== 'string' || item.id.trim().length === 0) return false;
  if (item.kind !== 'poster' && item.kind !== 'pipe') return false;
  if (typeof item.name !== 'string' || item.name.trim().length === 0) return false;
  if (typeof item.thumbnail !== 'string' || !item.thumbnail.startsWith('data:image/')) {
    return false;
  }
  if (typeof item.createdAt !== 'number' || !Number.isFinite(item.createdAt)) return false;
  if (!item.config || typeof item.config !== 'object') return false;
  return true;
}

function clampNum(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function clampByte(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function parseHex(input) {
  if (typeof input !== 'string') return { r: 255, g: 0, b: 204 };
  let clean = input.trim().replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 255, g: 0, b: 204 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function toHex(r, g, b) {
  const h = (v) => clampByte(v).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}
