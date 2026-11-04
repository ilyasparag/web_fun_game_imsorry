import {
  W,
  H,
  rng,
  glow,
  grain,
  shadow,
  noShadow,
  heartPath,
  puffyHeartPath,
  roundRectPath,
  archPath,
  circlePath,
  sparkle,
  linGrad,
  photoOrPlaceholder,
  fitText,
  drawText,
  textLine,
  textRuns,
  toLine,
  signOff,
  isLatin,
  fontFor,
  fontStr,
} from './render.js';

/* ---------- লেখার ছোট সাহায্যকারী ---------- */

// মনের কথা: top থেকে bottom এর মধ্যে আঁটিয়ে আঁকে
function message(ctx, d, o) {
  const { top, bottom, x = W / 2, maxW = 820, color, align = 'center', valign = 'middle', ...st } = o;
  const fit = fitText(ctx, d.message, { ...st, maxW, maxH: bottom - top });
  const ys = drawText(ctx, fit, { x, y: top, h: bottom - top, color, align, valign });
  return { fit, ys };
}

// মনের কথা + নাম একসাথে: top..bottom এর মাঝে মাঝামাঝি বসে, যাতে লেখা ছোট হলেও নিচে ফাঁকা না থাকে
function textBlock(ctx, d, o) {
  const { top, bottom, msg, sig = {}, gap = 44, sigH = 58 } = o;
  const has = !!d.from;
  const extra = has ? gap + sigH : 0;
  const fit = fitText(ctx, d.message, { maxW: 820, ...msg, maxH: bottom - top - extra });
  const y0 = top + (bottom - top - fit.height - extra) / 2;
  drawText(ctx, fit, { x: W / 2, y: y0, color: msg.color, align: 'center', valign: 'top' });
  if (has) signature(ctx, d, W / 2, y0 + fit.height + gap + sigH * 0.74, sig);
}

// "ইতি, নাম" এক লাইনে, y = বেসলাইন
function signature(ctx, d, x, y, o = {}) {
  if (!d.from) return;
  textRuns(
    ctx,
    [
      { text: signOff(d.message), role: 'serif', style: 'italic', size: 34, ...o.label },
      { text: d.from, role: 'script', size: 56, ...o.name },
    ],
    x,
    y,
    { align: o.align || 'center', maxW: o.maxW || 760, gap: o.gap ?? 16 }
  );
}

/* ---------- ছোট ছোট অলংকার ---------- */

function moon(ctx, x, y, r) {
  glow(ctx, x, y, r * 3.6, [255, 236, 190], 0.2);
  ctx.save();
  circlePath(ctx, x, y, r);
  ctx.clip();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.arc(x + r * 0.42, y - r * 0.3, r * 0.86, 0, Math.PI * 2, true);
  ctx.fillStyle = '#FFF1CC';
  ctx.fill('evenodd');
  ctx.restore();
}

function tape(ctx, cx, cy, w, h, rot, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  const n = 7;
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(w / 2, -h / 2);
  for (let i = 1; i <= n; i++) ctx.lineTo(w / 2 + (i % 2 ? -7 : 0), -h / 2 + (h * i) / n);
  ctx.lineTo(-w / 2, h / 2);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(-w / 2 + (i % 2 ? 7 : 0), -h / 2 + (h * i) / n);
  ctx.closePath();
  shadow(ctx, 'rgba(60,40,20,0.15)', 6, 0, 2);
  ctx.fillStyle = color;
  ctx.fill();
  noShadow(ctx);
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 14, -h / 2 + 10);
  ctx.lineTo(w / 2 - 14, -h / 2 + 10);
  ctx.stroke();
  ctx.restore();
}

function waxSeal(ctx, x, y, r) {
  ctx.save();
  shadow(ctx, 'rgba(60,10,10,0.38)', 16, 3, 7);
  const rr = rng(9);
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const rad = r * (1 + (rr() - 0.5) * 0.1);
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, '#CF4A40');
  g.addColorStop(1, '#7A1512');
  ctx.fillStyle = g;
  ctx.fill();
  noShadow(ctx);
  circlePath(ctx, x, y, r * 0.72);
  ctx.lineWidth = r * 0.09;
  ctx.strokeStyle = 'rgba(70,8,8,0.45)';
  ctx.stroke();
  circlePath(ctx, x - 1, y - 2, r * 0.72);
  ctx.lineWidth = r * 0.03;
  ctx.strokeStyle = 'rgba(255,175,165,0.35)';
  ctx.stroke();
  heartPath(ctx, x + 1, y + 3, r * 0.72);
  ctx.fillStyle = 'rgba(75,6,6,0.55)';
  ctx.fill();
  heartPath(ctx, x - 1, y, r * 0.72);
  ctx.fillStyle = '#B93229';
  ctx.fill();
  ctx.restore();
}

