// কার্ড আঁকার সব সাধারণ টুল। সব মাপ 1080×1350 (4:5) কার্ড-স্পেসে।
export { loadFonts } from '../fonts.js';

export const W = 1080;
export const H = 1350;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- ফন্ট: বাংলা আর English এর জন্য আলাদা জোড়া ---------- */

export const isLatin = (t) => /[A-Za-z]/.test(t) && !/[ঀ-৿]/.test(t);

// প্রতিটা ভূমিকার (role) জন্য একটা বাংলা আর একটা English ফন্ট।
// scale: একই px এ দুই লিপির চোখে-দেখা আকার কাছাকাছি রাখতে
const ROLES = {
  script: { bn: 'Galada', en: 'Great Vibes', enScale: 1.25, generic: 'cursive' },
  serif: { bn: 'Tiro Bangla', en: 'Playfair Display', enScale: 0.92, generic: 'serif' },
  display: { bn: 'Noto Serif Bengali', en: 'Playfair Display', enScale: 1, generic: 'serif' },
  sans: { bn: 'Anek Bangla', en: 'Anek Bangla', enScale: 1, generic: 'sans-serif' },
  round: { bn: 'Baloo Da 2', en: 'Baloo Da 2', enScale: 1, generic: 'sans-serif' },
};

export function fontFor(st, text) {
  const r = ROLES[st.role] || ROLES.serif;
  const en = isLatin(text);
  const main = en ? r.en : r.bn;
  const other = en ? r.bn : r.en;
  // হাতের লেখার ফন্টে italic হয় না, তাই সেখানে style বাদ
  const style = st.role === 'script' ? 'normal' : st.style || 'normal';
  const weight = st.role === 'script' ? 400 : st.weight || 400;
  return {
    size: st.size * (en ? r.enScale : 1),
    weight,
    style,
    family: `"${main}", "${other}", ${r.generic}`,
    en,
  };
}

export const fontStr = (f, size = f.size) => `${f.style} ${f.weight} ${Math.max(1, Math.round(size * 10) / 10)}px ${f.family}`;

/* ---------- ছায়া, আলো, দানা ---------- */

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

export function linGrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(Array.isArray(c) ? c[0] : i / (stops.length - 1), Array.isArray(c) ? c[1] : c));
  return g;
}

/* ---------- আকার ---------- */

// প্যারামেট্রিক হার্ট, ছোট অলংকারের জন্য। (cx, cy) মাঝখান, w চওড়া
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

