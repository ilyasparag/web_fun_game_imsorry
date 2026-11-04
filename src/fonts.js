// সব ফন্ট অ্যাপের সাথেই আসে (Fontsource, OFL লাইসেন্স), Google বা অন্য কোথাও থেকে আনতে হয় না।
// FontFace দিয়ে নিজে রেজিস্টার করছি, যাতে ক্যানভাসে আঁকার আগে নিশ্চিত হওয়া যায় ফন্ট লোড হয়েছে।
// এখানে রেজিস্টার করা নামগুলোই CSS আর ক্যানভাস দুই জায়গায় ব্যবহার হয়।

import galadaBn from '@fontsource/galada/files/galada-bengali-400-normal.woff2?url';
import galadaLa from '@fontsource/galada/files/galada-latin-400-normal.woff2?url';
import tiroBn from '@fontsource/tiro-bangla/files/tiro-bangla-bengali-400-normal.woff2?url';
import tiroLa from '@fontsource/tiro-bangla/files/tiro-bangla-latin-400-normal.woff2?url';
import tiroBnI from '@fontsource/tiro-bangla/files/tiro-bangla-bengali-400-italic.woff2?url';
import tiroLaI from '@fontsource/tiro-bangla/files/tiro-bangla-latin-400-italic.woff2?url';
import vibesLa from '@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2?url';
import anekBn from '@fontsource-variable/anek-bangla/files/anek-bangla-bengali-wght-normal.woff2?url';
import anekLa from '@fontsource-variable/anek-bangla/files/anek-bangla-latin-wght-normal.woff2?url';
import balooBn from '@fontsource-variable/baloo-da-2/files/baloo-da-2-bengali-wght-normal.woff2?url';
import balooLa from '@fontsource-variable/baloo-da-2/files/baloo-da-2-latin-wght-normal.woff2?url';
import notoBn from '@fontsource-variable/noto-serif-bengali/files/noto-serif-bengali-bengali-wght-normal.woff2?url';
import notoLa from '@fontsource-variable/noto-serif-bengali/files/noto-serif-bengali-latin-wght-normal.woff2?url';
import playLa from '@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2?url';
import playLaI from '@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2?url';

const BN = 'U+0951-0952,U+0964-0965,U+0980-09FE,U+1CD0-1CF7,U+200C-200D,U+20B9,U+25CC,U+A8F1';
const LA = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

// [family, url, unicode-range, weight, style]
const LIST = [
  ['Anek Bangla', anekBn, BN, '100 800'],
  ['Anek Bangla', anekLa, LA, '100 800'],
  ['Galada', galadaBn, BN],
  ['Galada', galadaLa, LA],
  ['Tiro Bangla', tiroBn, BN],
  ['Tiro Bangla', tiroLa, LA],
  ['Tiro Bangla', tiroBnI, BN, '400', 'italic'],
  ['Tiro Bangla', tiroLaI, LA, '400', 'italic'],
  ['Great Vibes', vibesLa, LA],
  ['Playfair Display', playLa, LA, '400 900'],
  ['Playfair Display', playLaI, LA, '400 900', 'italic'],
  ['Noto Serif Bengali', notoBn, BN, '100 900'],
  ['Noto Serif Bengali', notoLa, LA, '100 900'],
  ['Baloo Da 2', balooBn, BN, '400 800'],
  ['Baloo Da 2', balooLa, LA, '400 800'],
];

// UI-তে যেগুলো প্রথম স্ক্রিনেই লাগে, সেগুলো আগে
const UI_FAMILIES = new Set(['Anek Bangla', 'Galada', 'Tiro Bangla']);

const faces = [];
if (typeof FontFace !== 'undefined' && document.fonts) {
  for (const [family, url, unicodeRange, weight = '400', style = 'normal'] of LIST) {
    try {
      const f = new FontFace(family, `url(${url}) format('woff2')`, { unicodeRange, weight, style, display: 'swap' });
      document.fonts.add(f);
      faces.push(f);
    } catch {
      /* খুব পুরনো ব্রাউজারে FontFace না থাকলে সিস্টেম ফন্টেই চলবে */
    }
  }
}

const loadAll = (list) => Promise.all(list.map((f) => f.load().catch(() => null)));

let uiPromise;
let allPromise;

// প্রথম স্ক্রিনের ফন্ট
export function loadUiFonts() {
  uiPromise ||= loadAll(faces.filter((f) => UI_FAMILIES.has(f.family)));
  return uiPromise;
}

// কার্ড আঁকার সব ফন্ট। timeout পার হলে যা আছে তা দিয়েই আঁকে, পরে লোড হলে আবার আঁকা হয়।
export function loadFonts(timeout = 10000) {
  allPromise ||= loadAll(faces);
  return Promise.race([allPromise, new Promise((r) => setTimeout(r, timeout))]);
}

export const fontsReady = () => faces.every((f) => f.status === 'loaded');