// ডাকঘরের ছাপ, ভেতরে আজকের তারিখ
function postmark(ctx, x, y, r, date, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  circlePath(ctx, 0, 0, r);
  ctx.stroke();
  ctx.lineWidth = 1.6;
  circlePath(ctx, 0, 0, r - 10);
  ctx.stroke();
  // ঢেউ খেলানো দাগ
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    for (let t = 0; t <= 1; t += 0.02) {
      const px = -r - 190 + t * 175;
      const py = i * 22 + Math.sin(t * Math.PI * 5) * 6;
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  const [dm, yr] = String(date || '').split(', ');
  textLine(ctx, 'ডাকঘর', 0, -r * 0.45, { role: 'sans', weight: 600, size: 20, color, maxW: r * 1.3 });
  textLine(ctx, dm || '', 0, 2, { role: 'sans', weight: 600, size: 26, color, maxW: r * 1.6 });
  textLine(ctx, yr || '', 0, r * 0.45, { role: 'sans', weight: 500, size: 22, color, maxW: r * 1.3 });
  ctx.restore();
}

function drop(ctx, x, y, r) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x + r * 0.12, y + r * 0.22, r, r * 1.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10,20,30,0.18)';
  ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.08)');
  g.addColorStop(1, 'rgba(255,255,255,0.36)');
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.1, 0, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  circlePath(ctx, x - r * 0.35, y - r * 0.42, r * 0.22);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();
  ctx.restore();
}

function leaf(ctx, x, y, len, rot, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.3, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.3, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.06, 0);
  ctx.lineTo(len * 0.9, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

// শিউলি ফুল: সাদা পাপড়ি, কমলা বোঁটা
function shiuli(ctx, x, y, size, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  shadow(ctx, 'rgba(120,80,30,0.2)', 8, 0, 3);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 6 + (i % 2 ? 0.06 : -0.04));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(size * 0.42, -size * 0.25, size * 0.36, -size * 0.86, size * 0.12, -size);
    ctx.lineTo(0, -size * 0.88);
    ctx.lineTo(-size * 0.12, -size);
    ctx.bezierCurveTo(-size * 0.36, -size * 0.86, -size * 0.42, -size * 0.25, 0, 0);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
  }
  noShadow(ctx);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 6);
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.2);
    ctx.lineTo(0, -size * 0.7);
    ctx.strokeStyle = 'rgba(214,180,130,0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  circlePath(ctx, 0, 0, size * 0.2);
  ctx.fillStyle = '#F07C1E';
  ctx.fill();
  circlePath(ctx, 0, 0, size * 0.09);
  ctx.fillStyle = '#C2500C';
  ctx.fill();
  ctx.restore();
}

// পাশ থেকে দেখা শিউলি (বোঁটাসহ)
function shiuliSide(ctx, x, y, size, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, size * 1.05);
  ctx.strokeStyle = '#F07C1E';
  ctx.lineWidth = size * 0.17;
  ctx.lineCap = 'round';
  ctx.stroke();
  shadow(ctx, 'rgba(120,80,30,0.18)', 6, 0, 2);
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.45, size * 0.2, size * 0.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function wreath(ctx, cx, cy, rad, a0, a1, seed) {
  const r = rng(seed);
  const n = 10;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    leaf(ctx, px, py, 78 + r() * 34, a + Math.PI / 2 + (r() - 0.5) * 0.8, i % 2 ? '#7FA07A' : '#5F8A5C');
    leaf(ctx, px, py, 60 + r() * 26, a - Math.PI / 2 + (r() - 0.5) * 0.8, '#9DBB94');
    if (i % 3 === 1) leaf(ctx, px, py, 54 + r() * 20, a + (r() - 0.5) * 0.6, '#6E9669');
  }
  const a = (a0 + a1) / 2;
  shiuliSide(ctx, cx + Math.cos(a - 0.18) * (rad + 58), cy + Math.sin(a - 0.18) * (rad + 58), 34, a + Math.PI / 2);
  shiuliSide(ctx, cx + Math.cos(a + 0.22) * (rad + 50), cy + Math.sin(a + 0.22) * (rad + 50), 28, a + Math.PI / 2 + 0.5);
  for (let i = 0; i < 5; i++) {
    const t = a0 + (a1 - a0) * (0.06 + (0.88 * i) / 4) + (r() - 0.5) * 0.08;
    const rr = rad + (r() - 0.5) * 30;
    shiuli(ctx, cx + Math.cos(t) * rr, cy + Math.sin(t) * rr, 40 + r() * 14, r() * Math.PI);
  }
}

