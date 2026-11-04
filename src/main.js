import './style.css';
import { inject as injectAnalytics } from '@vercel/analytics';
import { TEMPLATES, getTemplate } from './card/templates.js';
import { renderCard, W as CARD_W } from './card/render.js';
import { loadFonts, loadUiFonts } from './fonts.js';
import { loadPhoto, applyFilter, makeThumb, FILTERS } from './photo.js';
import { HEADLINES, RECIPIENTS, DEFAULT_MESSAGE, nextSuggestion, toBn, bnDate } from './content.js';
import {
  isInAppBrowser,
  isIOS,
  isAndroid,
  isMobile,
  canShareFiles,
  canvasToBlob,
  blobToDataURL,
  downloadBlob,
  chromeIntentUrl,
} from './share.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const DRAFT_KEY = 'sorry-draft-v2';
const OLD_DRAFT_KEY = 'sorry-draft-v1';
const MSG_MAX = 220;
const EXPORT_W = 1440;

const state = {
  step: 1,
  template: 'blush',
  photoSrc: null,
  photo: null,
  filter: 'none',
  filterCache: new Map(),
  crop: { zoom: 1, fx: 0.5, fy: 0.42 },
  to: '',
  headline: 'স্যরি',
  message: '',
  from: '',
  blob: null,
  blobUrl: '',
  file: null,
};

const tpl = () => getTemplate(state.template);

function cardData(over = {}) {
  return {
    photo: state.photo,
    crop: state.crop,
    to: state.to.trim() || 'তুমি',
    headline: state.headline.trim() || 'স্যরি',
    message: state.message.trim() || DEFAULT_MESSAGE,
    from: state.from.trim(),
    date: bnDate(),
    ...over,
  };
}

/* ---------- ড্রাফট (ছবি ছাড়া) ---------- */

// লেখা শুধু এই ট্যাবেই থাকে (sessionStorage): ভুলে রিফ্রেশ হলে বা অন্য অ্যাপ থেকে ফিরে এলে লেখা হারায় না,
// কিন্তু ট্যাব বন্ধ করলেই সব মুছে যায়, পরেরবার একদম নতুন করে বানাতে হয়।
function loadDraft() {
  try {
    // আগের ভার্সন localStorage এ রাখত, তাই ট্যাব বন্ধ করলেও পুরনো লেখা ফিরে আসত। সেটা মুছে দিই।
    localStorage.removeItem(OLD_DRAFT_KEY);
  } catch {
    /* প্রাইভেট মোডে localStorage নাও থাকতে পারে */
  }
  try {
    const d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null');
    if (!d) return;
    for (const k of ['to', 'headline', 'message', 'from']) if (typeof d[k] === 'string') state[k] = d[k];
    if (TEMPLATES.some((t) => t.id === d.template)) state.template = d.template;
  } catch {
    /* ignore */
  }
}

let draftTimer;
function saveDraft() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    try {
      const { to, headline, message, from, template } = state;
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ to, headline, message, from, template }));
    } catch {
      /* ignore */
    }
  }, 300);
}

// iPhone এ ক্যানভাসের মোট মেমরি সীমিত; কাজ শেষ হওয়া বড় ক্যানভাস সাথে সাথে খালি করে দিই
function freeCanvas(c) {
  if (c && c.getContext) c.width = c.height = 0;
}

function freePhotos(keep) {
  for (const c of state.filterCache.values()) if (c !== keep) freeCanvas(c);
}

/* ---------- টোস্ট ---------- */

let toastTimer;
function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

/* ---------- স্ক্রিন ও হিস্ট্রি (মোবাইলের back বাটন কাজ করবে) ---------- */

function show(id, push = true) {
  $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
  if (push) history.pushState({ screen: id }, '', id === 'home' ? location.pathname + location.search : `#${id}`);
  window.scrollTo(0, 0);
  if (id === 'editor') {
    fitPreviewHeight(true);
    requestAnimationFrame(() => {
      sizePreview();
      drawPreview();
      if (state.step === 3) drawThumbs(0);
    });
  }
}

