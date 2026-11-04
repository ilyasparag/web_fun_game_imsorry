// কার্ড আঁকার সব সাধারণ টুল — সব মাপ 1080×1350 (4:5) কার্ড-স্পেসে
export const W = 1080;
export const H = 1350;

export const F = {
  galada: '"Galada", "Hind Siliguri", cursive',
  tiro: '"Tiro Bangla", "Hind Siliguri", serif',
  hind: '"Hind Siliguri", system-ui, sans-serif',
  atma: '"Atma", "Hind Siliguri", cursive',
  vibes: '"Great Vibes", "Tiro Bangla", cursive',
};

const FONT_SPECS = [
  '400 40px "Galada"',
  '400 40px "Tiro Bangla"',
  'italic 400 40px "Tiro Bangla"',
  '400 40px "Hind Siliguri"',
  '500 40px "Hind Siliguri"',
  '600 40px "Hind Siliguri"',
  '500 40px "Atma"',
  '600 40px "Atma"',
  '700 40px "Atma"',
  '400 40px "Great Vibes"',
];

let fontsPromise;
export function loadFonts(timeout = 6000) {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  if (!fontsPromise) {
    const sample = 'স্যরি প্রিয় তুমি ক্ষমা দুঃখিত ইতি — Sorry Dear 0123';
    fontsPromise = Promise.all(FONT_SPECS.map((s) => document.fonts.load(s, sample).catch(() => null)));
  }
  return Promise.race([fontsPromise, new Promise((r) => setTimeout(r, timeout))]);
}

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const isLatin = (t) => /[A-Za-z]/.test(t) && !/[ঀ-৿]/.test(t);

export function fontStr(size, family, weight = 400, style = 'normal') {
  return `${style} ${weight} ${Math.max(1, Math.round(size))}px ${family}`;
}

// shadowBlur ট্রান্সফর্মের সাথে স্কেল হয় না, তাই নিজে গুণ করে দিচ্ছি
export function shadow(ctx, color, blur, ox = 0, oy = 0) {
  const m = ctx.getTransform();
  const k = Math.hypot(m.a, m.b);
  ctx.shadowColor = color;
  ctx.shadowBlur = blur * k;
  ctx.shadowOffsetX = ox * k;
  ctx.shadowOffsetY = oy * k;
}

export function noShadow(ctx) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