function bandaid(ctx, x, y, w, h, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  shadow(ctx, 'rgba(60,0,20,0.35)', 14, 2, 7);
  roundRectPath(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = '#F6CDAA';
  ctx.fill();
  noShadow(ctx);
  ctx.strokeStyle = 'rgba(170,110,70,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  roundRectPath(ctx, -w * 0.17, -h * 0.36, w * 0.34, h * 0.72, 8);
  ctx.fillStyle = '#E9B38C';
  ctx.fill();
  ctx.fillStyle = 'rgba(160,100,60,0.45)';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        circlePath(ctx, side * (w * 0.27 + i * w * 0.055), (j - 0.5) * h * 0.36, 2.6);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function cloudPath(ctx, x, y, s) {
  ctx.beginPath();
  const parts = [
    [-0.62, 0.14, 0.4],
    [-0.24, -0.16, 0.54],
    [0.3, -0.08, 0.48],
    [0.68, 0.18, 0.36],
    [0.02, 0.24, 0.46],
  ];
  for (const [dx, dy, rr] of parts) {
    ctx.moveTo(x + dx * s + rr * s, y + dy * s);
    ctx.arc(x + dx * s, y + dy * s, rr * s, 0, Math.PI * 2);
  }
}

function cuteCloud(ctx, x, y, s, tear) {
  ctx.save();
  shadow(ctx, 'rgba(110,90,200,0.2)', 24, 0, 10);
  cloudPath(ctx, x, y, s);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  noShadow(ctx);
  ctx.fillStyle = '#4F4380';
  circlePath(ctx, x - s * 0.22, y + s * 0.08, s * 0.055);
  ctx.fill();
  circlePath(ctx, x + s * 0.22, y + s * 0.08, s * 0.055);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y + s * 0.36, s * 0.11, Math.PI * 1.15, Math.PI * 1.85);
  ctx.strokeStyle = '#4F4380';
  ctx.lineWidth = s * 0.04;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,140,170,0.55)';
  ctx.beginPath();
  ctx.ellipse(x - s * 0.4, y + s * 0.22, s * 0.09, s * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + s * 0.4, y + s * 0.22, s * 0.09, s * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();
  if (tear) {
    const tx = x - s * 0.25;
    const ty = y + s * 0.2;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.bezierCurveTo(tx + s * 0.07, ty + s * 0.1, tx + s * 0.06, ty + s * 0.17, tx, ty + s * 0.17);
    ctx.bezierCurveTo(tx - s * 0.06, ty + s * 0.17, tx - s * 0.07, ty + s * 0.1, tx, ty);
    ctx.fillStyle = '#7CC4FF';
    ctx.fill();
  }
  ctx.restore();
}

function floatHearts(ctx, spots, seed, fill, line) {
  const r = rng(seed);
  for (const [x, y, s] of spots) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((r() - 0.5) * 0.7);
    heartPath(ctx, 0, 0, s * 2);
    if (r() > 0.45) {
      ctx.fillStyle = fill;
      ctx.fill();
    } else {
      ctx.lineWidth = 3;
      ctx.strokeStyle = line;
      ctx.stroke();
    }
    ctx.restore();
  }
}

// চার কোণে ছোট তারা/ফুলের মতো অলংকারসহ সরু ফ্রেম
function frame(ctx, inset, color, lw = 2, r = 28) {
  ctx.save();
  roundRectPath(ctx, inset, inset, W - inset * 2, H - inset * 2, r);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
  ctx.restore();
}

const endsWithPunct = (t) => /[।!?.…,]$/.test(t.trim());

/* ---------- ডিজাইনগুলো ---------- */

