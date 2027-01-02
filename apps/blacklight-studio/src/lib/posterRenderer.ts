import { computeSymmetryPoints, uvFluoresceHex } from './studioSpecs';
import type {
  BackgroundPattern,
  BorderKind,
  CenterpieceKind,
  PosterConfig,
  PosterPalette,
  PosterStamp,
  PosterStroke,
  StampKind,
} from '../types/studio';

export const POSTER_WIDTH = 900;
export const POSTER_HEIGHT = 1200;

let cachedFlockCanvas: HTMLCanvasElement | null = null;

function getVelvetFlockCanvas(): HTMLCanvasElement {
  if (cachedFlockCanvas) return cachedFlockCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const img = ctx.createImageData(c.width, c.height);
  const d = img.data;
  let seed = 133791;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < d.length; i += 4) {
    const v = rand();
    if (v > 0.72) {
      d[i] = 28;
      d[i + 1] = 10;
      d[i + 2] = 44;
      d[i + 3] = Math.round((v - 0.72) * 95);
    } else if (v < 0.22) {
      d[i] = 0;
      d[i + 1] = 0;
      d[i + 2] = 0;
      d[i + 3] = 42;
    } else {
      d[i + 3] = 0;
    }
  }
  ctx.putImageData(img, 0, 0);
  cachedFlockCanvas = c;
  return c;
}

function glowColors(palette: PosterPalette, uvAmount: number) {
  return {
    primary: uvFluoresceHex(palette.primary, uvAmount),
    secondary: uvFluoresceHex(palette.secondary, uvAmount),
    accent: uvFluoresceHex(palette.accent, uvAmount),
    highlight: uvFluoresceHex(palette.highlight, uvAmount),
    ink: uvFluoresceHex(palette.ink, uvAmount),
  };
}