window.addEventListener('popstate', (e) => {
  const id = e.state?.screen || 'home';
  if (id === 'result' && !state.blob) return show('editor', false);
  show(id, false);
});

/* ---------- প্রিভিউ ---------- */

const editorEl = $('#editor');
const preview = $('#preview');
const pwrap = $('#previewWrap');
let previewPx = 0;
let rafId = 0;

function sizePreview() {
  const r = pwrap.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const cs = getComputedStyle(pwrap);
  const aw = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const ah = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  let h = ah;
  let w = h * 0.8;
  if (w > aw) {
    w = aw;
    h = w * 1.25;
  }
  preview.style.width = `${Math.floor(w)}px`;
  preview.style.height = `${Math.floor(h)}px`;
  const need = Math.min(CARD_W, Math.round(w * Math.min(window.devicePixelRatio || 1, 3)));
  if (need > previewPx) {
    previewPx = need;
    drawPreview();
  }
}

// ধাপ ১-এ ছবি না থাকলে নিচের অংশে যতটুকু জায়গা লাগে ঠিক ততটুকু রেখে বাকিটা প্রিভিউকে দিই,
// যাতে ফোনে স্ক্রল না করেই সব দেখা যায়। অন্য ধাপে আর বড় স্ক্রিনে CSS এর মাপই থাকে।
const wideLayout = matchMedia('(min-width: 900px)');
function fitPreviewHeight(instant = false) {
  if (state.step !== 1 || state.photo || wideLayout.matches) {
    pwrap.style.removeProperty('height');
    return;
  }
  const panel = $('.panel[data-step="1"]');
  const avail = $('.editor-main').clientHeight;
  if (!avail || !panel.offsetHeight) return;
  const cs = getComputedStyle($('#panels'));
  const need = panel.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + $('.actionbar').offsetHeight;
  const h = `${Math.floor(Math.min(avail * 0.64, Math.max(avail * 0.3, avail - need - 1)))}px`;
  if (pwrap.style.height === h) return;
  if (instant) {
    // প্রথমবার খোলার সময় বা স্ক্রিনের মাপ বদলালে অ্যানিমেশন ছাড়াই সরাসরি বসাই
    pwrap.style.transition = 'none';
    pwrap.style.height = h;
    void pwrap.offsetHeight;
    pwrap.style.removeProperty('transition');
  } else pwrap.style.height = h;
}

new ResizeObserver(() => fitPreviewHeight(true)).observe($('.editor-main'));
new ResizeObserver(() => fitPreviewHeight(true)).observe($('.panel[data-step="1"]'));

function drawPreview() {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    rafId = 0;
    if (!previewPx) return;
    renderCard(preview, tpl(), cardData(), previewPx);
  });
}

new ResizeObserver(() => sizePreview()).observe(pwrap);

/* ---------- ছবি টেনে সরানো ও পিঞ্চ জুম ---------- */

const pointers = new Map();
let gesture = null;
const canDrag = () => !!state.photo && state.step === 1;

function clampCrop() {
  const p = state.photo;
  if (!p) return;
  const s = tpl().slot;
  const c = state.crop;
  const k = Math.max(s.w / p.width, s.h / p.height) * c.zoom;
  const hx = s.w / (2 * k * p.width);
  const hy = s.h / (2 * k * p.height);
  c.fx = Math.min(1 - hx, Math.max(hx, c.fx));
  c.fy = Math.min(1 - hy, Math.max(hy, c.fy));
}

function panBy(dx, dy) {
  const p = state.photo;
  const s = tpl().slot;
  const c = state.crop;
  const k = Math.max(s.w / p.width, s.h / p.height) * c.zoom;
  c.fx -= dx / (k * p.width);
  c.fy -= dy / (k * p.height);
  clampCrop();
}