const blush = {
  id: 'blush',
  name: 'গোলাপি আবেশ',
  pal: ['#FFD6E0', '#FFA3BA', '#FFFFFF'],
  slot: { x: 290, y: 176, w: 500, h: 506 },
  draw(ctx, d) {
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, H, ['#FFE6EE', '#FFDDE7', '#FFEFF2']);
    ctx.fillRect(0, 0, W, H);
    glow(ctx, 540, 430, 620, [255, 246, 248], 0.55);
    glow(ctx, 60, 120, 420, [255, 190, 208], 0.38);
    glow(ctx, 1040, 1300, 460, [255, 214, 196], 0.45);
    grain(ctx, 0.05, 'overlay');
    frame(ctx, 38, 'rgba(194,37,92,0.2)');
    floatHearts(
      ctx,
      [
        [150, 330, 22],
        [118, 560, 14],
        [178, 720, 10],
        [930, 300, 16],
        [966, 520, 24],
        [905, 690, 11],
      ],
      21,
      'rgba(214,70,110,0.28)',
      'rgba(214,70,110,0.4)'
    );
    sparkle(ctx, 205, 210, 13, 'rgba(255,255,255,0.95)');
    sparkle(ctx, 880, 220, 10, 'rgba(214,70,110,0.45)');
    sparkle(ctx, 885, 790, 12, 'rgba(255,255,255,0.95)');

    const s = this.slot;
    ctx.save();
    archPath(ctx, s.x - 34, s.y - 34, s.w + 68, s.h + 68, 26);
    ctx.strokeStyle = 'rgba(194,37,92,0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    ctx.save();
    shadow(ctx, 'rgba(150,40,80,0.26)', 50, 0, 20);
    archPath(ctx, s.x - 16, s.y - 16, s.w + 32, s.h + 32, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    ctx.save();
    archPath(ctx, s.x, s.y, s.w, s.h, 10);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    // ফ্রেমের নিচে ছোট্ট হার্ট ব্যাজ
    const by = s.y + s.h + 16;
    ctx.save();
    shadow(ctx, 'rgba(150,40,80,0.25)', 14, 0, 5);
    circlePath(ctx, W / 2, by, 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    heartPath(ctx, W / 2, by + 1, 30);
    ctx.fillStyle = '#E2416F';
    ctx.fill();

    textLine(ctx, toLine(d.to), W / 2, 106, { role: 'serif', style: 'italic', size: 42, color: '#A3385F', maxW: 800 });
    textLine(ctx, d.headline, W / 2, 836, {
      role: 'script',
      size: 140,
      color: linGrad(ctx, 0, 770, 0, 910, ['#E8487A', '#B0174A']),
      maxW: 860,
    });
    textBlock(ctx, d, {
      top: 912,
      bottom: 1296,
      msg: { role: 'serif', size: 40, min: 27, lh: 1.62, color: '#5B2A3C' },
      sig: { label: { color: '#A3385F' }, name: { color: '#C2255C' } },
    });
  },
};

const night = {
  id: 'night',
  name: 'তারার রাত',
  pal: ['#2B2D6E', '#5B3D8C', '#F6D98B'],
  slot: { x: 298, y: 212, w: 484, h: 484 },
  draw(ctx, d) {
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, H, ['#070B26', '#151947', '#3B2466']);
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    glow(ctx, 540, 450, 520, [90, 70, 190], 0.22);
    glow(ctx, 980, 980, 460, [190, 80, 160], 0.14);
    glow(ctx, 100, 1250, 480, [110, 90, 220], 0.18);
    ctx.restore();
    // গাঢ় রঙের গ্রেডিয়েন্টে দাগ (banding) না পড়ার জন্য হালকা দানা
    grain(ctx, 0.07, 'overlay');
    const r = rng(33);
    for (let i = 0; i < 230; i++) {
      const x = r() * W;
      const y = r() * H;
      const sz = r() ** 3 * 2.4 + 0.5;
      ctx.globalAlpha = 0.25 + r() * 0.7;
      ctx.fillStyle = r() > 0.85 ? '#FFE9B8' : '#FFFFFF';
      circlePath(ctx, x, y, sz);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const [x, y, s] of [
      [128, 168, 15],
      [962, 600, 13],
      [140, 780, 11],
      // লেখার ঘরের (x ১৩০..৯৫০) বাইরে, যাতে লম্বা লাইনের শেষে তারা গায়ে না লাগে
      [998, 1010, 12],
      [96, 1200, 9],
      [300, 92, 8],
    ]) {
      glow(ctx, x, y, s * 3, [255, 240, 200], 0.45);
      sparkle(ctx, x, y, s, '#FFF6DD');
    }
    moon(ctx, 905, 160, 50);
    frame(ctx, 38, 'rgba(246,217,139,0.45)', 2, 22);
    frame(ctx, 50, 'rgba(246,217,139,0.18)', 1, 16);

    const s = this.slot;
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    const R = s.w / 2;
    ctx.save();
    shadow(ctx, 'rgba(246,210,130,0.55)', 70);
    circlePath(ctx, cx, cy, R + 12);
    ctx.fillStyle = '#F3D58C';
    ctx.fill();
    ctx.restore();
    circlePath(ctx, cx, cy, R + 12);
    ctx.fillStyle = linGrad(ctx, cx - R, cy - R, cx + R, cy + R, ['#FFF1C4', '#E0A84F', '#FCE3A1']);
    ctx.fill();
    ctx.save();
    circlePath(ctx, cx, cy, R);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    ctx.save();
    circlePath(ctx, cx, cy, R + 38);
    ctx.strokeStyle = 'rgba(246,217,139,0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 10]);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
    for (const a of [-0.7, 2.5, 0.95]) {
      sparkle(ctx, cx + (R + 38) * Math.cos(a), cy + (R + 38) * Math.sin(a), a === 0.95 ? 9 : 14, '#F6D98B');
    }

    textLine(ctx, toLine(d.to), W / 2, 120, { role: 'serif', style: 'italic', size: 42, color: '#D6CEFF', maxW: 680 });
    textLine(ctx, d.headline, W / 2, 836, {
      role: 'script',
      size: 142,
      color: linGrad(ctx, 0, 770, 0, 900, ['#FFF0C2', '#E2A44C']),
      maxW: 860,
      glowColor: 'rgba(246,200,110,0.5)',
      glowBlur: 30,
    });
    textBlock(ctx, d, {
      top: 912,
      bottom: 1290,
      msg: { role: 'serif', size: 40, min: 27, lh: 1.62, color: '#ECE8FF' },
      sig: { label: { color: '#BDB4F0' }, name: { color: '#F6D98B' } },
    });
  },
};