// ফোলা ফোলা হার্ট, ছবির ফ্রেমের জন্য। উপরের খাঁজ অল্প, যাতে মাথা কাটা না পড়ে
export function puffyHeartPath(ctx, cx, top, w, h = w * 0.9) {
  const r = w * 0.275;
  const d = w / 2 - r;
  const ly = top + r;
  const lx = cx - d;
  const rx = cx + d;
  const tn = Math.atan2(Math.sqrt(r * r - d * d), d);
  const bottom = top + h;
  const c = Math.SQRT1_2;
  ctx.beginPath();
  ctx.moveTo(cx, bottom);
  ctx.bezierCurveTo(cx - w * 0.1, bottom - h * 0.12, lx - r * c - r * 0.42 * c, ly + r * c + r * 0.42 * c, lx - r * c, ly + r * c);
  ctx.arc(lx, ly, r, Math.PI * 0.75, Math.PI * 2 - tn);
  ctx.arc(rx, ly, r, Math.PI + tn, Math.PI * 2.25);
  ctx.bezierCurveTo(rx + r * c + r * 0.42 * c, ly + r * c + r * 0.42 * c, cx + w * 0.1, bottom - h * 0.12, cx, bottom);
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

export function archPath(ctx, x, y, w, h, br = 0) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  if (br) {
    ctx.arcTo(x + w, y + h, x, y + h, br);
    ctx.arcTo(x, y + h, x, y, br);
  } else {
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
  }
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

// crop = { zoom, fx, fy }: fx/fy হলো ছবির কোন বিন্দুটা স্লটের মাঝখানে থাকবে (0..1)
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

// ছবি না দিলে নরম রঙের উপর একটা হার্ট
export function photoOrPlaceholder(ctx, d, s, pal) {
  // মুছে ফেলা (০ মাপের) ক্যানভাস drawImage এ দিলে error হয়, তাই সেটা ছবি না থাকার মতোই ধরি
  if (d.photo?.width && d.photo?.height) return drawPhoto(ctx, d.photo, d.crop, s);
  const [a, b, hc] = pal;
  ctx.fillStyle = linGrad(ctx, s.x, s.y, s.x + s.w, s.y + s.h, [a, b]);
  ctx.fillRect(s.x, s.y, s.w, s.h);
  const cx = s.x + s.w / 2;
  const cy = s.y + s.h / 2;
  const m = Math.min(s.w, s.h);
  glow(ctx, cx, cy, m * 0.6, [255, 255, 255], 0.35);
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = hc;
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    circlePath(ctx, cx, cy, m * (0.2 + i * 0.1));
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  shadow(ctx, 'rgba(0,0,0,0.16)', 30, 0, 10);
  heartPath(ctx, cx, cy, m * 0.32);
  ctx.fillStyle = hc;
  ctx.fill();
  ctx.restore();
  sparkle(ctx, cx + m * 0.25, cy - m * 0.2, m * 0.035, hc);
  sparkle(ctx, cx - m * 0.27, cy + m * 0.17, m * 0.026, hc);
  sparkle(ctx, cx - m * 0.22, cy - m * 0.25, m * 0.018, hc);
}

/* ---------- লেখা ---------- */

// iPhone/Safari তে বাংলার মতো জটিল লিপিতে textAlign = 'center'/'right' ভুল জায়গায় আঁকে
// (লেখা ডানে সরে যায়)। তাই সবসময় 'left' দিয়ে আঁকি আর মাঝখান নিজে হিসাব করি।
function drawAligned(ctx, text, x, y, align, op = 'fill') {
  const w = ctx.measureText(text).width;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.textAlign = 'left';
  const paint = op === 'stroke' ? ctx.strokeStyle : ctx.fillStyle;
  if (typeof paint !== 'string') paintedText(ctx, text, x0, y, w, op, paint);
  else if (op === 'stroke') ctx.strokeText(text, x0, y);
  else ctx.fillText(text, x0, y);
  return w;
}

// iPhone/Safari তে gradient বা pattern রঙে বাংলা লেখা আঁকলে প্রথম অক্ষরের পর বাকিটা কেটে যায়
// ("আমি দুঃখিত" হয়ে যায় শুধু "আ")। তাই এমন লেখা আগে আলাদা একটা ক্যানভাসে সাধারণ রঙে আঁকি,
// তারপর gradient দিয়ে রং করে মূল ক্যানভাসে বসাই। ছায়া/আলো (shadow) মূল ক্যানভাসেই পড়ে।
const EMOJI = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️)[\p{Emoji_Modifier}️‍\p{Extended_Pictographic}]*/gu;
let paintCanvas;
function paintedText(ctx, text, x0, y, w, op, paint) {
  const m = ctx.getTransform();
  const k = Math.hypot(m.a, m.b) || 1;
  const size = parseFloat(/([\d.]+)px/.exec(ctx.font)?.[1]) || 40;
  const padX = size * 0.6;
  const padY = size * 1.3;
  // ডিভাইস-পিক্সেলের সাথে মিলিয়ে রাখি, যাতে লেখা ঝাপসা না হয়
  const bx = Math.floor((x0 - padX) * k) / k;
  const by = Math.floor((y - padY) * k) / k;
  const pw = Math.ceil((w + padX * 2) * k) + 2;
  const ph = Math.ceil(padY * 2 * k) + 2;
  // একটা ক্যানভাসই বারবার ব্যবহার করি (iPhone এ ক্যানভাসের মেমরি সীমিত)
  const c = (paintCanvas ||= document.createElement('canvas'));
  if (c.width < pw || c.height < ph) {
    c.width = Math.max(c.width, pw);
    c.height = Math.max(c.height, ph);
  }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, c.width, c.height);
  g.setTransform(k, 0, 0, k, -bx * k, -by * k);
  g.font = ctx.font;
  g.textBaseline = ctx.textBaseline;
  g.textAlign = 'left';
  if ('direction' in g) g.direction = 'ltr';
  if (op === 'stroke') {
    g.lineWidth = ctx.lineWidth;
    g.lineJoin = ctx.lineJoin;
    g.strokeStyle = '#000';
    g.strokeText(text, x0, y);
  } else {
    g.fillStyle = '#000';
    g.fillText(text, x0, y);
  }
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = paint;
  g.fillRect(bx, by, pw / k, ph / k);
  g.globalCompositeOperation = 'source-over';
  if (op !== 'stroke') {
    // ইমোজি থাকলে সেগুলো নিজের রঙেই থাকুক, gradient এর ছায়ামূর্তি না হয়ে
    g.fillStyle = '#000';
    for (const e of text.matchAll(EMOJI)) g.fillText(e[0], x0 + g.measureText(text.slice(0, e.index)).width, y);
  }
  ctx.drawImage(c, 0, 0, pw, ph, bx, by, pw / k, ph / k);
}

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