function withNeonStroke(
  ctx: CanvasRenderingContext2D,
  color: string,
  width: number,
  uvAmount: number,
  velvetOutline = true
) {
  if (velvetOutline) {
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#05010a';
    ctx.lineWidth = width + 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (uvAmount > 0.05) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 18 * uvAmount + 4;
  }
  ctx.stroke();
  ctx.restore();
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  kind: BackgroundPattern,
  density: number,
  c: ReturnType<typeof glowColors>,
  uvAmount: number
) {
  const cx = POSTER_WIDTH / 2;
  const cy = POSTER_HEIGHT * 0.51;

  // Base velvet black
  const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 780);
  if (uvAmount > 0.05) {
    bgGrad.addColorStop(0, '#140626');
    bgGrad.addColorStop(0.55, '#07020f');
    bgGrad.addColorStop(1, '#030108');
  } else {
    bgGrad.addColorStop(0, '#1a1520');
    bgGrad.addColorStop(1, '#0d0b10');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  if (kind === 'sunburst') {
    const rays = Math.max(8, Math.min(36, Math.round(density)));
    const colors = [c.primary, c.secondary, c.accent, c.highlight];
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < rays; i += 1) {
      const a0 = (i / rays) * Math.PI * 2;
      const a1 = ((i + 0.58) / rays) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let s = 0; s <= 12; s += 1) {
        const t = s / 12;
        const r = t * 920;
        const wobble = Math.sin(t * Math.PI * 3 + i * 0.8) * 0.045;
        ctx.lineTo(Math.cos(a0 + wobble) * r, Math.sin(a0 + wobble) * r);
      }
      for (let s = 12; s >= 0; s -= 1) {
        const t = s / 12;
        const r = t * 920;
        const wobble = Math.sin(t * Math.PI * 3 + i * 0.8) * 0.045;
        ctx.lineTo(Math.cos(a1 + wobble) * r, Math.sin(a1 + wobble) * r);
      }
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.24 + 0.16 * uvAmount;
      ctx.fill();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#05010a';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (kind === 'tunnel') {
    const rings = Math.max(6, Math.min(26, Math.round(density)));
    const colors = [c.primary, c.secondary, c.accent, c.highlight];
    ctx.save();
    for (let i = rings; i >= 1; i -= 1) {
      const r = (i / rings) * 760;
      ctx.beginPath();
      const lobes = 12;
      for (let k = 0; k <= 120; k += 1) {
        const a = (k / 120) * Math.PI * 2;
        const rad = r + Math.sin(a * lobes + i * 0.5) * (10 + i * 0.9);
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad * 1.15;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#06020e' : colors[i % colors.length];
      ctx.globalAlpha = i % 2 === 0 ? 0.9 : 0.25 + 0.18 * uvAmount;
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = colors[i % colors.length];
      ctx.lineWidth = 3.2;
      if (uvAmount > 0.05) {
        ctx.shadowColor = colors[i % colors.length];
        ctx.shadowBlur = 12 * uvAmount;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
    return;
  }

  if (kind === 'lava') {
    const count = Math.max(5, Math.min(20, Math.round(density)));
    const colors = [c.primary, c.secondary, c.accent, c.highlight];
    ctx.save();
    for (let i = 0; i < count; i += 1) {
      const seed = i * 2.39996;
      const bx = cx + Math.cos(seed * 1.7) * (160 + (i % 4) * 85);
      const by = cy + Math.sin(seed * 1.3) * (240 + (i % 3) * 115);
      const br = 80 + (i % 5) * 34;
      const col = colors[i % colors.length];
      ctx.beginPath();
      for (let s = 0; s <= 48; s += 1) {
        const a = (s / 48) * Math.PI * 2;
        const rr =
          br *
          (1 +
            0.22 * Math.sin(a * 3 + seed) +
            0.12 * Math.cos(a * 5 - seed * 1.4));
        const px = bx + Math.cos(a) * rr;
        const py = by + Math.sin(a) * rr * 1.2;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const grad = ctx.createRadialGradient(bx - br * 0.25, by - br * 0.2, 8, bx, by, br * 1.3);
      grad.addColorStop(0, col);
      grad.addColorStop(1, '#080112');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.48 + 0.22 * uvAmount;
      ctx.fill();
      ctx.globalAlpha = 0.95;
      withNeonStroke(ctx, col, 4.5, uvAmount, true);
    }
    ctx.restore();
    return;
  }

  if (kind === 'nebula') {
    const colors = [c.primary, c.secondary, c.accent, c.highlight];
    ctx.save();
    for (let i = 0; i < 9; i += 1) {
      const x = 140 + ((i * 197) % 620);
      const y = 160 + ((i * 263) % 880);
      const r = 180 + (i % 4) * 70;
      const g = ctx.createRadialGradient(x, y, 10, x, y, r);
      g.addColorStop(0, colors[i % colors.length]);
      g.addColorStop(1, 'rgba(5, 2, 12, 0)');
      ctx.globalAlpha = 0.22 + 0.22 * uvAmount;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Starfield
    ctx.globalAlpha = 0.92;
    const starCount = Math.max(40, Math.round(density * 6));
    for (let i = 0; i < starCount; i += 1) {
      const sx = (i * 379 + 41) % POSTER_WIDTH;
      const sy = (i * 617 + 73) % POSTER_HEIGHT;
      const sr = (i % 7 === 0 ? 3.5 : 1.4) + (i % 3) * 0.45;
      const col = colors[i % colors.length];
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : col;
      if (uvAmount > 0.05 && i % 5 === 0) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 12 * uvAmount;
      }
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
    return;
  }

  if (kind === 'checker-wave') {
    const cols = Math.max(6, Math.min(20, Math.round(density)));
    const rows = Math.round(cols * 1.35);
    const cellW = POSTER_WIDTH / cols;
    const cellH = POSTER_HEIGHT / rows;
    ctx.save();
    for (let r = 0; r < rows; r += 1) {
      for (let col = 0; col < cols; col += 1) {
        if ((r + col) % 2 !== 0) continue;
        const x0 = col * cellW;
        const y0 = r * cellH;
        const dx = (x0 + cellW / 2 - cx) / 500;
        const dy = (y0 + cellH / 2 - cy) / 600;
        const dist = Math.hypot(dx, dy);
        const wave = Math.sin(dist * 10) * 18;
        const hueCol = (r + col) % 4 === 0 ? c.primary : c.secondary;
        ctx.fillStyle = hueCol;
        ctx.globalAlpha = 0.2 + 0.14 * uvAmount;
        ctx.beginPath();
        ctx.roundRect(x0 + 2 + wave * 0.4, y0 + 2 + wave * 0.2, cellW - 4, cellH - 4, 8);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  // velvet-void: subtle glowing aura only
  const halo = ctx.createRadialGradient(cx, cy, 40, cx, cy, 460);
  halo.addColorStop(0, c.primary);
  halo.addColorStop(0.55, c.secondary);
  halo.addColorStop(1, 'rgba(5, 2, 10, 0)');
  ctx.save();
  ctx.globalAlpha = 0.12 + 0.18 * uvAmount;
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
  ctx.restore();
}

function drawShroomCenterpiece(
  ctx: CanvasRenderingContext2D,
  c: ReturnType<typeof glowColors>,
  uvAmount: number
) {
  const cx = POSTER_WIDTH / 2;
  const baseY = 930;

  ctx.save();
  // Floating glowing aura ring
  ctx.beginPath();
  ctx.arc(cx, 575, 240, 0, Math.PI * 2);
  ctx.fillStyle = '#06020d';
  ctx.fill();
  withNeonStroke(ctx, c.secondary, 6, uvAmount, true);

  // Small side mushrooms
  const drawMiniShroom = (x: number, y: number, scale: number, rot: number, capColor: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.quadraticCurveTo(-18, -75, -12, -110);
    ctx.lineTo(12, -110);
    ctx.quadraticCurveTo(18, -75, 22, 0);
    ctx.closePath();
    ctx.fillStyle = c.highlight;
    ctx.fill();
    withNeonStroke(ctx, c.accent, 4, uvAmount, true);

    ctx.beginPath();
    ctx.moveTo(-68, -100);
    ctx.quadraticCurveTo(0, -210, 68, -100);
    ctx.quadraticCurveTo(0, -76, -68, -100);
    ctx.closePath();
    ctx.fillStyle = capColor;
    ctx.fill();
    withNeonStroke(ctx, c.primary, 4, uvAmount, true);

    ctx.fillStyle = c.highlight;
    for (const [sx, sy, sr] of [
      [-24, -128, 9],
      [18, -140, 11],
      [0, -115, 7],
      [34, -116, 6],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawMiniShroom(250, 910, 0.85, -0.18, c.secondary);
  drawMiniShroom(655, 915, 0.82, 0.16, c.accent);

  // Main giant stem
  ctx.beginPath();
  ctx.moveTo(cx - 92, baseY);
  ctx.bezierCurveTo(cx - 102, 770, cx - 42, 690, cx - 46, 560);
  ctx.lineTo(cx + 46, 560);
  ctx.bezierCurveTo(cx + 44, 690, cx + 104, 775, cx + 92, baseY);
  ctx.quadraticCurveTo(cx, baseY + 38, cx - 92, baseY);
  ctx.closePath();
  const stemGrad = ctx.createLinearGradient(cx - 80, 600, cx + 80, baseY);
  stemGrad.addColorStop(0, '#120826');
  stemGrad.addColorStop(0.5, c.highlight);
  stemGrad.addColorStop(1, c.accent);
  ctx.fillStyle = stemGrad;
  ctx.fill();
  withNeonStroke(ctx, c.accent, 6, uvAmount, true);

  // Stem vertical groovy lines
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 16, 590);
    ctx.bezierCurveTo(cx + i * 24, 730, cx + i * 18, 820, cx + i * 32, baseY - 10);
    ctx.strokeStyle = '#05010a';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Gill underside
  ctx.beginPath();
  ctx.ellipse(cx, 565, 228, 72, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0a0314';
  ctx.fill();
  withNeonStroke(ctx, c.highlight, 6, uvAmount, true);

  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 44, 565 + Math.sin(a) * 14);
    ctx.lineTo(cx + Math.cos(a) * 218, 565 + Math.sin(a) * 66);
    ctx.strokeStyle = i % 2 === 0 ? c.secondary : c.highlight;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  // Giant dome cap
  ctx.beginPath();
  ctx.moveTo(cx - 240, 562);
  ctx.bezierCurveTo(cx - 235, 345, cx - 95, 278, cx, 278);
  ctx.bezierCurveTo(cx + 95, 278, cx + 235, 345, cx + 240, 562);
  ctx.quadraticCurveTo(cx, 488, cx - 240, 562);
  ctx.closePath();
  const capGrad = ctx.createRadialGradient(cx - 40, 385, 25, cx, 440, 260);
  capGrad.addColorStop(0, c.highlight);
  capGrad.addColorStop(0.35, c.primary);
  capGrad.addColorStop(0.85, c.secondary);
  capGrad.addColorStop(1, '#120324');
  ctx.fillStyle = capGrad;
  ctx.fill();
  withNeonStroke(ctx, c.primary, 8, uvAmount, true);

  // Glowing spots on cap
  const spots: Array<[number, number, number, string]> = [
    [cx - 125, 468, 28, c.highlight],
    [cx - 65, 372, 24, c.accent],
    [cx + 10, 425, 32, c.highlight],
    [cx + 98, 375, 22, c.secondary],
    [cx + 145, 472, 26, c.accent],
    [cx - 16, 325, 16, '#ffffff'],
    [cx - 172, 512, 16, c.accent],
    [cx + 68, 492, 18, c.primary],
  ];
  for (const [sx, sy, sr, scol] of spots) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr, sr * 0.78, (sx - cx) * 0.002, 0, Math.PI * 2);
    ctx.fillStyle = scol;
    ctx.fill();
    withNeonStroke(ctx, '#06020e', 4, 0, false);
  }

  // Third Eye inside the stem
  drawEyeSymbol(ctx, cx, 710, 42, c.secondary, c.highlight, uvAmount);

  // Neon grass base
  ctx.beginPath();
  ctx.moveTo(140, baseY + 18);
  for (let x = 140; x <= 760; x += 38) {
    const h = 24 + ((x * 13) % 40);
    ctx.quadraticCurveTo(x + 12, baseY - h, x + 22, baseY + 12);
    ctx.lineTo(x + 38, baseY + 18);
  }
  withNeonStroke(ctx, c.accent, 5, uvAmount, true);
  ctx.restore();
}

function drawEyeSymbol(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  irisCol: string,
  pupilCol: string,
  uvAmount: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - r * 1.4, cy);
  ctx.quadraticCurveTo(cx, cy - r * 1.15, cx + r * 1.4, cy);
  ctx.quadraticCurveTo(cx, cy + r * 1.15, cx - r * 1.4, cy);
  ctx.closePath();
  ctx.fillStyle = '#090312';
  ctx.fill();
  withNeonStroke(ctx, pupilCol, 4.5, uvAmount, true);

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
  ctx.fillStyle = irisCol;
  ctx.fill();
  withNeonStroke(ctx, '#06020e', 3, 0, false);

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = '#05010a';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx - r * 0.12, cy - r * 0.14, r * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

function drawWizardCenterpiece(
  ctx: CanvasRenderingContext2D,
  c: ReturnType<typeof glowColors>,
  uvAmount: number
) {
  const cx = POSTER_WIDTH / 2;
  ctx.save();

  // Mystic circle halo
  ctx.beginPath();
  ctx.arc(cx, 540, 265, 0, Math.PI * 2);
  ctx.fillStyle = '#070210';
  ctx.fill();
  withNeonStroke(ctx, c.secondary, 6, uvAmount, true);

  // Outer runes ring
  ctx.beginPath();
  ctx.setLineDash([14, 14]);
  ctx.arc(cx, 540, 286, 0, Math.PI * 2);
  withNeonStroke(ctx, c.highlight, 3.5, uvAmount, false);
  ctx.setLineDash([]);

  // Flowing cloak
  ctx.beginPath();
  ctx.moveTo(cx - 190, 940);
  ctx.bezierCurveTo(cx - 160, 740, cx - 105, 620, cx - 70, 560);
  ctx.lineTo(cx + 70, 560);
  ctx.bezierCurveTo(cx + 105, 620, cx + 165, 750, cx + 195, 940);
  ctx.quadraticCurveTo(cx, 975, cx - 190, 940);
  ctx.closePath();
  const robeGrad = ctx.createLinearGradient(cx - 150, 560, cx + 150, 940);
  robeGrad.addColorStop(0, c.primary);
  robeGrad.addColorStop(0.5, '#190633');
  robeGrad.addColorStop(1, c.secondary);
  ctx.fillStyle = robeGrad;
  ctx.fill();
  withNeonStroke(ctx, c.primary, 6, uvAmount, true);

  // Long neon beard
  ctx.beginPath();
  ctx.moveTo(cx - 58, 535);
  ctx.bezierCurveTo(cx - 95, 660, cx - 45, 785, cx, 855);
  ctx.bezierCurveTo(cx + 45, 785, cx + 95, 660, cx + 58, 535);
  ctx.closePath();
  ctx.fillStyle = c.secondary;
  ctx.fill();
  withNeonStroke(ctx, c.highlight, 5, uvAmount, true);

  // Face cavity & glowing eyes
  ctx.beginPath();
  ctx.ellipse(cx, 500, 68, 60, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#070210';
  ctx.fill();
  withNeonStroke(ctx, c.accent, 4, uvAmount, false);

  for (const ex of [cx - 26, cx + 26]) {
    ctx.beginPath();
    ctx.ellipse(ex, 496, 13, 8, ex < cx ? -0.15 : 0.15, 0, Math.PI * 2);
    ctx.fillStyle = c.highlight;
    if (uvAmount > 0.05) {
      ctx.shadowColor = c.highlight;
      ctx.shadowBlur = 22 * uvAmount;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Pointed wizard hat brim + cone
  ctx.beginPath();
  ctx.ellipse(cx, 456, 175, 42, -0.05, 0, Math.PI * 2);
  ctx.fillStyle = '#120324';
  ctx.fill();
  withNeonStroke(ctx, c.primary, 6, uvAmount, true);

  ctx.beginPath();
  ctx.moveTo(cx - 102, 452);
  ctx.quadraticCurveTo(cx - 20, 290, cx + 65, 228);
  ctx.quadraticCurveTo(cx + 48, 345, cx + 102, 452);
  ctx.closePath();
  const hatGrad = ctx.createLinearGradient(cx - 90, 450, cx + 65, 230);
  hatGrad.addColorStop(0, c.primary);
  hatGrad.addColorStop(0.6, c.secondary);
  hatGrad.addColorStop(1, c.highlight);
  ctx.fillStyle = hatGrad;
  ctx.fill();
  withNeonStroke(ctx, c.highlight, 6, uvAmount, true);

  // Staff + floating crystal orb on right
  ctx.beginPath();
  ctx.moveTo(cx + 150, 945);
  ctx.quadraticCurveTo(cx + 178, 720, cx + 158, 520);
  withNeonStroke(ctx, c.accent, 11, uvAmount, true);

  const orbX = cx + 158;
  const orbY = 478;
  const orbGrad = ctx.createRadialGradient(orbX - 10, orbY - 12, 4, orbX, orbY, 46);
  orbGrad.addColorStop(0, '#ffffff');
  orbGrad.addColorStop(0.4, c.highlight);
  orbGrad.addColorStop(1, c.secondary);
  ctx.beginPath();
  ctx.arc(orbX, orbY, 44, 0, Math.PI * 2);
  ctx.fillStyle = orbGrad;
  ctx.fill();
  withNeonStroke(ctx, c.highlight, 5, uvAmount, true);

  // Lightning arcs around orb
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(orbX + Math.cos(a) * 52, orbY + Math.sin(a) * 52);
    ctx.lineTo(orbX + Math.cos(a + 0.12) * 78, orbY + Math.sin(a + 0.12) * 78);
    ctx.lineTo(orbX + Math.cos(a - 0.08) * 102, orbY + Math.sin(a - 0.08) * 102);
    withNeonStroke(ctx, c.accent, 3.2, uvAmount, false);
  }
  ctx.restore();
}

function drawDragonCenterpiece(
  ctx: CanvasRenderingContext2D,
  c: ReturnType<typeof glowColors>,
  uvAmount: number
) {
  const cx = POSTER_WIDTH / 2;
  ctx.save();

  // Serpentine coils
  ctx.beginPath();
  ctx.moveTo(210, 910);
  ctx.bezierCurveTo(130, 740, 320, 690, 260, 560);
  ctx.bezierCurveTo(210, 440, 420, 330, 555, 395);
  ctx.bezierCurveTo(680, 455, 620, 620, 505, 650);
  ctx.bezierCurveTo(405, 680, 620, 740, 675, 900);
  withNeonStroke(ctx, '#06020d', 86, 0, false);
  withNeonStroke(ctx, c.primary, 64, uvAmount, false);
  withNeonStroke(ctx, c.accent, 34, uvAmount, false);
  withNeonStroke(ctx, c.highlight, 10, uvAmount, false);

  // Dorsal flame spikes
  const spikePts: Array<[number, number, number]> = [
    [220, 555, -0.7],
    [290, 430, -0.4],
    [400, 360, -0.1],
    [515, 378, 0.3],
    [602, 465, 0.85],
    [580, 590, 1.3],
  ];
  for (const [sx, sy, rot] of spikePts) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(0, -48);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fillStyle = c.highlight;
    ctx.fill();
    withNeonStroke(ctx, c.secondary, 3.5, uvAmount, true);
    ctx.restore();
  }

  // Dragon head
  ctx.save();
  ctx.translate(450, 455);
  ctx.beginPath();
  ctx.moveTo(-95, -25);
  ctx.lineTo(15, -80);
  ctx.lineTo(125, -45);
  ctx.lineTo(155, -10);
  ctx.lineTo(75, 18);
  ctx.lineTo(135, 58);
  ctx.lineTo(35, 68);
  ctx.lineTo(-65, 42);
  ctx.closePath();
  ctx.fillStyle = c.secondary;
  ctx.fill();
  withNeonStroke(ctx, c.primary, 6, uvAmount, true);

  // Glowing eye
  ctx.beginPath();
  ctx.ellipse(25, -22, 18, 10, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = c.highlight;
  ctx.fill();
  withNeonStroke(ctx, '#06020d', 3, 0, false);

  // Horns
  ctx.beginPath();
  ctx.moveTo(-20, -60);
  ctx.quadraticCurveTo(-80, -145, -155, -150);
  withNeonStroke(ctx, c.highlight, 14, uvAmount, true);

  // Breath of UV fire
  ctx.beginPath();
  ctx.moveTo(118, 16);
  ctx.bezierCurveTo(195, -15, 240, 45, 315, -5);
  ctx.bezierCurveTo(255, 92, 195, 76, 118, 42);
  ctx.closePath();
  const fireGrad = ctx.createLinearGradient(118, 20, 315, 10);
  fireGrad.addColorStop(0, c.highlight);
  fireGrad.addColorStop(0.5, c.primary);
  fireGrad.addColorStop(1, c.accent);
  ctx.fillStyle = fireGrad;
  ctx.fill();
  withNeonStroke(ctx, c.highlight, 4, uvAmount, false);
  ctx.restore();

  // Yin-yang orb near bottom coils
  ctx.beginPath();
  ctx.arc(cx, 785, 62, 0, Math.PI * 2);
  ctx.fillStyle = '#070210';
  ctx.fill();
  withNeonStroke(ctx, c.highlight, 6, uvAmount, true);
  drawEyeSymbol(ctx, cx, 785, 34, c.accent, c.secondary, uvAmount);

  ctx.restore();
}

function drawMandalaCenterpiece(
  ctx: CanvasRenderingContext2D,
  c: ReturnType<typeof glowColors>,
  uvAmount: number
) {
  const cx = POSTER_WIDTH / 2;
  const cy = 605;
  ctx.save();
  ctx.translate(cx, cy);

  const layers = [
    { r: 295, count: 16, col: c.primary, shape: 'petal' },
    { r: 235, count: 12, col: c.secondary, shape: 'diamond' },
    { r: 175, count: 16, col: c.accent, shape: 'petal' },
    { r: 122, count: 8, col: c.highlight, shape: 'diamond' },
  ] as const;

  for (const layer of layers) {
    for (let i = 0; i < layer.count; i += 1) {
      const a = (i / layer.count) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      if (layer.shape === 'petal') {
        ctx.moveTo(0, -layer.r * 0.45);
        ctx.quadraticCurveTo(layer.r * 0.2, -layer.r * 0.8, 0, -layer.r);
        ctx.quadraticCurveTo(-layer.r * 0.2, -layer.r * 0.8, 0, -layer.r * 0.45);
      } else {
        ctx.moveTo(0, -layer.r * 0.5);
        ctx.lineTo(layer.r * 0.14, -layer.r * 0.78);
        ctx.lineTo(0, -layer.r);
        ctx.lineTo(-layer.r * 0.14, -layer.r * 0.78);
      }
      ctx.closePath();
      ctx.fillStyle = layer.col;
      ctx.globalAlpha = 0.35 + 0.3 * uvAmount;
      ctx.fill();
      ctx.globalAlpha = 1;
      withNeonStroke(ctx, layer.col, 4.5, uvAmount, true);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, layer.r * 0.99, 0, Math.PI * 2);
    withNeonStroke(ctx, '#06020d', 6, 0, false);
    withNeonStroke(ctx, layer.col, 2.5, uvAmount, false);
  }

  ctx.beginPath();
  ctx.arc(0, 0, 82, 0, Math.PI * 2);
  ctx.fillStyle = '#070210';
  ctx.fill();
  withNeonStroke(ctx, c.highlight, 6, uvAmount, true);
  drawEyeSymbol(ctx, 0, 0, 44, c.primary, c.highlight, uvAmount);
  ctx.restore();
}

function drawSkullRosesCenterpiece(
  ctx: CanvasRenderingContext2D,
  c: ReturnType<typeof glowColors>,
  uvAmount: number
) {
  const cx = POSTER_WIDTH / 2;
  ctx.save();

  const drawRose = (x: number, y: number, r: number, col: string) => {
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, r * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      withNeonStroke(ctx, '#06020d', 4, 0, false);
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = c.highlight;
    ctx.fill();
    withNeonStroke(ctx, col, 3.5, uvAmount, false);
    ctx.restore();
  };

  // Rose garland behind skull
  drawRose(cx - 175, 590, 56, c.primary);
  drawRose(cx + 175, 590, 56, c.primary);
  drawRose(cx - 145, 765, 62, c.secondary);
  drawRose(cx + 145, 765, 62, c.secondary);
  drawRose(cx, 835, 58, c.primary);
  drawRose(cx - 120, 420, 48, c.accent);
  drawRose(cx + 120, 420, 48, c.accent);

  // Skull cranium
  ctx.beginPath();
  ctx.moveTo(cx - 108, 635);
  ctx.bezierCurveTo(cx - 185, 575, cx - 175, 365, cx, 365);
  ctx.bezierCurveTo(cx + 175, 365, cx + 185, 575, cx + 108, 635);
  ctx.lineTo(cx + 88, 765);
  ctx.quadraticCurveTo(cx, 800, cx - 88, 765);
  ctx.closePath();
  const skGrad = ctx.createRadialGradient(cx, 515, 25, cx, 575, 200);
  skGrad.addColorStop(0, '#fff5ff');
  skGrad.addColorStop(0.65, c.highlight);
  skGrad.addColorStop(1, c.accent);
  ctx.fillStyle = skGrad;
  ctx.fill();
  withNeonStroke(ctx, c.primary, 8, uvAmount, true);

  // Eye sockets
  for (const ex of [cx - 64, cx + 64]) {
    ctx.beginPath();
    ctx.ellipse(ex, 558, 44, 52, ex < cx ? -0.1 : 0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#06020e';
    ctx.fill();
    withNeonStroke(ctx, c.secondary, 5, uvAmount, false);
    ctx.beginPath();
    ctx.arc(ex, 558, 13, 0, Math.PI * 2);
    ctx.fillStyle = c.primary;
    ctx.fill();
  }

  // Nose triangle
  ctx.beginPath();
  ctx.moveTo(cx, 608);
  ctx.lineTo(cx - 24, 668);
  ctx.lineTo(cx + 24, 668);
  ctx.closePath();
  ctx.fillStyle = '#06020e';
  ctx.fill();

  // Grinning teeth
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.roundRect(cx + i * 22 - 8, 702, 16, 46, 5);
    ctx.fillStyle = '#06020e';
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cx + i * 22 - 6, 705, 12, 40, 4);
    ctx.fillStyle = c.highlight;
    ctx.fill();
  }

  ctx.restore();
}

function drawCustomPipeCenterpiece(
  ctx: CanvasRenderingContext2D,
  c: ReturnType<typeof glowColors>,
  uvAmount: number,
  pipeImage: HTMLImageElement | null
) {
  const cx = POSTER_WIDTH / 2;
  const cy = 610;
  ctx.save();

  // Swirling portal ring behind pipe
  ctx.beginPath();
  ctx.arc(cx, cy, 265, 0, Math.PI * 2);
  const pGrad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 265);
  pGrad.addColorStop(0, '#090315');
  pGrad.addColorStop(0.65, '#190633');
  pGrad.addColorStop(1, c.primary);
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = pGrad;
  ctx.fill();
  ctx.globalAlpha = 1;
  withNeonStroke(ctx, c.secondary, 7, uvAmount, true);

  // Decorative neon smoke ribbons
  for (let r = 0; r < 3; r += 1) {
    ctx.beginPath();
    const ox = -180 + r * 170;
    ctx.moveTo(cx + ox, 760);
    ctx.bezierCurveTo(cx + ox - 90, 620, cx + ox + 110, 490, cx + ox - 30, 320);
    ctx.globalAlpha = 0.42 + 0.25 * uvAmount;
    withNeonStroke(ctx, r === 1 ? c.highlight : c.accent, 10 - r * 2, uvAmount, false);
  }
  ctx.globalAlpha = 1;

  if (pipeImage && pipeImage.complete && pipeImage.naturalWidth > 0) {
    const maxW = 680;
    const maxH = 520;
    const ratio = Math.min(maxW / pipeImage.naturalWidth, maxH / pipeImage.naturalHeight);
    const dw = pipeImage.naturalWidth * ratio;
    const dh = pipeImage.naturalHeight * ratio;
    ctx.save();
    if (uvAmount > 0.05) {
      ctx.shadowColor = c.secondary;
      ctx.shadowBlur = 34 * uvAmount;
    }
    ctx.drawImage(pipeImage, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  } else {
    // Stylized placeholder silhouette until user sends a 3D pipe
    ctx.save();
    ctx.translate(cx, cy + 20);
    ctx.beginPath();
    ctx.moveTo(-210, 40);
    ctx.quadraticCurveTo(-50, 15, 70, -10);
    ctx.arc(130, -18, 84, Math.PI * 0.9, Math.PI * 2.1, false);
    ctx.quadraticCurveTo(40, 68, -210, 74);
    ctx.closePath();
    const phGrad = ctx.createLinearGradient(-210, 0, 210, 0);
    phGrad.addColorStop(0, c.accent);
    phGrad.addColorStop(0.5, c.secondary);
    phGrad.addColorStop(1, c.primary);
    ctx.fillStyle = phGrad;
    ctx.fill();
    withNeonStroke(ctx, c.highlight, 6, uvAmount, true);

    ctx.beginPath();
    ctx.ellipse(132, -26, 40, 28, -0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#07020e';
    ctx.fill();
    withNeonStroke(ctx, c.accent, 4, uvAmount, false);

    ctx.fillStyle = '#f8f0ff';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Build a 3D pipe & click "Put on Poster"', 0, 165);
    ctx.restore();
  }

  ctx.restore();
}

function drawCenterpiece(
  ctx: CanvasRenderingContext2D,
  kind: CenterpieceKind,
  c: ReturnType<typeof glowColors>,
  uvAmount: number,
  pipeImage: HTMLImageElement | null
) {
  switch (kind) {
    case 'shroom':
      drawShroomCenterpiece(ctx, c, uvAmount);
      break;
    case 'wizard':
      drawWizardCenterpiece(ctx, c, uvAmount);
      break;
    case 'dragon':
      drawDragonCenterpiece(ctx, c, uvAmount);
      break;
    case 'mandala':
      drawMandalaCenterpiece(ctx, c, uvAmount);
      break;
    case 'skull-roses':
      drawSkullRosesCenterpiece(ctx, c, uvAmount);
      break;
    case 'custom-pipe':
      drawCustomPipeCenterpiece(ctx, c, uvAmount, pipeImage);
      break;
  }
}

function drawBorder(
  ctx: CanvasRenderingContext2D,
  border: BorderKind,
  c: ReturnType<typeof glowColors>,
  uvAmount: number
) {
  if (border === 'none') return;
  const pad = 34;
  const w = POSTER_WIDTH - pad * 2;
  const h = POSTER_HEIGHT - pad * 2;
  ctx.save();

  if (border === 'neon-double') {
    ctx.strokeStyle = c.primary;
    ctx.lineWidth = 8;
    if (uvAmount > 0.05) {
      ctx.shadowColor = c.primary;
      ctx.shadowBlur = 20 * uvAmount;
    }
    ctx.strokeRect(pad, pad, w, h);

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 4;
    if (uvAmount > 0.05) {
      ctx.shadowColor = c.secondary;
      ctx.shadowBlur = 14 * uvAmount;
    }
    ctx.strokeRect(pad + 18, pad + 18, w - 36, h - 36);
    ctx.restore();
    return;
  }

  if (border === 'checker-melt') {
    const size = 24;
    const cols = Math.floor(POSTER_WIDTH / size);
    for (let i = 0; i <= cols; i += 1) {
      const col = i % 2 === 0 ? c.primary : '#06020d';
      ctx.fillStyle = col;
      ctx.fillRect(i * size, 0, size, size);
      ctx.fillRect(i * size, POSTER_HEIGHT - size, size, size);
      if (i % 2 === 0) {
        ctx.fillStyle = c.secondary;
        ctx.fillRect(0, i * size, size, size);
        ctx.fillRect(POSTER_WIDTH - size, i * size, size, size);
      }
    }
    ctx.strokeStyle = c.highlight;
    ctx.lineWidth = 5;
    if (uvAmount > 0.05) {
      ctx.shadowColor = c.highlight;
      ctx.shadowBlur = 14 * uvAmount;
    }
    ctx.strokeRect(size + 8, size + 8, POSTER_WIDTH - (size + 8) * 2, POSTER_HEIGHT - (size + 8) * 2);
    ctx.restore();
    return;
  }

  if (border === 'art-nouveau') {
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(pad, pad, w, h, 38);
    ctx.stroke();
    withNeonStroke(ctx, c.primary, 3.5, uvAmount, false);

    const corners: Array<[number, number, number, number]> = [
      [pad + 10, pad + 10, 1, 1],
      [POSTER_WIDTH - pad - 10, pad + 10, -1, 1],
      [pad + 10, POSTER_HEIGHT - pad - 10, 1, -1],
      [POSTER_WIDTH - pad - 10, POSTER_HEIGHT - pad - 10, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);
      ctx.beginPath();
      ctx.moveTo(0, 74);
      ctx.bezierCurveTo(0, 14, 14, 0, 74, 0);
      ctx.moveTo(14, 14);
      ctx.arc(32, 32, 16, Math.PI, Math.PI * 2.5);
      withNeonStroke(ctx, c.highlight, 4, uvAmount, false);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // celestial
  ctx.strokeStyle = c.secondary;
  ctx.lineWidth = 4;
  ctx.strokeRect(pad, pad, w, h);
  ctx.strokeStyle = c.highlight;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad + 14, pad + 14, w - 28, h - 28);

  const starCorners = [
    [pad + 20, pad + 20],
    [POSTER_WIDTH - pad - 20, pad + 20],
    [pad + 20, POSTER_HEIGHT - pad - 20],
    [POSTER_WIDTH - pad - 20, POSTER_HEIGHT - pad - 20],
  ];
  for (const [sx, sy] of starCorners) {
    drawStampShape(ctx, 'star', sx, sy, 48, c.highlight, uvAmount);
  }
  drawStampShape(ctx, 'crescent', POSTER_WIDTH / 2, pad + 8, 36, c.accent, uvAmount);
  drawStampShape(ctx, 'crescent', POSTER_WIDTH / 2, POSTER_HEIGHT - pad - 8, 36, c.accent, uvAmount);
  ctx.restore();
}

function drawStampShape(
  ctx: CanvasRenderingContext2D,
  kind: StampKind,
  x: number,
  y: number,
  size: number,
  color: string,
  uvAmount: number,
  rotation = 0
) {
  const r = size * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2.5, size * 0.08);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (uvAmount > 0.05) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 16 * uvAmount;
  }

  switch (kind) {
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.42;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'peace': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      ctx.moveTo(0, -r * 0.85);
      ctx.lineTo(0, r * 0.85);
      ctx.moveTo(0, 0);
      ctx.lineTo(-r * 0.6, r * 0.6);
      ctx.moveTo(0, 0);
      ctx.lineTo(r * 0.6, r * 0.6);
      ctx.stroke();
      break;
    }
    case 'crescent': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0.25 * Math.PI, 1.75 * Math.PI, false);
      ctx.quadraticCurveTo(-r * 0.2, 0, Math.cos(0.25 * Math.PI) * r * 0.85, Math.sin(0.25 * Math.PI) * r * 0.85);
      ctx.fill();
      break;
    }
    case 'bolt': {
      ctx.beginPath();
      ctx.moveTo(r * 0.15, -r * 0.95);
      ctx.lineTo(-r * 0.55, r * 0.05);
      ctx.lineTo(r * 0.05, r * 0.05);
      ctx.lineTo(-r * 0.2, r * 0.95);
      ctx.lineTo(r * 0.55, -r * 0.12);
      ctx.lineTo(-r * 0.05, -r * 0.12);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'mushroom': {
      ctx.fillRect(-r * 0.2, r * 0.05, r * 0.4, r * 0.72);
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, r * 0.1);
      ctx.quadraticCurveTo(0, -r * 1.15, r * 0.88, r * 0.1);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'leaf': {
      for (let i = -3; i <= 3; i += 1) {
        ctx.save();
        ctx.rotate(i * 0.38);
        ctx.beginPath();
        ctx.moveTo(0, r * 0.35);
        ctx.quadraticCurveTo(r * 0.16, -r * 0.3, 0, -r * (0.95 - Math.abs(i) * 0.12));
        ctx.quadraticCurveTo(-r * 0.16, -r * 0.3, 0, r * 0.35);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.moveTo(0, r * 0.3);
      ctx.lineTo(0, r * 0.85);
      ctx.stroke();
      break;
    }
    case 'spiral': {
      ctx.beginPath();
      for (let t = 0; t < 48; t += 1) {
        const a = t * 0.42;
        const rad = (t / 48) * r * 0.92;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      break;
    }
    case 'eye': {
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.quadraticCurveTo(0, -r * 0.8, r, 0);
      ctx.quadraticCurveTo(0, r * 0.8, -r, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'smoke': {
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, r * 0.8);
      ctx.bezierCurveTo(r * 0.6, r * 0.3, -r * 0.6, -r * 0.2, r * 0.25, -r * 0.8);
      ctx.stroke();
      break;
    }
    case 'flame': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.95);
      ctx.bezierCurveTo(r * 0.7, -r * 0.2, r * 0.85, r * 0.7, 0, r * 0.9);
      ctx.bezierCurveTo(-r * 0.85, r * 0.7, -r * 0.7, -r * 0.2, 0, -r * 0.95);
      ctx.fill();
      break;
    }
    case 'skull': {
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-r * 0.34, r * 0.25, r * 0.68, r * 0.45);
      ctx.fillStyle = '#070210';
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.1, r * 0.16, 0, Math.PI * 2);
      ctx.arc(r * 0.22, -r * 0.1, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'crystal': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.95);
      ctx.lineTo(r * 0.52, -r * 0.1);
      ctx.lineTo(r * 0.36, r * 0.85);
      ctx.lineTo(0, r * 0.95);
      ctx.lineTo(-r * 0.36, r * 0.85);
      ctx.lineTo(-r * 0.52, -r * 0.1);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function drawUserStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: PosterStroke[],
  uvAmount: number
) {
  const cx = POSTER_WIDTH / 2;
  const cy = POSTER_HEIGHT / 2;
  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    const col = uvFluoresceHex(stroke.color, uvAmount);
    const expanded = stroke.points.map((pt) =>
      computeSymmetryPoints(pt.x, pt.y, cx, cy, stroke.symmetry)
    );
    const branches = expanded[0].length;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = stroke.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (uvAmount > 0.05) {
      ctx.shadowColor = col;
      ctx.shadowBlur = Math.max(10, stroke.size * 1.4) * uvAmount;
    }
    for (let b = 0; b < branches; b += 1) {
      if (expanded.length === 1) {
        ctx.beginPath();
        ctx.arc(expanded[0][b].x, expanded[0][b].y, stroke.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(expanded[0][b].x, expanded[0][b].y);
        for (let i = 1; i < expanded.length; i += 1) {
          ctx.lineTo(expanded[i][b].x, expanded[i][b].y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

function drawUserStamps(
  ctx: CanvasRenderingContext2D,
  stamps: PosterStamp[],
  uvAmount: number
) {
  for (const s of stamps) {
    drawStampShape(
      ctx,
      s.kind,
      s.x,
      s.y,
      s.size,
      uvFluoresceHex(s.color, uvAmount),
      uvAmount,
      s.rotation
    );
  }
}

function drawArchedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  fill: string,
  uvAmount: number
) {
  const chars = Array.from(text);
  if (chars.length === 0) return;
  const totalWidth = ctx.measureText(text).width * 1.04;
  const angleSpan = Math.min(Math.PI * 0.62, totalWidth / radius);
  let angle = -angleSpan / 2;

  for (const ch of chars) {
    const cw = ctx.measureText(ch).width * 1.04;
    const step = (cw / Math.max(1, totalWidth)) * angleSpan;
    const mid = angle + step / 2;
    ctx.save();
    ctx.translate(cx + Math.sin(mid) * radius, cy - Math.cos(mid) * radius);
    ctx.rotate(mid);
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#05010a';
    ctx.shadowBlur = 0;
    ctx.strokeText(ch, 0, 0);
    if (uvAmount > 0.05) {
      ctx.shadowColor = fill;
      ctx.shadowBlur = 24 * uvAmount;
    }
    ctx.fillStyle = fill;
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    angle += step;
  }
}

function drawTypography(
  ctx: CanvasRenderingContext2D,
  config: PosterConfig,
  c: ReturnType<typeof glowColors>,
  uvAmount: number
) {
  const cx = POSTER_WIDTH / 2;
  const headline = config.headline.trim().toUpperCase();
  const subhead = config.subhead.trim().toUpperCase();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  if (headline) {
    const size = headline.length > 16 ? 54 : headline.length > 12 ? 66 : 78;
    ctx.font = `700 ${size}px "${config.font}", "Righteous", sans-serif`;
    if (config.archedText) {
      drawArchedText(ctx, headline, cx, 780, 620, c.ink, uvAmount);
    } else {
      ctx.lineWidth = 15;
      ctx.strokeStyle = '#05010a';
      ctx.strokeText(headline, cx, 152);
      if (uvAmount > 0.05) {
        ctx.shadowColor = c.ink;
        ctx.shadowBlur = 26 * uvAmount;
      }
      ctx.fillStyle = c.ink;
      ctx.fillText(headline, cx, 152);
      ctx.shadowBlur = 0;
    }
  }

  if (subhead) {
    const size = subhead.length > 28 ? 25 : 31;
    ctx.font = `700 ${size}px "Righteous", "Space Grotesk", sans-serif`;
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#05010a';
    ctx.strokeText(subhead, cx, 1085);
    if (uvAmount > 0.05) {
      ctx.shadowColor = c.highlight;
      ctx.shadowBlur = 18 * uvAmount;
    }
    ctx.fillStyle = c.highlight;
    ctx.fillText(subhead, cx, 1085);
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

export function renderPoster(
  canvas: HTMLCanvasElement,
  config: PosterConfig,
  uvOn: boolean,
  uvIntensity: number,
  pipeImage: HTMLImageElement | null
) {
  if (canvas.width !== POSTER_WIDTH || canvas.height !== POSTER_HEIGHT) {
    canvas.width = POSTER_WIDTH;
    canvas.height = POSTER_HEIGHT;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const uvAmount = uvOn ? Math.max(0, Math.min(1, uvIntensity)) : 0;
  const c = glowColors(config.palette, uvAmount);

  drawBackground(ctx, config.background, config.bgDensity, c, uvAmount);
  drawCenterpiece(ctx, config.centerpiece, c, uvAmount, pipeImage);
  drawUserStrokes(ctx, config.strokes, uvAmount);
  drawUserStamps(ctx, config.stamps, uvAmount);
  drawBorder(ctx, config.border, c, uvAmount);
  drawTypography(ctx, config, c, uvAmount);

  if (config.velvetFlock) {
    const pattern = ctx.createPattern(getVelvetFlockCanvas(), 'repeat');
    if (pattern) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
      ctx.restore();
    }
  }

  // Ultraviolet 365nm tube wash at top & edges
  if (uvAmount > 0.05) {
    ctx.save();
    const uvTop = ctx.createLinearGradient(0, 0, 0, 260);
    uvTop.addColorStop(0, `rgba(116, 40, 255, ${0.22 * uvAmount})`);
    uvTop.addColorStop(1, 'rgba(116, 40, 255, 0)');
    ctx.fillStyle = uvTop;
    ctx.fillRect(0, 0, POSTER_WIDTH, 260);
    ctx.restore();
  }
}

export function createPosterThumbnail(source: HTMLCanvasElement): string {
  const thumb = document.createElement('canvas');
  thumb.width = 240;
  thumb.height = 320;
  const ctx = thumb.getContext('2d');
  if (!ctx) return '';
  ctx.drawImage(source, 0, 0, thumb.width, thumb.height);
  return thumb.toDataURL('image/png');
}