const letter = {
  id: 'letter',
  name: 'পুরনো চিঠি',
  pal: ['#EBDDC0', '#CDB48A', '#FFF8EC'],
  slot: { x: 300, y: 128, w: 480, h: 470 },
  draw(ctx, d) {
    ctx.fillStyle = '#F2E6CE';
    ctx.fillRect(0, 0, W, H);
    const rg = ctx.createRadialGradient(W / 2, H * 0.45, 180, W / 2, H / 2, 900);
    rg.addColorStop(0, 'rgba(255,250,238,0.9)');
    rg.addColorStop(1, 'rgba(190,150,100,0.45)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
    const r = rng(5);
    ctx.save();
    ctx.strokeStyle = 'rgba(140,100,60,0.07)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 240; i++) {
      const x = r() * W;
      const y = r() * H;
      const a = r() * Math.PI;
      const l = 6 + r() * 22;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    ctx.restore();
    glow(ctx, 130, 1180, 210, [180, 130, 70], 0.1);
    grain(ctx, 0.1, 'multiply');
    postmark(ctx, 940, 160, 74, d.date, 'rgba(139,46,31,0.42)');

    // পোলারয়েড
    const s = this.slot;
    const cx = s.x + s.w / 2;
    const cy = 400;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.04);
    ctx.translate(-cx, -cy);
    ctx.save();
    shadow(ctx, 'rgba(80,50,20,0.3)', 40, 6, 18);
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(s.x - 28, s.y - 28, s.w + 56, s.h + 140);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.w, s.h);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(s.x, s.y, s.w, s.h);
    textLine(ctx, toLine(d.to), cx, s.y + s.h + 58, { role: 'script', size: 46, color: '#3E2A1E', maxW: s.w - 20 });
    ctx.restore();
    tape(ctx, cx + 8, s.y - 28, 230, 58, 0.07, 'rgba(222,190,150,0.8)');

    ctx.save();
    ctx.translate(W / 2, 828);
    ctx.rotate(-0.025);
    textLine(ctx, d.headline, 0, 0, { role: 'script', size: 132, color: '#8B2E1F', maxW: 860 });
    ctx.restore();

    const { fit, ys } = message(ctx, d, {
      top: 896,
      bottom: 1146,
      role: 'serif',
      style: 'italic',
      size: 39,
      min: 27,
      lh: 1.72,
      maxW: 800,
      color: '#3E2A1E',
    });
    ctx.save();
    ctx.strokeStyle = 'rgba(150,110,70,0.26)';
    ctx.lineWidth = 1.5;
    for (const ly of ys) {
      ctx.beginPath();
      ctx.moveTo(120, ly + fit.lineH * 0.42);
      ctx.lineTo(960, ly + fit.lineH * 0.42);
      ctx.stroke();
    }
    ctx.restore();
    if (d.from) {
      textLine(ctx, signOff(d.message), 944, 1198, { role: 'serif', style: 'italic', size: 34, color: '#6B4A33', align: 'right' });
      textLine(ctx, d.from, 944, 1256, { role: 'script', size: 54, color: '#3E2A1E', align: 'right', maxW: 600 });
    }
    waxSeal(ctx, 172, 1226, 64);
  },
};

