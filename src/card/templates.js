import {
  W,
  H,
  F,
  rng,
  glow,
  grain,
  shadow,
  noShadow,
  heartPath,
  roundRectPath,
  archPath,
  circlePath,
  sparkle,
  photoOrPlaceholder,
  fitText,
  drawText,
  textLine,
  toLine,
  headFont,
  isLatin,
  fontStr,
} from './render.js';

/* ---------- ছোট ছোট অলংকার ---------- */

function moon(ctx, x, y, r) {
  glow(ctx, x, y, r * 3.4, [255, 236, 190], 0.22);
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

function drop(ctx, x, y, r) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x + r * 0.12, y + r * 0.22, r, r * 1.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10,20,30,0.2)';
  ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.1)');
  g.addColorStop(1, 'rgba(255,255,255,0.38)');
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

// শিউলি ফুল — সাদা পাপড়ি, কমলা বোঁটা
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

const endsWithPunct = (t) => /[।!?.…,]$/.test(t.trim());

/* ---------- ডিজাইনগুলো ---------- */

const blush = {
  id: 'blush',
  name: 'গোলাপি আবেশ',
  pal: ['#FFC9D6', '#FF8FAB', '#FFFFFF'],
  slot: { x: 255, y: 172, w: 570, h: 600 },
  draw(ctx, d) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFE4EC');
    g.addColorStop(0.5, '#FFD3DF');
    g.addColorStop(1, '#FFF0F3');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    glow(ctx, 110, 200, 320, [255, 170, 192], 0.55);
    glow(ctx, 990, 450, 330, [255, 196, 160], 0.45);
    glow(ctx, 150, 1180, 380, [255, 168, 200], 0.42);
    glow(ctx, 1000, 1260, 280, [255, 214, 190], 0.5);
    floatHearts(
      ctx,
      [
        [110, 430, 32],
        [175, 650, 20],
        [930, 210, 28],
        [965, 700, 38],
        [890, 520, 16],
        [125, 880, 22],
        [70, 300, 15],
        [1010, 900, 18],
        [80, 1080, 16],
        [1000, 1100, 22],
      ],
      21,
      'rgba(214,74,112,0.32)',
      'rgba(214,74,112,0.42)'
    );
    sparkle(ctx, 200, 150, 14, 'rgba(255,255,255,0.9)');
    sparkle(ctx, 880, 820, 12, 'rgba(255,255,255,0.9)');
    sparkle(ctx, 950, 130, 9, 'rgba(214,74,112,0.5)');
    const s = this.slot;
    ctx.save();
    archPath(ctx, s.x - 36, s.y - 36, s.w + 72, s.h + 72);
    ctx.strokeStyle = 'rgba(201,24,74,0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    ctx.save();
    shadow(ctx, 'rgba(150,40,80,0.28)', 60, 0, 24);
    archPath(ctx, s.x - 14, s.y - 14, s.w + 28, s.h + 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    ctx.save();
    archPath(ctx, s.x, s.y, s.w, s.h);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    textLine(ctx, toLine(d.to), W / 2, 84, { family: F.tiro, style: 'italic', size: 46, color: '#9A3558', maxW: 880 });
    const hf = headFont(d.headline);
    textLine(ctx, d.headline, W / 2, 805, {
      family: hf.family,
      size: 168 * hf.scale,
      color: '#C2185B',
      maxW: 900,
      stroke: '#FFE1E9',
      strokeW: 24,
    });
    const fit = fitText(ctx, d.message, { family: F.tiro, maxW: 840, maxH: 280, max: 44, min: 28, lh: 1.6 });
    drawText(ctx, fit, { x: W / 2, y: 895, h: 280, color: '#5A2A3B' });
    if (d.from) textLine(ctx, `— ${d.from}`, W / 2, 1245, { family: F.galada, size: 46, color: '#C2185B', maxW: 800 });
  },
};

