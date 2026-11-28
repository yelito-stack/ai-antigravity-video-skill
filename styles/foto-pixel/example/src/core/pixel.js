// Pure 2D SVG Pixel-Art Scene & Camera HUD Builder (180x320 logical pixel grid, zero WebGL)
export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
export const eo = (t) => 1 - (1 - t) ** 3;
export const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const eob = (t) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};

// Color palette sampled directly from Estilo_1.jpg, Estilo_2.png, Estilo_3.png
export const PAL = {
  sky: ['#2a1f5d', '#3c2570', '#582c85', '#7d348c', '#a93c84', '#d45175', '#f27462', '#fba160', '#fdc66b'],
  sunCore: '#fff6b3',
  sunGlow: '#ffe07d',
  cloudHi: '#ff9b7d',
  cloudMid: '#e86882',
  cloudDark: '#9e3e86',
  valleyHi: '#f4c2ed',
  valleyMid: '#c693ea',
  valleyDark: '#8a60c9',
  peakLit: '#f2c8f7',
  peakMid: '#b57ee0',
  peakShadow: '#643d99',
  peakDeep: '#452873',
  ruin: '#522f82',
  ruinDark: '#361e5c',
  water: '#78b7ff',
  waterHi: '#d4ecff',
  cliffDark: '#161738',
  cliffMid: '#292254',
  cliffRim: '#ff8a6b',
  snowHi: '#d8eeff',
  snowMid: '#86bdf2',
  snowShadow: '#4674b8',
  pineDark: '#10193b',
  pineMid: '#20366e',
  pineLit: '#4876ba',
  cyan: '#6cebff',
  gold: '#ffe072',
  red: '#ff5e6c',
  green: '#69f0ae',
};

function rect(x, y, w, h, fill, op = 1) {
  return `<rect x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.max(1, Math.round(w))}" height="${Math.max(1, Math.round(h))}" fill="${fill}"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ''}/>`;
}

function pixelCircle(cx, cy, r, fill, op = 1) {
  let out = '';
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    out += rect(cx - dx, cy + dy, dx * 2 + 1, 1, fill, op);
  }
  return out;
}

function pixelMountain(peakX, peakY, baseY, halfW, litFill, midFill, shadowFill) {
  let out = '';
  const h = baseY - peakY;
  for (let row = 0; row <= h; row += 2) {
    const frac = row / Math.max(1, h);
    const w = Math.max(2, Math.round(halfW * frac));
    const y = peakY + row;
    const ridgeOffset = Math.round(Math.sin(row * 0.14) * 2 + row * 0.08);
    // Sunlit side (left or right depending on sun)
    out += rect(peakX - w, y, w + ridgeOffset, 2, shadowFill);
    out += rect(peakX + ridgeOffset, y, w - ridgeOffset, 2, litFill);
    if (row > 8) {
      out += rect(peakX - Math.round(w * 0.35), y, Math.round(w * 0.38), 2, midFill);
    }
  }
  return out;
}

function pixelPine(x, baseY, h, scale = 1) {
  let out = '';
  const tiers = Math.max(4, Math.round(h / 7));
  for (let i = 0; i < tiers; i++) {
    const ty = baseY - h + i * 7;
    const tw = Math.round((3 + i * 2.4) * scale);
    out += rect(x - tw, ty, tw * 2, 5, PAL.pineDark);
    out += rect(x - tw + 2, ty + 1, Math.max(2, tw - 1), 3, PAL.pineMid);
    // Snow dusting on branches
    if (i % 2 === 0 && tw > 5) {
      out += rect(x - tw + 1, ty, Math.round(tw * 0.9), 2, PAL.snowMid);
      out += rect(x + 1, ty + 1, Math.round(tw * 0.7), 2, PAL.snowHi);
    }
  }
  out += rect(x - 2, baseY - 6, 4, 8, '#1a1430');
  return out;
}

function pixelCloud(cx, cy, w, h, topFill, botFill) {
  let out = '';
  out += rect(cx - w * 0.45, cy, w * 0.9, h * 0.55, botFill);
  out += rect(cx - w * 0.32, cy - h * 0.35, w * 0.64, h * 0.5, topFill);
  out += rect(cx - w * 0.15, cy - h * 0.55, w * 0.34, h * 0.35, topFill);
  return out;
}

function pixelRuins(x, y) {
  let out = '';
  // Silhouette ruins perched on ridge (inspired by Estilo_2.png & Estilo_3.png)
  out += rect(x - 16, y - 16, 34, 18, PAL.ruin);
  out += rect(x - 14, y - 26, 6, 12, PAL.ruin);
  out += rect(x - 2, y - 28, 12, 14, PAL.ruin);
  out += rect(x + 2, y - 22, 4, 8, PAL.sky[6]); // arch window
  out += rect(x + 13, y - 20, 6, 10, PAL.ruinDark);
  // Tiny pixel waterfall below
  out += rect(x + 4, y + 2, 7, 36, PAL.water);
  out += rect(x + 6, y + 2, 2, 34, PAL.waterHi);
  return out;
}