const heartT = {
  id: 'heart',
  name: 'জোড়া লাগা মন',
  pal: ['#FFB3C6', '#F06292', '#FFFFFF'],
  slot: { x: 255, y: 160, w: 570, h: 514 },
  draw(ctx, d) {
    const g = ctx.createRadialGradient(540, 470, 60, 540, 620, 980);
    g.addColorStop(0, '#EE5577');
    g.addColorStop(0.5, '#BE1E48');
    g.addColorStop(1, '#560A22');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const r = rng(8);
    for (let i = 0; i < 40; i++) {
      const x = r() * W;
      const y = r() * H;
      const sz = 12 + r() * 24;
      ctx.globalAlpha = 0.04 + r() * 0.08;
      heartPath(ctx, x, y, sz);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    grain(ctx, 0.05, 'overlay');
    const s = this.slot;
    const hcx = s.x + s.w / 2;
    ctx.save();
    puffyHeartPath(ctx, hcx, s.y - 30, s.w + 60, s.h + 60);
    ctx.setLineDash([20, 15]);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.stroke();
    ctx.restore();
    ctx.save();
    shadow(ctx, 'rgba(60,0,20,0.5)', 50, 0, 20);
    puffyHeartPath(ctx, hcx, s.y - 13, s.w + 26, s.h + 26);
    ctx.fillStyle = '#FFF4F6';
    ctx.fill();
    ctx.restore();
    ctx.save();
    puffyHeartPath(ctx, hcx, s.y, s.w, s.h);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    bandaid(ctx, hcx + s.w * 0.33, s.y + s.h * 0.1, 200, 66, -0.6);
    sparkle(ctx, 140, 230, 15, 'rgba(255,255,255,0.85)');
    sparkle(ctx, 950, 660, 11, 'rgba(255,255,255,0.8)');
    sparkle(ctx, 112, 690, 8, 'rgba(255,255,255,0.7)');

    textLine(ctx, toLine(d.to), W / 2, 88, { role: 'serif', style: 'italic', size: 42, color: '#FFD3DE', maxW: 820 });
    textLine(ctx, d.headline, W / 2, 838, {
      role: 'script',
      size: 142,
      color: '#FFFFFF',
      maxW: 880,
      glowColor: 'rgba(80,0,25,0.45)',
      glowBlur: 26,
    });
    textBlock(ctx, d, {
      top: 914,
      bottom: 1294,
      msg: { role: 'serif', size: 40, min: 27, lh: 1.62, color: '#FFE3EA' },
      sig: { label: { color: '#FFC2D1' }, name: { color: '#FFFFFF' } },
    });
  },
};

const rain = {
  id: 'rain',
  name: 'বৃষ্টিভেজা',
  pal: ['#7C93A6', '#3E5163', '#DCE6EE'],
  slot: { x: 0, y: 0, w: 1080, h: 860 },
  draw(ctx, d) {
    ctx.fillStyle = '#232F3B';
    ctx.fillRect(0, 0, W, H);
    const s = this.slot;
    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.w, s.h);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.fillStyle = 'rgba(60,95,130,0.16)';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.restore();
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, 280, ['rgba(20,28,36,0.6)', 'rgba(20,28,36,0)']);
    ctx.fillRect(0, 0, W, 280);
    ctx.fillStyle = linGrad(ctx, 0, 470, 0, 862, [
      [0, 'rgba(35,47,59,0)'],
      [0.6, 'rgba(35,47,59,0.88)'],
      [1, '#232F3B'],
    ]);
    ctx.fillRect(0, 470, W, 392);
    ctx.fillStyle = linGrad(ctx, 0, 860, 0, H, ['#232F3B', '#171F28']);
    ctx.fillRect(0, 860, W, H - 860);

    const r = rng(77);
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 160; i++) {
      const x = r() * W * 1.1 - 20;
      const y = r() * H;
      const l = 30 + r() * 80;
      const inText = y > 780;
      ctx.strokeStyle = `rgba(220,235,250,${(inText ? 0.03 : 0.07) + r() * (inText ? 0.06 : 0.15)})`;
      ctx.lineWidth = 1 + r() * 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - l * 0.18, y + l);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 40; i++) {
      const x = r() * W;
      let y = r() * H;
      if (y > 700 && x > 80 && x < 1000) y = r() * 660;
      drop(ctx, x, y, 4 + r() ** 2 * 14);
    }
    grain(ctx, 0.06, 'overlay');

    textLine(ctx, toLine(d.to), 76, 104, {
      role: 'serif',
      style: 'italic',
      size: 44,
      color: 'rgba(255,255,255,0.96)',
      align: 'left',
      maxW: 928,
      glowColor: 'rgba(0,0,0,0.5)',
      glowBlur: 18,
    });
    textLine(ctx, d.headline, W / 2, 870, {
      role: 'script',
      size: 160,
      color: '#FFFFFF',
      maxW: 900,
      glowColor: 'rgba(0,0,0,0.4)',
      glowBlur: 30,
    });
    textBlock(ctx, d, {
      top: 944,
      bottom: 1300,
      msg: { role: 'sans', weight: 400, size: 40, min: 26, lh: 1.6, color: '#D9E4EE', maxW: 840 },
      sig: { label: { color: '#9FB6C9' }, name: { color: '#EEF4F8', size: 54 } },
    });
  },
};