const zoomEl = $('#zoom');
function syncZoomUI() {
  zoomEl.value = state.crop.zoom;
  zoomEl.style.setProperty('--p', `${((state.crop.zoom - 1) / 2) * 100}%`);
}
function setZoom(z) {
  state.crop.zoom = Math.min(3, Math.max(1, z));
  clampCrop();
  syncZoomUI();
}

function resetGesture() {
  const pts = [...pointers.values()];
  if (pts.length === 1) gesture = { mode: 'pan', x: pts[0].x, y: pts[0].y };
  else if (pts.length >= 2) {
    const [a, b] = pts;
    gesture = { mode: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: state.crop.zoom, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
  } else gesture = null;
}

preview.addEventListener('pointerdown', (e) => {
  if (!canDrag()) return;
  e.preventDefault();
  try {
    preview.setPointerCapture(e.pointerId);
  } catch {
    /* কিছু ব্রাউজারে ক্যাপচার না হলেও টানা কাজ করবে */
  }
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  resetGesture();
  $('#dragHint').hidden = true;
});

preview.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId) || !gesture) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const k = CARD_W / preview.clientWidth;
  const pts = [...pointers.values()];
  if (gesture.mode === 'pan' && pts.length === 1) {
    panBy((pts[0].x - gesture.x) * k, (pts[0].y - gesture.y) * k);
    gesture.x = pts[0].x;
    gesture.y = pts[0].y;
  } else if (gesture.mode === 'pinch' && pts.length >= 2) {
    const [a, b] = pts;
    setZoom((gesture.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / gesture.d);
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    panBy((cx - gesture.cx) * k, (cy - gesture.cy) * k);
    gesture.cx = cx;
    gesture.cy = cy;
  }
  drawPreview();
});

const endPointer = (e) => {
  if (!pointers.delete(e.pointerId)) return;
  resetGesture();
};
preview.addEventListener('pointerup', endPointer);
preview.addEventListener('pointercancel', endPointer);
preview.addEventListener('lostpointercapture', endPointer);

preview.addEventListener(
  'wheel',
  (e) => {
    if (!canDrag()) return;
    e.preventDefault();
    setZoom(state.crop.zoom * Math.exp(-e.deltaY * 0.0015));
    drawPreview();
  },
  { passive: false }
);

zoomEl.addEventListener('input', () => {
  setZoom(parseFloat(zoomEl.value));
  drawPreview();
});

$$('[data-zoom]').forEach((b) =>
  b.addEventListener('click', () => {
    if (!state.photo) return;
    setZoom(state.crop.zoom + Number(b.dataset.zoom) * 0.2);
    drawPreview();
  })
);

/* ---------- ছবি আপলোড ---------- */

const fileInput = $('#fileInput');

async function handleFile(file) {
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) {
    toast('এটা ছবি মনে হচ্ছে না। একটা ছবি বেছে নাও।');
    return;
  }
  try {
    const src = await loadPhoto(file);
    freePhotos();
    state.photoSrc = src;
    state.photo = src;
    state.filter = 'none';
    state.filterCache = new Map([['none', src]]);
    state.crop = { zoom: 1, fx: 0.5, fy: 0.42 };
    syncZoomUI();
    buildFilters();
    updatePhotoUI();
    drawPreview();
    $('#dragHint').hidden = false;
    setTimeout(() => ($('#dragHint').hidden = true), 4200);
  } catch {
    toast('ছবিটা খোলা গেল না। অন্য একটা ছবি চেষ্টা করো।');
  }
}

fileInput.addEventListener('change', () => {
  const f = fileInput.files?.[0];
  fileInput.value = '';
  handleFile(f);
});

const drop = $('#dropZone');
['dragenter', 'dragover'].forEach((t) =>
  drop.addEventListener(t, (e) => {
    e.preventDefault();
    drop.classList.add('over');
  })
);
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, () => drop.classList.remove('over')));
drop.addEventListener('drop', (e) => {
  e.preventDefault();
  handleFile(e.dataTransfer?.files?.[0]);
});