/**
 * Render the entire 180x320 pixel-art landscape into #scene SVG.
 * panX shifts the horizon & subject horizontally to demonstrate composition (centered vs Rule of Thirds).
 */
export function renderPixelScene({ panX = 0, sunX = 122, sunY = 98, t = 0 } = {}) {
  const svg = document.getElementById('scene');
  let s = '';

  // 1. Stepped pixel sunset sky bands
  const bandH = Math.ceil(195 / PAL.sky.length);
  PAL.sky.forEach((col, i) => {
    s += rect(0, i * bandH, 180, bandH + 1, col);
    // Dither transition strip between bands
    if (i < PAL.sky.length - 1) {
      const y = (i + 1) * bandH - 1;
      for (let x = (i % 2) * 2; x < 180; x += 4) {
        s += rect(x, y, 2, 1, PAL.sky[i + 1]);
      }
    }
  });
  s += rect(0, 190, 180, 130, PAL.valleyDark);

  // 2. Glowing pixel sun (moves slightly with panX * 0.35)
  const sx = sunX + panX * 0.35;
  const sy = sunY;
  s += pixelCircle(sx, sy, 22, PAL.sunGlow, 0.25);
  s += pixelCircle(sx, sy, 15, PAL.sunCore, 1);

  // 3. Pixel sunset clouds drifting gently
  const drift = Math.sin(t * 0.5) * 3;
  s += pixelCloud(36 + drift + panX * 0.2, 54, 48, 12, PAL.cloudHi, PAL.cloudMid);
  s += pixelCloud(140 - drift + panX * 0.2, 74, 56, 11, PAL.cloudHi, PAL.cloudDark);
  s += pixelCloud(sx + 6, sy + 4, 40, 6, PAL.cloudHi, PAL.cloudMid);

  // 4. Distant lavender mountain range (main focal peak moves with panX!)
  const peakX = 90 + panX;
  s += pixelMountain(peakX - 42, 132, 225, 48, PAL.peakMid, PAL.peakShadow, PAL.peakDeep);
  s += pixelMountain(peakX + 38, 144, 230, 52, PAL.peakMid, PAL.peakShadow, PAL.peakDeep);
  // Hero snow-capped peak
  s += pixelMountain(peakX, 102, 228, 62, PAL.peakLit, PAL.peakMid, PAL.peakShadow);
  // Ruins & waterfall on the right shoulder of the peak
  s += pixelRuins(peakX + 34, 166);

  // 5. Pastel valley clouds rolling between peaks
  for (let i = 0; i < 6; i++) {
    const cx = (i * 38 + panX * 0.6 + 180) % 210 - 15;
    const cy = 202 + (i % 2) * 10;
    s += pixelCloud(cx, cy, 46, 14, PAL.valleyHi, PAL.valleyMid);
  }

  // 6. Midground dark pine valley
  for (let i = 0; i < 8; i++) {
    const px = 14 + i * 24 + panX * 0.75;
    s += pixelPine(px, 268 + (i % 2) * 8, 34 + (i % 3) * 6, 0.75);
  }

  // 7. Foreground snowy cliff on left + tall hero pine tree (framed cleanly!)
  const cliffX = panX * 0.85;
  s += rect(cliffX - 18, 224, 72, 98, PAL.cliffDark);
  s += rect(cliffX - 14, 228, 62, 92, PAL.cliffMid);
  // Warm sunset rim light on cliff edge
  s += rect(cliffX + 52, 226, 2, 34, PAL.cliffRim);
  // Snow cap on cliff
  s += rect(cliffX - 18, 220, 74, 6, PAL.snowHi);
  s += rect(cliffX - 16, 226, 68, 5, PAL.snowMid);
  s += rect(cliffX - 12, 231, 56, 4, PAL.snowShadow);
  // Foreground pine on cliff
  s += pixelPine(cliffX + 26, 222, 68, 1.1);
  // Secondary snow mound bottom right
  s += rect(126 + panX * 0.9, 268, 70, 56, PAL.cliffDark);
  s += rect(128 + panX * 0.9, 264, 66, 6, PAL.snowMid);
  s += pixelPine(154 + panX * 0.9, 266, 46, 0.9);

  svg.innerHTML = s;
}

/**
 * Render the crisp 1080x1920 Camera Viewfinder SVG overlay:
 * 3x3 Rule-of-Thirds grid, 4 glowing power-point nodes, focus reticle, red X / green check.
 */