// নরম আলো/বোকে
export function glow(ctx, x, y, r, rgb, a = 0.5) {
  const [R, G, B] = rgb;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${R},${G},${B},${a})`);
  g.addColorStop(1, `rgba(${R},${G},${B},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

let grainCanvas;
export function grain(ctx, alpha = 0.06, mode = 'overlay') {
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = grainCanvas.height = 256;
    const g = grainCanvas.getContext('2d');
    const id = g.createImageData(256, 256);
    const r = rng(7);
    for (let i = 0; i < id.data.length; i += 4) {
      const v = (r() * 255) | 0;
      id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
      id.data[i + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = mode;
  ctx.fillStyle = ctx.createPattern(grainCanvas, 'repeat');
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/* ---------- আকার ---------- */

// প্যারামেট্রিক হার্ট — (cx, cy) বাউন্ডিং বক্সের মাঝখান, w চওড়া (উচ্চতা ≈ 0.904w)
export function heartPath(ctx, cx, cy, w) {
  const k = w / 32;
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) {
    const t = (i / 96) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const px = cx + x * k;
    const py = cy + (y - 2.535) * k;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function archPath(ctx, x, y, w, h) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

export function circlePath(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
}

export function sparkle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/* ---------- ছবি ---------- */

// crop = { zoom, fx, fy } — fx/fy হলো ছবির কোন বিন্দুটা স্লটের মাঝখানে থাকবে (0..1)
export function drawPhoto(ctx, img, crop, s) {
  const iw = img.width;
  const ih = img.height;
  const k = Math.max(s.w / iw, s.h / ih) * (crop?.zoom || 1);
  const dw = iw * k;
  const dh = ih * k;
  let dx = s.x + s.w / 2 - (crop?.fx ?? 0.5) * dw;
  let dy = s.y + s.h / 2 - (crop?.fy ?? 0.5) * dh;
  dx = Math.min(s.x, Math.max(s.x + s.w - dw, dx));
  dy = Math.min(s.y, Math.max(s.y + s.h - dh, dy));
  ctx.drawImage(img, dx, dy, dw, dh);
}

// ছবি না দিলে সুন্দর একটা হার্ট
export function photoOrPlaceholder(ctx, d, s, pal) {
  if (d.photo) return drawPhoto(ctx, d.photo, d.crop, s);
  const [a, b, hc] = pal;
  const g = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  ctx.fillStyle = g;
  ctx.fillRect(s.x, s.y, s.w, s.h);
  const cx = s.x + s.w / 2;
  const cy = s.y + s.h / 2;
  const m = Math.min(s.w, s.h);
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = hc;
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    circlePath(ctx, cx, cy, m * (0.2 + i * 0.1));
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  shadow(ctx, 'rgba(0,0,0,0.18)', 30, 0, 10);
  heartPath(ctx, cx, cy, m * 0.34);
  ctx.fillStyle = hc;
  ctx.fill();
  ctx.restore();
  sparkle(ctx, cx + m * 0.25, cy - m * 0.2, m * 0.035, hc);
  sparkle(ctx, cx - m * 0.27, cy + m * 0.17, m * 0.026, hc);
  sparkle(ctx, cx - m * 0.22, cy - m * 0.25, m * 0.018, hc);
}

/* ---------- লেখা ---------- */

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('bn', { granularity: 'grapheme' }) : null;
const graphemes = (s) => (segmenter ? Array.from(segmenter.segment(s), (x) => x.segment) : Array.from(s));

export function wrapLines(ctx, text, maxW) {
  const lines = [];
  for (const para of String(text).split(/\r?\n/)) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) {
      if (lines.length && lines[lines.length - 1] !== '') lines.push('');
      continue;
    }
    let line = '';
    for (const word of words) {
      if (ctx.measureText(word).width > maxW) {
        // অনেক লম্বা একটা শব্দ হলে অক্ষর ধরে ভাঙি
        if (line) lines.push(line);
        line = '';
        for (const g of graphemes(word)) {
          if (line && ctx.measureText(line + g).width > maxW) {
            lines.push(line);
            line = g;
          } else line += g;
        }
        continue;
      }
      const test = line ? `${line} ${word}` : word;
      if (!line || ctx.measureText(test).width <= maxW) line = test;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
  }
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

function balance(ctx, text, maxW, n) {
  let lo = maxW * 0.45;
  let hi = maxW;
  let best = null;
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2;
    const l = wrapLines(ctx, text, mid);
    if (l.length <= n) {
      best = l;
      hi = mid;
    } else lo = mid;
  }
  return best;
}

function ellipsize(ctx, line, maxW) {
  let g = graphemes(line);
  while (g.length && ctx.measureText(`${g.join('')}…`).width > maxW) g = g.slice(0, -1);
  return `${g.join('').trimEnd()}…`;
}

// বাক্সে আঁটানোর জন্য ফন্ট সাইজ ছোট করে লাইন ভাঙে
export function fitText(ctx, text, o) {
  const { family, weight = 400, style = 'normal', maxW, maxH, max = 44, min = 26, lh = 1.6, balanced = true } = o;
  let size = max;
  let lines;
  for (;;) {
    ctx.font = fontStr(size, family, weight, style);
    lines = wrapLines(ctx, text, maxW);
    if (lines.length * size * lh <= maxH || size <= min) break;
    size -= 2;
  }
  const maxLines = Math.max(1, Math.floor(maxH / (size * lh)));
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = ellipsize(ctx, lines[maxLines - 1], maxW);
  } else if (balanced && lines.length > 1 && !text.includes('\n')) {
    lines = balance(ctx, text, maxW, lines.length) || lines;
  }
  return { size, lines, lineH: size * lh, font: ctx.font };
}

// fitText এর ফল আঁকে; প্রতিটা লাইনের y ফেরত দেয়
export function drawText(ctx, fit, o) {
  const { x, y, h, color, align = 'center', valign = 'middle', maxW } = o;
  const total = fit.lines.length * fit.lineH;
  let top = y;
  if (valign === 'middle') top = y + (h - total) / 2;
  else if (valign === 'bottom') top = y + h - total;
  ctx.font = fit.font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  const ys = [];
  fit.lines.forEach((line, i) => {
    const ly = top + fit.lineH * (i + 0.5);
    ys.push(ly);
    if (maxW) ctx.fillText(line, x, ly, maxW);
    else ctx.fillText(line, x, ly);
  });
  return ys;
}

// এক লাইনের লেখা — চওড়া বেশি হলে নিজে থেকে ছোট হয়
export function textLine(ctx, text, x, y, o) {
  const {
    family,
    size,
    weight = 400,
    style = 'normal',
    color,
    align = 'center',
    maxW = 960,
    minScale = 0.42,
    stroke,
    strokeW = 0,
    glowColor,
    glowBlur = 0,
  } = o;
  if (!text) return size;
  let sz = size;
  ctx.font = fontStr(sz, family, weight, style);
  const w = ctx.measureText(text).width;
  if (w > maxW) {
    sz = Math.max(size * minScale, (sz * maxW) / w);
    ctx.font = fontStr(sz, family, weight, style);
  }
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineWidth = (strokeW * sz) / size;
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y, maxW);
    ctx.restore();
  }
  ctx.save();
  if (glowColor) shadow(ctx, glowColor, glowBlur);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, maxW);
  ctx.restore();
  return sz;
}

export function toLine(to) {
  const t = String(to || '').trim().replace(/[,،\s]+$/, '');
  if (isLatin(t)) return /^dear\b/i.test(t) ? `${t},` : `Dear ${t},`;
  return /^প্রিয়/.test(t) ? `${t},` : `প্রিয় ${t},`;
}

export function headFont(text, bn = F.galada) {
  return isLatin(text) ? { family: F.vibes, scale: 1.2 } : { family: bn, scale: 1 };
}

/* ---------- মূল রেন্ডার ---------- */

export function renderCard(canvas, tpl, data, widthPx) {
  const w = Math.round(widthPx);
  const h = Math.round((widthPx * H) / W);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.setTransform(w / W, 0, 0, w / W, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.save();
  tpl.draw(ctx, data);
  ctx.restore();
  return canvas;
}