$('#removePhoto').addEventListener('click', () => {
  freePhotos();
  state.photoSrc = state.photo = null;
  state.filterCache = new Map();
  updatePhotoUI();
  drawPreview();
});

function updatePhotoUI() {
  const has = !!state.photo;
  $('#dropZone').hidden = has;
  $('#photoTools').hidden = !has;
  $('#noPhotoNote').hidden = has;
  editorEl.classList.toggle('has-photo', has);
  if (!has) $('#dragHint').hidden = true;
  fitPreviewHeight();
}

function buildFilters() {
  const wrap = $('#filters');
  wrap.innerHTML = '';
  const small = makeThumb(state.photoSrc, 120);
  for (const f of FILTERS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `fchip${f.id === state.filter ? ' on' : ''}`;
    b.dataset.id = f.id;
    b.setAttribute('aria-pressed', String(f.id === state.filter));
    const c = applyFilter(small, f.id);
    const view = document.createElement('canvas');
    view.width = view.height = 120;
    view.getContext('2d').drawImage(c, 0, 0);
    const name = document.createElement('span');
    name.textContent = f.name;
    b.append(view, name);
    b.addEventListener('click', () => selectFilter(f.id));
    wrap.append(b);
  }
}

function selectFilter(id) {
  if (!state.photoSrc) return;
  state.filter = id;
  if (!state.filterCache.has(id)) state.filterCache.set(id, applyFilter(state.photoSrc, id));
  state.photo = state.filterCache.get(id);
  $$('.fchip').forEach((b) => {
    const on = b.dataset.id === id;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  drawPreview();
}

/* ---------- লেখা ---------- */

const inputs = {
  to: $('#toInput'),
  headline: $('#headlineInput'),
  message: $('#msgInput'),
  from: $('#fromInput'),
};

function buildChips(wrapSel, list, key) {
  const wrap = $(wrapSel);
  for (const v of list) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `chip${/^[A-Za-z]+$/.test(v) ? ' latin' : ''}`;
    b.textContent = v;
    b.dataset.v = v;
    b.addEventListener('click', () => {
      state[key] = v;
      inputs[key].value = v;
      onText(key);
    });
    wrap.append(b);
  }
}

function syncChips() {
  $$('#toChips .chip').forEach((b) => b.classList.toggle('on', b.dataset.v === state.to.trim()));
  $$('#headChips .chip').forEach((b) => b.classList.toggle('on', b.dataset.v === state.headline.trim()));
}

function updateCount() {
  $('#msgCount').textContent = `${toBn(state.message.length)}/${toBn(MSG_MAX)}`;
}

function onText(key) {
  if (key === 'message') updateCount();
  syncChips();
  saveDraft();
  drawPreview();
}

for (const [key, el] of Object.entries(inputs)) {
  el.value = state[key];
  el.addEventListener('input', () => {
    state[key] = el.value;
    onText(key);
  });
}

$('#suggestBtn').addEventListener('click', () => {
  state.message = nextSuggestion(state.to, state.message);
  inputs.message.value = state.message;
  inputs.message.animate?.([{ backgroundColor: '#FFF0F4' }, { backgroundColor: '#FFFDFD' }], { duration: 600 });
  onText('message');
});

// কিবোর্ড খুললে প্রিভিউ ছোট করে দিই
const panels = $('#panels');
const isTextField = (el) => el && el.matches?.('input[type="text"], textarea');
panels.addEventListener('focusin', (e) => {
  if (isTextField(e.target)) editorEl.classList.add('typing');
});
panels.addEventListener('focusout', () => {
  setTimeout(() => {
    if (!isTextField(document.activeElement)) editorEl.classList.remove('typing');
  }, 80);
});

/* ---------- ডিজাইন ---------- */

function buildDesigns() {
  const grid = $('#designGrid');
  grid.innerHTML = '';
  for (const t of TEMPLATES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dthumb';
    b.dataset.id = t.id;
    b.setAttribute('role', 'listitem');
    b.setAttribute('aria-pressed', String(t.id === state.template));
    const c = document.createElement('canvas');
    c.width = 240;
    c.height = 300;
    const name = document.createElement('span');
    name.textContent = t.name;
    const tick = document.createElement('span');
    tick.className = 'tick';
    tick.innerHTML = '<svg class="ic"><use href="#i-check"/></svg>';
    b.append(c, name, tick);
    b.addEventListener('click', () => selectTemplate(t.id));
    grid.append(b);
  }
}

function selectTemplate(id) {
  state.template = id;
  $$('.dthumb').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  saveDraft();
  drawPreview();
}

let thumbJob = 0;
function drawThumbs(delay = 200) {
  const job = ++thumbJob;
  setTimeout(() => {
    if (job !== thumbJob) return;
    const data = cardData();
    const canvases = $$('.dthumb canvas');
    let i = 0;
    const next = () => {
      if (job !== thumbJob || i >= canvases.length) return;
      renderCard(canvases[i], TEMPLATES[i], data, 240);
      i++;
      requestAnimationFrame(next);
    };
    next();
  }, delay);
}

/* ---------- ধাপ ---------- */

const prevBtn = $('#prevBtn');
const nextBtn = $('#nextBtn');

function goStep(n) {
  state.step = n;
  editorEl.dataset.step = String(n);
  $$('.panel').forEach((p) => (p.hidden = Number(p.dataset.step) !== n));
  fitPreviewHeight();
  $$('.stepper button').forEach((b) => {
    const s = Number(b.dataset.goto);
    if (s === n) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
    b.classList.toggle('done', s < n);
  });
  prevBtn.hidden = n === 1;
  nextBtn.querySelector('.lbl').textContent = n === 3 ? 'কার্ড তৈরি করো' : 'পরের ধাপ';
  nextBtn.querySelector('use').setAttribute('href', n === 3 ? '#i-heart' : '#i-arrow-r');
  panels.scrollTop = 0;
  if (n !== 1) $('#dragHint').hidden = true;
  if (n === 3) drawThumbs(0);
  requestAnimationFrame(() => {
    sizePreview();
    drawPreview();
  });
}

$$('.stepper button').forEach((b) => b.addEventListener('click', () => goStep(Number(b.dataset.goto))));
prevBtn.addEventListener('click', () => goStep(Math.max(1, state.step - 1)));
nextBtn.addEventListener('click', () => (state.step < 3 ? goStep(state.step + 1) : createCard()));

/* ---------- কার্ড তৈরি ---------- */

async function createCard() {
  nextBtn.disabled = true;
  nextBtn.classList.add('loading');
  try {
    await loadFonts();
    const c = document.createElement('canvas');
    renderCard(c, tpl(), cardData(), EXPORT_W);
    const blob = await canvasToBlob(c, 'image/jpeg', 0.93).finally(() => freeCanvas(c));
    if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
    state.blob = blob;
    state.blobUrl = URL.createObjectURL(blob);
    state.file = new File([blob], `sorry-card-${Date.now().toString(36)}.jpg`, { type: 'image/jpeg' });
    $('#resultImg').src = state.blobUrl;
    $('#shareBtn').hidden = !(isMobile() && canShareFiles(state.file));
    show('result');
    setTimeout(celebrate, 350);
  } catch (err) {
    console.error(err);
    toast('কার্ড তৈরি করতে সমস্যা হলো, আবার চেষ্টা করো');
  } finally {
    nextBtn.disabled = false;
    nextBtn.classList.remove('loading');
  }
}

function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = $('#resultCard').getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height * 0.4;
  for (let i = 0; i < 18; i++) {
    const el = document.createElement('span');
    el.className = 'burst';
    const a = (i / 18) * Math.PI * 2 + Math.random() * 0.3;
    const dist = 110 + Math.random() * 120;
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.setProperty('--x', `${Math.cos(a) * dist}px`);
    el.style.setProperty('--y', `${Math.sin(a) * dist - 40}px`);
    el.style.setProperty('--s', (0.6 + Math.random() * 0.8).toFixed(2));
    el.style.setProperty('--r', `${(Math.random() - 0.5) * 120}deg`);
    el.style.color = ['#E8466F', '#FF8FAB', '#F6B23E', '#C42B56'][i % 4];
    el.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-heart"/></svg>';
    document.body.append(el);
    setTimeout(() => el.remove(), 1700);
  }
}