export function renderHud({
  gridP = 0,
  dotsP = 0,
  focusX = 540,
  focusY = 720,
  focusColor = PAL.gold,
  showFocus = 0,
  showCross = 0,
  showCheck = 0,
  highlightDot = -1,
  t = 0,
} = {}) {
  const hud = document.getElementById('hud');
  let h = '';

  // Frame bounds for the 3x3 grid (full vertical frame with breathing room)
  const gx0 = 0, gx1 = 1080, gy0 = 0, gy1 = 1920;
  const vx = [360, 720];
  const hy = [640, 1280];

  // 1. 3x3 Rule of Thirds lines (4px bright white core + 2px solid black border on each side)
  if (gridP > 0) {
    const op = Math.min(1, gridP).toFixed(2);
    for (const x of vx) {
      const yEnd = Math.round(gy1 * gridP);
      h += `<line x1="${x}" y1="${gy0}" x2="${x}" y2="${yEnd}" stroke="#000000" stroke-width="8" opacity="${op}"/>`;
      h += `<line x1="${x}" y1="${gy0}" x2="${x}" y2="${yEnd}" stroke="#ffffff" stroke-width="4" opacity="${op}"/>`;
    }
    for (const y of hy) {
      const xEnd = Math.round(gx1 * gridP);
      h += `<line x1="${gx0}" y1="${y}" x2="${xEnd}" y2="${y}" stroke="#000000" stroke-width="8" opacity="${op}"/>`;
      h += `<line x1="${gx0}" y1="${y}" x2="${xEnd}" y2="${y}" stroke="#ffffff" stroke-width="4" opacity="${op}"/>`;
    }
  }

  // 2. Four golden/cyan power-point intersection dots
  if (dotsP > 0) {
    const pulse = 1 + Math.sin(t * 7) * 0.14;
    const pts = [
      [360, 640], [720, 640],
      [360, 1280], [720, 1280],
    ];
    pts.forEach(([px, py], idx) => {
      const isHi = idx === highlightDot;
      const col = isHi ? PAL.cyan : PAL.gold;
      const rOuter = (isHi ? 34 : 24) * dotsP * pulse;
      const rInner = (isHi ? 16 : 12) * dotsP;
      h += `<rect x="${px - rOuter}" y="${py - rOuter}" width="${rOuter * 2}" height="${rOuter * 2}" fill="${col}" opacity="0.28"/>`;
      h += `<rect x="${px - rInner}" y="${py - rInner}" width="${rInner * 2}" height="${rInner * 2}" fill="${col}" stroke="#140c1f" stroke-width="5"/>`;
    });
  }

  // 3. Pixel-art camera focus reticle [ ]
  if (showFocus > 0) {
    const sz = Math.round(92 * showFocus);
    const arm = 28;
    const sw = 7;
    const x0 = focusX - sz, x1 = focusX + sz, y0 = focusY - sz, y1 = focusY + sz;
    const corners = [
      `M ${x0} ${y0 + arm} L ${x0} ${y0} L ${x0 + arm} ${y0}`,
      `M ${x1 - arm} ${y0} L ${x1} ${y0} L ${x1} ${y0 + arm}`,
      `M ${x0} ${y1 - arm} L ${x0} ${y1} L ${x0 + arm} ${y1}`,
      `M ${x1 - arm} ${y1} L ${x1} ${y1} L ${x1} ${y1 - arm}`,
    ];
    for (const d of corners) {
      h += `<path d="${d}" fill="none" stroke="#120a18" stroke-width="${sw + 6}" stroke-linecap="square"/>`;
      h += `<path d="${d}" fill="none" stroke="${focusColor}" stroke-width="${sw}" stroke-linecap="square"/>`;
    }
  }

  // 4. Pixel Red Cross (for centered/boring composition)
  if (showCross > 0) {
    const s = showCross;
    h += `<g transform="translate(${focusX}, ${focusY - 140}) scale(${s.toFixed(3)})">
      <rect x="-44" y="-44" width="88" height="88" fill="#180e24" stroke="${PAL.red}" stroke-width="6"/>
      <path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke="${PAL.red}" stroke-width="11" stroke-linecap="square"/>
    </g>`;
  }

  // 5. Pixel Green Check (for Rule-of-Thirds composition)
  if (showCheck > 0) {
    const s = showCheck;
    h += `<g transform="translate(${focusX}, ${focusY - 140}) scale(${s.toFixed(3)})">
      <rect x="-46" y="-46" width="92" height="92" fill="#180e24" stroke="${PAL.green}" stroke-width="6"/>
      <path d="M -24 2 L -6 20 L 26 -18" fill="none" stroke="${PAL.green}" stroke-width="11" stroke-linecap="square"/>
    </g>`;
  }

  hud.innerHTML = h;
}

export function setStepBadge(text, scale = 1) {
  const el = document.getElementById('step-badge');
  if (!text || scale <= 0.02) {
    el.classList.add('hidden');
    return;
  }
  el.classList.remove('hidden');
  el.textContent = text;
  el.style.opacity = String(clamp(scale));
  el.style.transform = `scale(${scale.toFixed(3)})`;
}

export function setFlash(alpha) {
  document.getElementById('flash').style.opacity = String(clamp(alpha, 0, 0.85));
}