const shiuliT = {
  id: 'shiuli',
  name: 'শিউলি সকাল',
  pal: ['#EAF2E4', '#C6DABD', '#FFFFFF'],
  slot: { x: 300, y: 214, w: 480, h: 480 },
  draw(ctx, d) {
    ctx.fillStyle = '#FFF6E8';
    ctx.fillRect(0, 0, W, H);
    glow(ctx, 540, 460, 640, [255, 253, 247], 0.9);
    glow(ctx, 1010, 70, 400, [255, 210, 150], 0.35);
    glow(ctx, 70, 1300, 440, [205, 228, 195], 0.5);
    grain(ctx, 0.07, 'multiply');
    const s = this.slot;
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    const R = s.w / 2;
    circlePath(ctx, cx, cy, R + 24);
    ctx.strokeStyle = '#8DAA8B';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.save();
    circlePath(ctx, cx, cy, R + 44);
    ctx.strokeStyle = 'rgba(198,161,91,0.65)';
    ctx.lineWidth = 3;
    ctx.setLineDash([1, 11]);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
    ctx.save();
    shadow(ctx, 'rgba(110,80,40,0.25)', 40, 0, 14);
    circlePath(ctx, cx, cy, R + 9);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    ctx.save();
    circlePath(ctx, cx, cy, R);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    wreath(ctx, cx, cy, R + 26, 2.0, 3.3, 3);
    wreath(ctx, cx, cy, R + 26, -1.2, -0.25, 4);

    const fallen = [
      [96, 150, 34, 0.3],
      [200, 70, 24, 1.2],
      [985, 1290, 34, 2],
      [80, 1290, 30, 1.1],
      [1010, 780, 22, 0.2],
      [66, 640, 22, 2.4],
      [960, 120, 22, 0.9],
    ];
    fallen.forEach(([x, y, sz, rot], i) => (i % 3 === 2 ? shiuliSide(ctx, x, y, sz, rot) : shiuli(ctx, x, y, sz, rot)));

    textLine(ctx, toLine(d.to), W / 2, 112, { role: 'serif', style: 'italic', size: 42, color: '#6B4F2A', maxW: 720 });
    textLine(ctx, d.headline, W / 2, 842, { role: 'script', size: 142, color: '#D9661F', maxW: 860 });
    textBlock(ctx, d, {
      top: 912,
      bottom: 1294,
      msg: { role: 'serif', size: 40, min: 27, lh: 1.62, color: '#4B3B2A' },
      sig: { label: { color: '#7C8F6E' }, name: { color: '#4F7A55' } },
    });
  },
};

const minimal = {
  id: 'minimal',
  name: 'নীরব কথা',
  pal: ['#DDD6CC', '#B5AA9D', '#F4F0E9'],
  slot: { x: 80, y: 146, w: 920, h: 566 },
  draw(ctx, d) {
    ctx.fillStyle = '#F5F1EA';
    ctx.fillRect(0, 0, W, H);
    grain(ctx, 0.08, 'multiply');
    const latin = isLatin(d.message);
    textLine(ctx, latin ? 'A NOTE FOR YOU' : 'একান্ত চিঠি', 80, 94, { role: 'sans', weight: 600, size: 25, color: '#857B72', align: 'left' });
    textLine(ctx, d.date, 1000, 94, { role: 'sans', weight: 500, size: 25, color: '#857B72', align: 'right' });
    ctx.fillStyle = '#2A2522';
    ctx.fillRect(80, 120, 920, 2);
    const s = this.slot;
    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.w, s.h);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    textLine(ctx, toLine(d.to), 80, 770, { role: 'serif', style: 'italic', size: 40, color: '#5B524B', align: 'left', maxW: 920 });

    // বড় শিরোনাম, শেষে লাল দাঁড়ি/ফুলস্টপ
    const hst = { role: 'display', weight: 700, size: 120 };
    const hsz = textLine(ctx, d.headline, 76, 876, { ...hst, color: '#1F1B18', align: 'left', maxW: 860 });
    if (!endsWithPunct(d.headline)) {
      const f = fontFor(hst, d.headline);
      ctx.font = fontStr(f, hsz);
      const hw = ctx.measureText(d.headline).width;
      const en = isLatin(d.headline);
      textLine(ctx, en ? '.' : '।', 76 + hw + (en ? -hsz * 0.03 : -hsz * 0.12), 876, { ...hst, size: hsz, color: '#C2415B', align: 'left' });
    }
    ctx.fillStyle = '#C2415B';
    ctx.fillRect(82, 952, 110, 5);
    message(ctx, d, {
      top: 984,
      bottom: 1218,
      x: 80,
      align: 'left',
      valign: 'top',
      balanced: false,
      maxW: 920,
      role: 'serif',
      size: 36,
      min: 26,
      lh: 1.6,
      color: '#3A332E',
    });
    ctx.fillStyle = 'rgba(42,37,34,0.18)';
    ctx.fillRect(80, 1232, 920, 1.5);
    heartPath(ctx, 94, 1282, 26);
    ctx.fillStyle = '#C2415B';
    ctx.fill();
    signature(ctx, d, 1000, 1294, { align: 'right', maxW: 760, label: { size: 30, color: '#6E655E' }, name: { size: 50, color: '#1F1B18' } });
  },
};