/* ---------- শেয়ার ও ডাউনলোড ---------- */

async function shareFile() {
  try {
    await navigator.share({ files: [state.file], title: 'স্যরি' });
    return true;
  } catch (e) {
    if (e && e.name === 'AbortError') return true; // ইউজার নিজে বাতিল করেছে
    return false;
  }
}

async function openSaveSheet() {
  const img = $('#saveImg');
  try {
    img.src = await blobToDataURL(state.blob);
  } catch {
    img.src = state.blobUrl;
  }
  const oc = $('#openChrome');
  oc.hidden = !isAndroid();
  oc.href = chromeIntentUrl();
  $('#saveHelp').textContent = isIOS()
    ? 'না হলে উপরে ডানের ••• চেপে “Open in Safari” বেছে নাও, তারপর আবার কার্ডটা বানাও। সেখানে এক চাপেই সেভ আর শেয়ার হয়।'
    : 'না হলে Chrome-এ খুলে আবার কার্ডটা বানাও। সেখানে এক চাপেই ডাউনলোড আর শেয়ার হয়।';
  $('#saveSheet').showModal();
}

$('#fbBtn').addEventListener('click', async () => {
  if (!state.file) return;
  if (isInAppBrowser()) return openSaveSheet();
  if (isMobile() && canShareFiles(state.file)) {
    toast('শেয়ার তালিকা থেকে Facebook বেছে নাও');
    if (await shareFile()) return;
  }
  downloadBlob(state.blob, state.file.name);
  $('#fbSheet').showModal();
});

