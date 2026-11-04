// ছবি লোড, ছোট করা আর ফিল্টার — সবকিছু ব্রাউজারেই হয়, কোথাও আপলোড হয় না

const MAX_SIDE = 1600;

export function loadPhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k));
        c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(img, 0, 0, c.width, c.height);
        resolve(c);
      } catch (e) {
        reject(e);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image decode failed'));
    };
    img.src = url;
  });
}

// ফিল্টার চিপের জন্য ছোট বর্গাকার ছবি
export function makeThumb(src, size = 120) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const m = Math.min(src.width, src.height);
  c.getContext('2d').drawImage(src, (src.width - m) / 2, (src.height - m) / 2, m, m, 0, 0, size, size);
  return c;
}

export const FILTERS = [
  { id: 'none', name: 'আসল' },
  { id: 'warm', name: 'উষ্ণ' },
  { id: 'soft', name: 'স্নিগ্ধ' },
  { id: 'bw', name: 'সাদাকালো' },
  { id: 'vintage', name: 'স্মৃতি' },
  { id: 'cool', name: 'নীলচে' },
];

export function applyFilter(src, id) {
  if (!src || id === 'none') return src;
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height);
  const p = im.data;
  for (let i = 0; i < p.length; i += 4) {
    let r = p[i];
    let gr = p[i + 1];
    let b = p[i + 2];
    switch (id) {
      case 'bw': {
        const l = (0.3 * r + 0.59 * gr + 0.11 * b - 128) * 1.12 + 128;
        r = gr = b = l;
        break;
      }
      case 'warm':
        r = r * 1.07 + 10;
        gr = gr * 1.02 + 4;
        b = b * 0.88;
        break;
      case 'soft': {
        const l = 0.3 * r + 0.59 * gr + 0.11 * b;
        r = (r * 0.8 + l * 0.2) * 0.86 + 40;
        gr = (gr * 0.8 + l * 0.2) * 0.84 + 30;
        b = (b * 0.8 + l * 0.2) * 0.84 + 36;
        break;
      }
      case 'vintage': {
        const sr = 0.393 * r + 0.769 * gr + 0.189 * b;
        const sg = 0.349 * r + 0.686 * gr + 0.168 * b;
        const sb = 0.272 * r + 0.534 * gr + 0.131 * b;
        r = (r * 0.35 + sr * 0.65) * 0.9 + 18;
        gr = (gr * 0.35 + sg * 0.65) * 0.9 + 14;
        b = (b * 0.35 + sb * 0.65) * 0.88 + 10;
        break;
      }
      case 'cool':
        r *= 0.92;
        gr += 2;
        b = b * 1.08 + 12;
        break;
      default:
    }
    p[i] = r;
    p[i + 1] = gr;
    p[i + 2] = b;
  }
  g.putImageData(im, 0, 0);
  return c;
}