const cloudy = {
  id: 'cloudy',
  name: 'মেঘলা মন',
  pal: ['#D6E4FF', '#F1D9FF', '#FFFFFF'],
  slot: { x: 310, y: 214, w: 460, h: 460 },
  draw(ctx, d) {
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, H, [
      [0, '#CFE6FF'],
      [0.55, '#E6DCFF'],
      [1, '#FFE1EF'],
    ]);
    ctx.fillRect(0, 0, W, H);
    glow(ctx, 860, 120, 300, [255, 255, 255], 0.6);
    glow(ctx, 200, 1150, 360, [255, 255, 255], 0.45);
    const colors = ['#FFB3C1', '#FFD6A5', '#FDFFB6', '#CAFFBF', '#A0E7FF', '#C9B6FF'];
    ctx.save();
    ctx.globalAlpha = 0.85;
    colors.forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(540, 790, 470 - i * 24, Math.PI, Math.PI * 2);
      ctx.strokeStyle = c;
      ctx.lineWidth = 24;
      ctx.stroke();
    });
    ctx.restore();
    for (const [x, y, sz] of [
      [150, 150, 60],
      [945, 250, 46],
      [900, 1190, 38],
    ]) {
      ctx.save();
      shadow(ctx, 'rgba(110,90,200,0.15)', 18, 0, 6);
      cloudPath(ctx, x, y, sz);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fill();
      ctx.restore();
    }
    const s = this.slot;
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.03);
    ctx.translate(-cx, -cy);
    ctx.save();
    shadow(ctx, 'rgba(110,90,200,0.3)', 40, 0, 16);
    roundRectPath(ctx, s.x - 20, s.y - 20, s.w + 40, s.h + 40, 52);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRectPath(ctx, s.x, s.y, s.w, s.h, 34);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    ctx.restore();
    cuteCloud(ctx, 138, 790, 104, true);
    cuteCloud(ctx, 942, 790, 104, false);
    floatHearts(
      ctx,
      [
        [205, 470, 18],
        [880, 470, 15],
        [990, 640, 11],
        [80, 980, 13],
      ],
      4,
      'rgba(255,92,138,0.55)',
      'rgba(255,92,138,0.7)'
    );
    sparkle(ctx, 250, 300, 13, '#9C8CFF');
    sparkle(ctx, 840, 160, 10, '#FF8FB1');
    sparkle(ctx, 1000, 1000, 11, '#9C8CFF');

    textLine(ctx, toLine(d.to), W / 2, 104, { role: 'round', weight: 600, size: 42, color: '#6A5ACD', maxW: 640 });
    textLine(ctx, d.headline, W / 2, 868, {
      role: 'round',
      weight: 800,
      size: 112,
      color: '#FF5C8A',
      maxW: 540,
      stroke: '#FFFFFF',
      strokeW: 18,
    });
    textBlock(ctx, d, {
      top: 940,
      bottom: 1296,
      gap: 36,
      sigH: 50,
      msg: { role: 'round', weight: 500, size: 37, min: 25, lh: 1.55, color: '#54467F', maxW: 820 },
      sig: {
        label: { role: 'round', style: 'normal', weight: 500, size: 32, color: '#8E7CFF' },
        name: { role: 'round', weight: 700, size: 44, color: '#FF5C8A' },
      },
    });
  },
};

export const TEMPLATES = [blush, night, letter, heartT, rain, shiuliT, minimal, cloudy];
export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