// একই সংখ্যক লাইনে রেখে লাইনগুলো যতটা সম্ভব সমান চওড়া করে
function balance(ctx, text, maxW, n) {
  let lo = maxW * 0.4;
  let hi = maxW;
  let best = null;
  for (let i = 0; i < 10; i++) {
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

// বাক্সে আঁটানোর জন্য ফন্ট ছোট করে লাইন ভাঙে
export function fitText(ctx, text, o) {
  const { maxW, maxH, min = 26, lh = 1.6, balanced = true } = o;
  const f = fontFor(o, text);
  const k = f.size / o.size;
  let size = f.size;
  const minSize = min * k;
  let lines;
  for (;;) {
    ctx.font = fontStr(f, size);
    lines = wrapLines(ctx, text, maxW);
    if (lines.length * size * lh <= maxH || size <= minSize) break;
    size = Math.max(minSize, size - 1);
  }
  const maxLines = Math.max(1, Math.floor(maxH / (size * lh) + 0.01));
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = ellipsize(ctx, lines[maxLines - 1], maxW);
  } else if (balanced && lines.length > 1 && !text.includes('\n')) {
    lines = balance(ctx, text, maxW, lines.length) || lines;
  }
  return { size, lines, lineH: size * lh, font: ctx.font, height: lines.length * size * lh };
}

// fitText এর ফল আঁকে; প্রতিটা লাইনের মাঝখানের y ফেরত দেয়
export function drawText(ctx, fit, o) {
  const { x, y, h = fit.height, color, align = 'center', valign = 'middle' } = o;
  let top = y;
  if (valign === 'middle') top = y + (h - fit.height) / 2;
  else if (valign === 'bottom') top = y + h - fit.height;
  ctx.font = fit.font;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  const ys = [];
  fit.lines.forEach((line, i) => {
    const ly = top + fit.lineH * (i + 0.5);
    ys.push(ly);
    drawAligned(ctx, line, x, ly, align);
  });
  return ys;
}

// এক লাইনের লেখা। চওড়া বেশি হলে নিজে থেকে ছোট হয়। আঁকা ফন্ট সাইজ ফেরত দেয়
export function textLine(ctx, text, x, y, o) {
  if (!text) return 0;
  const { color, align = 'center', maxW = 940, stroke, strokeW = 0, glowColor, glowBlur = 0 } = o;
  const f = fontFor(o, text);
  let sz = f.size;
  ctx.font = fontStr(f, sz);
  const w = ctx.measureText(text).width;
  if (w > maxW) {
    sz = (sz * maxW) / w;
    ctx.font = fontStr(f, sz);
  }
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineWidth = (strokeW * sz) / f.size;
    ctx.strokeStyle = stroke;
    drawAligned(ctx, text, x, y, align, 'stroke');
    ctx.restore();
  }
  ctx.save();
  if (glowColor) shadow(ctx, glowColor, glowBlur);
  ctx.fillStyle = color;
  drawAligned(ctx, text, x, y, align);
  ctx.restore();
  return sz;
}

// এক লাইনে আলাদা আলাদা ফন্টের কয়েকটা টুকরো (যেমন "ইতি," + নাম)। y = বেসলাইন
export function textRuns(ctx, parts, x, y, o = {}) {
  const { align = 'center', maxW = 940, gap = 14 } = o;
  const items = parts
    .filter((p) => p.text)
    .map((p) => {
      const f = fontFor(p, p.text);
      return { ...p, f };
    });
  if (!items.length) return;
  const measure = (k) =>
    items.reduce((sum, it, i) => {
      ctx.font = fontStr(it.f, it.f.size * k);
      return sum + ctx.measureText(it.text).width + (i ? gap * k : 0);
    }, 0);
  let k = 1;
  let total = measure(1);
  if (total > maxW) {
    k = maxW / total;
    total = measure(k);
  }
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  ctx.textBaseline = 'alphabetic';
  items.forEach((it, i) => {
    if (i) cx += gap * k;
    ctx.font = fontStr(it.f, it.f.size * k);
    ctx.fillStyle = it.color;
    cx += drawAligned(ctx, it.text, cx, y + (it.dy || 0) * k, 'left');
  });
}

export function toLine(to) {
  const t = String(to || '').trim().replace(/[,،\s]+$/, '');
  if (isLatin(t)) return /^dear\b/i.test(t) ? `${t},` : `Dear ${t},`;
  return /^প্রিয়/.test(t) ? `${t},` : `প্রিয় ${t},`;
}

// চিঠির শেষে "ইতি," / "With love," (মূল লেখা যে ভাষায়, সেই ভাষায়)
export const signOff = (message) => (isLatin(message) ? 'With love,' : 'ইতি,');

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
  if ('direction' in ctx) ctx.direction = 'ltr';
  ctx.save();
  tpl.draw(ctx, data);
  ctx.restore();
  return canvas;
}