$('#downloadBtn').addEventListener('click', async () => {
  if (!state.file) return;
  if (isInAppBrowser()) return openSaveSheet();
  // iPhone-এ শেয়ার শিট থেকে “Save Image” দিলে সরাসরি Photos-এ যায়
  if (isIOS() && canShareFiles(state.file) && (await shareFile())) return;
  downloadBlob(state.blob, state.file.name);
  toast('কার্ডটা ডাউনলোড হয়েছে ✓');
});

$('#shareBtn').addEventListener('click', async () => {
  if (state.file && !(await shareFile())) {
    downloadBlob(state.blob, state.file.name);
    toast('কার্ডটা ডাউনলোড হয়েছে। এবার যেকোনো অ্যাপে পাঠাও।');
  }
});

if (isIOS()) $('#downloadBtn .lbl').textContent = 'ছবি সেভ করো';

$$('dialog [data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
$$('dialog').forEach((d) =>
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  })
);

/* ---------- নেভিগেশন বাটন ---------- */

$$('[data-start]').forEach((b) =>
  b.addEventListener('click', () => {
    show('editor');
    goStep(1);
  })
);
$$('[data-home]').forEach((b) => b.addEventListener('click', () => history.back()));
$$('[data-edit]').forEach((b) =>
  b.addEventListener('click', () => {
    if (history.state?.screen === 'result') history.back();
    else show('editor');
  })
);
$('#newCard').addEventListener('click', () => {
  freePhotos();
  Object.assign(state, {
    photoSrc: null,
    photo: null,
    filter: 'none',
    filterCache: new Map(),
    crop: { zoom: 1, fx: 0.5, fy: 0.42 },
    to: '',
    headline: 'স্যরি',
    message: '',
    from: '',
  });
  for (const [k, el] of Object.entries(inputs)) el.value = state[k];
  // পুরনো কার্ডটা আর দেখানোর দরকার নেই; back চাপলে যেন আগের ফলাফলে ফিরে না যায়
  if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
  state.blob = state.file = null;
  state.blobUrl = '';
  updateCount();
  syncChips();
  updatePhotoUI();
  syncZoomUI();
  saveDraft();
  if (history.state?.screen === 'result') history.back();
  else show('editor');
  goStep(1);
});