const letter = {
  id: 'letter',
  name: 'পুরনো চিঠি',
  pal: ['#EBDDC0', '#CDB48A', '#FFF8EC'],
  slot: { x: 300, y: 125, w: 480, h: 480 },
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
    ctx.strokeStyle = 'rgba(140,100,60,0.08)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 260; i++) {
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
    glow(ctx, 920, 170, 170, [180, 130, 70], 0.1);
    glow(ctx, 130, 1180, 210, [180, 130, 70], 0.1);
    grain(ctx, 0.1, 'multiply');

    // পোলারয়েড
    const s = this.slot;
    const cx = s.x + s.w / 2;
    const cy = 410;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.045);
    ctx.translate(-cx, -cy);
    ctx.save();
    shadow(ctx, 'rgba(80,50,20,0.32)', 40, 6, 18);
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(s.x - 30, s.y - 30, s.w + 60, s.h + 150);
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
    textLine(ctx, toLine(d.to), cx, s.y + s.h + 60, { family: F.galada, size: 48, color: '#3E2A1E', maxW: s.w - 10 });
    ctx.restore();
    tape(ctx, cx + 8, s.y - 30, 230, 60, 0.07, 'rgba(222,190,150,0.8)');

    const hf = headFont(d.headline);
    ctx.save();
    ctx.translate(W / 2, 835);
    ctx.rotate(-0.025);
    textLine(ctx, d.headline, 0, 0, { family: hf.family, size: 136 * hf.scale, color: '#8B2E1F', maxW: 880 });
    ctx.restore();

    const fit = fitText(ctx, d.message, { family: F.tiro, style: 'italic', maxW: 820, maxH: 250, max: 40, min: 27, lh: 1.7 });
    const ys = drawText(ctx, fit, { x: W / 2, y: 905, h: 250, color: '#3E2A1E' });
    ctx.save();
    ctx.strokeStyle = 'rgba(150,110,70,0.28)';
    ctx.lineWidth = 1.5;
    for (const ly of ys) {
      ctx.beginPath();
      ctx.moveTo(120, ly + fit.lineH * 0.42);
      ctx.lineTo(960, ly + fit.lineH * 0.42);
      ctx.stroke();
    }
    ctx.restore();
    if (d.from) {
      textLine(ctx, 'ইতি,', 940, 1200, { family: F.tiro, style: 'italic', size: 36, color: '#6B4A33', align: 'right' });
      textLine(ctx, d.from, 940, 1262, { family: F.galada, size: 50, color: '#3E2A1E', align: 'right', maxW: 620 });
    }
    waxSeal(ctx, 170, 1228, 66);
  },
};

const night = {
  id: 'night',
  name: 'তারার রাত',
  pal: ['#2A2A6A', '#5B3D8C', '#F6D98B'],
  slot: { x: 275, y: 200, w: 530, h: 530 },
  draw(ctx, d) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#060A23');
    g.addColorStop(0.5, '#171A4A');
    g.addColorStop(1, '#3F2667');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    glow(ctx, 180, 320, 440, [110, 70, 190], 0.35);
    glow(ctx, 920, 880, 480, [200, 80, 160], 0.25);
    glow(ctx, 540, 1260, 540, [120, 90, 220], 0.3);
    ctx.restore();
    const r = rng(33);
    for (let i = 0; i < 260; i++) {
      const x = r() * W;
      const y = r() * H;
      const sz = r() ** 3 * 2.6 + 0.5;
      ctx.globalAlpha = 0.25 + r() * 0.75;
      ctx.fillStyle = r() > 0.85 ? '#FFE9B8' : '#FFFFFF';
      circlePath(ctx, x, y, sz);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const tw = [
      [120, 150, 16],
      [965, 560, 14],
      [150, 760, 12],
      [940, 1090, 15],
      [90, 1190, 10],
      [1000, 320, 10],
      [300, 80, 9],
      [740, 1300, 10],
    ];
    for (const [x, y, s] of tw) {
      glow(ctx, x, y, s * 3, [255, 240, 200], 0.5);
      sparkle(ctx, x, y, s, '#FFF6DD');
    }
    moon(ctx, 905, 150, 56);

    const s = this.slot;
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    const R = s.w / 2;
    ctx.save();
    shadow(ctx, 'rgba(246,210,130,0.6)', 70);
    circlePath(ctx, cx, cy, R + 12);
    ctx.fillStyle = '#F3D58C';
    ctx.fill();
    ctx.restore();
    const ring = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    ring.addColorStop(0, '#FFF1C4');
    ring.addColorStop(0.5, '#E0A84F');
    ring.addColorStop(1, '#FCE3A1');
    circlePath(ctx, cx, cy, R + 12);
    ctx.fillStyle = ring;
    ctx.fill();
    ctx.save();
    circlePath(ctx, cx, cy, R);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    ctx.save();
    circlePath(ctx, cx, cy, R + 36);
    ctx.strokeStyle = 'rgba(246,217,139,0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 10]);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
    for (const a of [-0.75, 2.45, 0.9]) {
      sparkle(ctx, cx + (R + 36) * Math.cos(a), cy + (R + 36) * Math.sin(a), a === 0.9 ? 9 : 15, '#F6D98B');
    }

    textLine(ctx, toLine(d.to), W / 2, 110, { family: F.tiro, style: 'italic', size: 44, color: '#CFC8F5', maxW: 760 });
    const hf = headFont(d.headline);
    const hg = ctx.createLinearGradient(0, 785, 0, 905);
    hg.addColorStop(0, '#FFF0C2');
    hg.addColorStop(1, '#E2A44C');
    textLine(ctx, d.headline, W / 2, 845, {
      family: hf.family,
      size: 150 * hf.scale,
      color: hg,
      maxW: 900,
      glowColor: 'rgba(246,200,110,0.55)',
      glowBlur: 30,
    });
    const fit = fitText(ctx, d.message, { family: F.tiro, maxW: 840, maxH: 260, max: 42, min: 28, lh: 1.62 });
    drawText(ctx, fit, { x: W / 2, y: 915, h: 260, color: '#ECE8FF' });
    if (d.from) textLine(ctx, `— ${d.from}`, W / 2, 1250, { family: F.galada, size: 44, color: '#F6D98B', maxW: 800 });
  },
};

