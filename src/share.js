// ডাউনলোড আর শেয়ার — কোনো সার্ভার লাগে না

const UA = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';

export const isIOS = () => /iPad|iPhone|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isAndroid = () => /Android/i.test(UA);
export const isMobile = () => isIOS() || isAndroid() || navigator.userAgentData?.mobile === true;

// Facebook/Messenger/Instagram এর ভেতরের ব্রাউজারে সরাসরি ডাউনলোড প্রায়ই কাজ করে না
export const isInAppBrowser = () => /FBAN|FBAV|FB_IAB|FBIOS|FB4A|Instagram|Messenger|Line\/|MicroMessenger|; wv\)/i.test(UA);

export function canShareFiles(file) {
  try {
    return !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
  } catch {
    return false;
  }
}

export function canvasToBlob(canvas, type = 'image/jpeg', quality = 0.93) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), type, quality);
  });
}

export function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(blob);
  });
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

export function chromeIntentUrl() {
  return `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;end`;
}

export function fbSharerUrl(url) {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}