/* ---------- হোম ---------- */

function renderHeroCards() {
  const sample = {
    photo: null,
    crop: null,
    to: 'তুমি',
    headline: 'স্যরি',
    message: 'রাগ করে থেকো না, প্লিজ। তোমার হাসিটা ছাড়া আমার দিনগুলো একদম ফাঁকা লাগে।',
    from: 'তোমার আমি',
    date: bnDate(),
  };
  const map = { 'hc-l': 'night', 'hc-r': 'letter', 'hc-c': 'blush' };
  for (const [cls, id] of Object.entries(map)) {
    const c = $(`.${cls}`);
    const w = Math.min(640, Math.round(c.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2.5)) || 480);
    renderCard(c, getTemplate(id), sample, w);
    c.classList.add('ready');
  }
}

function makePetals() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const wrap = $('.petals');
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    const size = 10 + Math.random() * 16;
    p.style.left = `${Math.random() * 100}%`;
    p.style.width = p.style.height = `${size}px`;
    p.style.animationDuration = `${9 + Math.random() * 10}s`;
    p.style.animationDelay = `${-Math.random() * 18}s`;
    p.style.setProperty('--drift', `${(Math.random() - 0.5) * 160}px`);
    p.style.setProperty('--spin', `${(Math.random() - 0.5) * 600}deg`);
    p.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
    p.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-heart"/></svg>';
    wrap.append(p);
  }
}

/* ---------- শুরু ---------- */

function init() {
  // Vercel Web Analytics: শুধু কতজন সাইটে এল তা গোনে। কুকি নেই, ছবি বা লেখা কোথাও যায় না।
  // dev সার্ভারে কিছু পাঠায় না, শুধু Vercel-এ deploy করা সাইটে কাজ করে।
  injectAnalytics();
  loadDraft();
  for (const [key, el] of Object.entries(inputs)) el.value = state[key];
  buildChips('#toChips', RECIPIENTS, 'to');
  buildChips('#headChips', HEADLINES, 'headline');
  buildDesigns();
  syncChips();
  updateCount();
  updatePhotoUI();
  syncZoomUI();
  makePetals();

  if (isInAppBrowser()) {
    const banner = $('#inappBanner');
    banner.hidden = false;
    const open = $('#inappOpen');
    if (isAndroid()) open.href = chromeIntentUrl();
    else {
      open.addEventListener('click', (e) => {
        e.preventDefault();
        toast('উপরে ডানের ••• চেপে “Open in Safari/Browser” বেছে নাও', 4200);
      });
    }
  }

  history.replaceState({ screen: 'home' }, '', location.pathname + location.search);

  // আগে UI-র ফন্ট, তারপর কার্ডের সব ফন্ট। ফন্ট দেরিতে এলেও কার্ডগুলো আবার আঁকা হয়।
  loadUiFonts()
    .then(() => loadFonts())
    .then(() => {
      renderHeroCards();
      drawPreview();
      if (state.step === 3) drawThumbs(0);
    });
  let fontTimer;
  document.fonts?.addEventListener?.('loadingdone', () => {
    clearTimeout(fontTimer);
    fontTimer = setTimeout(() => {
      if ($('#home').classList.contains('active')) renderHeroCards();
      drawPreview();
      if (state.step === 3) drawThumbs(0);
    }, 60);
  });
}

init();