const rain = {
  id: 'rain',
  name: 'বৃষ্টিভেজা',
  pal: ['#7C93A6', '#3E5163', '#DCE6EE'],
  slot: { x: 0, y: 0, w: 1080, h: 880 },
  draw(ctx, d) {
    ctx.fillStyle = '#26333F';
    ctx.fillRect(0, 0, W, H);
    const s = this.slot;
    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.w, s.h);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.fillStyle = 'rgba(60,95,130,0.18)';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.restore();
    let g = ctx.createLinearGradient(0, 0, 0, 260);
    g.addColorStop(0, 'rgba(20,28,36,0.55)');
    g.addColorStop(1, 'rgba(20,28,36,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 260);
    g = ctx.createLinearGradient(0, 500, 0, 882);
    g.addColorStop(0, 'rgba(38,51,63,0)');
    g.addColorStop(0.65, 'rgba(38,51,63,0.9)');
    g.addColorStop(1, '#26333F');
    ctx.fillStyle = g;
    ctx.fillRect(0, 500, W, 382);
    g = ctx.createLinearGradient(0, 880, 0, H);
    g.addColorStop(0, '#26333F');
    g.addColorStop(1, '#19222B');
    ctx.fillStyle = g;
    ctx.fillRect(0, 880, W, H - 880);

    const r = rng(77);
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 170; i++) {
      const x = r() * W * 1.1 - 20;
      const y = r() * H;
      const l = 30 + r() * 80;
      ctx.strokeStyle = `rgba(220,235,250,${0.06 + r() * 0.16})`;
      ctx.lineWidth = 1 + r() * 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - l * 0.18, y + l);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 46; i++) {
      const x = r() * W;
      let y = r() * H;
      if (y > 760 && x > 100 && x < 980) y = r() * 700;
      drop(ctx, x, y, 4 + r() ** 2 * 15);
    }
    grain(ctx, 0.06, 'overlay');

    textLine(ctx, toLine(d.to), 72, 104, {
      family: F.tiro,
      style: 'italic',
      size: 46,
      color: 'rgba(255,255,255,0.95)',
      align: 'left',
      maxW: 936,
      glowColor: 'rgba(0,0,0,0.5)',
      glowBlur: 18,
    });
    const hf = headFont(d.headline);
    textLine(ctx, d.headline, W / 2, 900, {
      family: hf.family,
      size: 172 * hf.scale,
      color: '#FFFFFF',
      maxW: 920,
      glowColor: 'rgba(0,0,0,0.4)',
      glowBlur: 30,
    });
    const fit = fitText(ctx, d.message, { family: F.hind, maxW: 850, maxH: 250, max: 40, min: 27, lh: 1.65 });
    drawText(ctx, fit, { x: W / 2, y: 975, h: 250, color: '#D9E4EE' });
    if (d.from) textLine(ctx, `— ${d.from}`, W / 2, 1272, { family: F.tiro, style: 'italic', size: 40, color: '#A7C0D4', maxW: 800 });
  },
};

const shiuliT = {
  id: 'shiuli',
  name: 'শিউলি সকাল',
  pal: ['#EAF2E4', '#C6DABD', '#FFFFFF'],
  slot: { x: 290, y: 210, w: 500, h: 500 },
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
      [100, 150, 36, 0.3],
      [205, 70, 26, 1.2],
      [980, 1280, 38, 2],
      [870, 1315, 27, 0.6],
      [80, 1285, 32, 1.1],
      [1010, 770, 24, 0.2],
      [62, 600, 24, 2.4],
      [975, 990, 22, 1.4],
      [960, 120, 22, 0.9],
    ];
    fallen.forEach(([x, y, sz, rot], i) => (i % 3 === 2 ? shiuliSide(ctx, x, y, sz, rot) : shiuli(ctx, x, y, sz, rot)));

    textLine(ctx, toLine(d.to), W / 2, 112, { family: F.tiro, style: 'italic', size: 44, color: '#6B4F2A', maxW: 780 });
    const hf = headFont(d.headline);
    textLine(ctx, d.headline, W / 2, 845, { family: hf.family, size: 150 * hf.scale, color: '#D9661F', maxW: 900 });
    const fit = fitText(ctx, d.message, { family: F.tiro, maxW: 840, maxH: 260, max: 41, min: 27, lh: 1.62 });
    drawText(ctx, fit, { x: W / 2, y: 912, h: 260, color: '#4B3B2A' });
    if (d.from) textLine(ctx, `— ${d.from}`, W / 2, 1248, { family: F.galada, size: 44, color: '#5E7F62', maxW: 760 });
  },
};

const minimal = {
  id: 'minimal',
  name: 'নীরব কথা',
  pal: ['#DDD6CC', '#B5AA9D', '#F4F0E9'],
  slot: { x: 70, y: 140, w: 940, h: 630 },
  draw(ctx, d) {
    ctx.fillStyle = '#F4F0E9';
    ctx.fillRect(0, 0, W, H);
    grain(ctx, 0.08, 'multiply');
    textLine(ctx, 'একান্ত চিঠি', 70, 90, { family: F.hind, weight: 500, size: 26, color: '#857B72', align: 'left' });
    textLine(ctx, d.date, 1010, 90, { family: F.hind, weight: 500, size: 26, color: '#857B72', align: 'right' });
    ctx.fillStyle = '#2A2522';
    ctx.fillRect(70, 114, 940, 2);
    const s = this.slot;
    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.w, s.h);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    textLine(ctx, toLine(d.to), 70, 815, { family: F.tiro, style: 'italic', size: 42, color: '#5B524B', align: 'left', maxW: 940 });
    const hsz = textLine(ctx, d.headline, 62, 950, { family: F.tiro, size: 168, color: '#1F1B18', align: 'left', maxW: 880 });
    if (!endsWithPunct(d.headline)) {
      // দাঁড়িটা আলাদা রঙে, অক্ষরের গা ঘেঁষে
      ctx.font = fontStr(hsz, F.tiro);
      const hw = Math.min(880, ctx.measureText(d.headline).width);
      const latin = isLatin(d.headline);
      ctx.fillStyle = '#C2415B';
      ctx.textAlign = 'left';
      ctx.fillText(latin ? '.' : '।', 62 + hw + (latin ? 4 : -hsz * 0.06), 950);
    }
    ctx.fillStyle = '#C2415B';
    ctx.fillRect(72, 1034, 120, 5);
    const fit = fitText(ctx, d.message, { family: F.tiro, maxW: 940, maxH: 180, max: 37, min: 26, lh: 1.6, balanced: false });
    drawText(ctx, fit, { x: 70, y: 1060, h: 180, color: '#3A332E', align: 'left', valign: 'top' });
    if (d.from) textLine(ctx, `— ${d.from}`, 1010, 1288, { family: F.tiro, style: 'italic', size: 38, color: '#1F1B18', align: 'right', maxW: 700 });
    heartPath(ctx, 84, 1288, 26);
    ctx.fillStyle = '#C2415B';
    ctx.fill();
  },
};

const heartT = {
  id: 'heart',
  name: 'জোড়া লাগা মন',
  pal: ['#FF9FB2', '#E8486F', '#FFFFFF'],
  slot: { x: 190, y: 150, w: 700, h: 634 },
  draw(ctx, d) {
    const g = ctx.createRadialGradient(540, 470, 60, 540, 620, 950);
    g.addColorStop(0, '#F2577A');
    g.addColorStop(0.5, '#C21E4A');
    g.addColorStop(1, '#5A0A23');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const r = rng(8);
    for (let i = 0; i < 48; i++) {
      const x = r() * W;
      const y = r() * H;
      const sz = 12 + r() * 26;
      ctx.globalAlpha = 0.05 + r() * 0.1;
      heartPath(ctx, x, y, sz);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const s = this.slot;
    const hcx = s.x + s.w / 2;
    const hcy = s.y + s.h / 2;
    ctx.save();
    heartPath(ctx, hcx, hcy + 6, s.w * 1.12);
    ctx.setLineDash([22, 16]);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.stroke();
    ctx.restore();
    ctx.save();
    shadow(ctx, 'rgba(60,0,20,0.5)', 50, 0, 20);
    heartPath(ctx, hcx, hcy, s.w * 1.04);
    ctx.fillStyle = '#FFF4F6';
    ctx.fill();
    ctx.restore();
    ctx.save();
    heartPath(ctx, hcx, hcy, s.w);
    ctx.clip();
    photoOrPlaceholder(ctx, d, s, this.pal);
    ctx.restore();
    bandaid(ctx, 800, 238, 224, 74, -0.62);
    sparkle(ctx, 130, 220, 16, 'rgba(255,255,255,0.85)');
    sparkle(ctx, 960, 650, 12, 'rgba(255,255,255,0.8)');
    sparkle(ctx, 100, 700, 9, 'rgba(255,255,255,0.7)');

    textLine(ctx, toLine(d.to), W / 2, 76, { family: F.tiro, style: 'italic', size: 44, color: '#FFD6DF', maxW: 820 });
    const hf = headFont(d.headline);
    textLine(ctx, d.headline, W / 2, 882, {
      family: hf.family,
      size: 160 * hf.scale,
      color: '#FFFFFF',
      maxW: 920,
      glowColor: 'rgba(80,0,25,0.45)',
      glowBlur: 26,
    });
    const fit = fitText(ctx, d.message, { family: F.tiro, maxW: 840, maxH: 240, max: 41, min: 27, lh: 1.62 });
    drawText(ctx, fit, { x: W / 2, y: 952, h: 240, color: '#FFE6EC' });
    if (d.from) textLine(ctx, `— ${d.from}`, W / 2, 1258, { family: F.galada, size: 44, color: '#FFC4D2', maxW: 780 });
  },
};

const cloudy = {
  id: 'cloudy',
  name: 'মেঘলা মন',
  pal: ['#D6E4FF', '#F1D9FF', '#FFFFFF'],
  slot: { x: 300, y: 215, w: 480, h: 480 },
  draw(ctx, d) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#CFE6FF');
    g.addColorStop(0.55, '#E6DCFF');
    g.addColorStop(1, '#FFE1EF');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    glow(ctx, 860, 120, 300, [255, 255, 255], 0.6);
    glow(ctx, 200, 1150, 360, [255, 255, 255], 0.45);
    const colors = ['#FFB3C1', '#FFD6A5', '#FDFFB6', '#CAFFBF', '#A0E7FF', '#C9B6FF'];
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.lineCap = 'butt';
    colors.forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(540, 800, 470 - i * 24, Math.PI, Math.PI * 2);
      ctx.strokeStyle = c;
      ctx.lineWidth = 24;
      ctx.stroke();
    });
    ctx.restore();
    for (const [x, y, sz] of [
      [150, 150, 62],
      [945, 250, 48],
      [880, 1180, 40],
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
    ctx.rotate(0.035);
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
    cuteCloud(ctx, 150, 790, 118, true);
    cuteCloud(ctx, 930, 790, 118, false);
    floatHearts(
      ctx,
      [
        [205, 470, 20],
        [880, 470, 16],
        [990, 640, 12],
        [80, 980, 14],
      ],
      4,
      'rgba(255,92,138,0.55)',
      'rgba(255,92,138,0.7)'
    );
    sparkle(ctx, 250, 300, 13, '#9C8CFF');
    sparkle(ctx, 840, 160, 10, '#FF8FB1');
    sparkle(ctx, 1000, 1000, 11, '#9C8CFF');

    textLine(ctx, toLine(d.to), W / 2, 100, { family: F.atma, weight: 600, size: 44, color: '#6A5ACD', maxW: 640 });
    const latin = isLatin(d.headline);
    textLine(ctx, d.headline, W / 2, 890, {
      family: latin ? F.vibes : F.atma,
      weight: latin ? 400 : 700,
      size: latin ? 150 : 128,
      color: '#FF5C8A',
      maxW: 600,
      stroke: '#FFFFFF',
      strokeW: 18,
    });
    const fit = fitText(ctx, d.message, { family: F.atma, weight: 500, maxW: 820, maxH: 230, max: 38, min: 26, lh: 1.6 });
    drawText(ctx, fit, { x: W / 2, y: 960, h: 230, color: '#54467F' });
    if (d.from) textLine(ctx, `— ${d.from}`, W / 2, 1250, { family: F.atma, weight: 600, size: 40, color: '#8E7CFF', maxW: 700 });
  },
};

export const TEMPLATES = [blush, night, letter, heartT, rain, shiuliT, minimal, cloudy];
export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
