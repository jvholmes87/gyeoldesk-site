// Profile photos (v1.15). The browser crops the picture to a centred square, shrinks it and saves it as WebP
// before upload, so the stored file is small and the same shape for everyone. Nothing leaves the browser until
// the person presses Upload on My Profile.

export const SIZE = 512;            // pixels, both sides
export const MAX_BYTES = 300 * 1024; // the bucket refuses anything larger
export const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_INPUT_BYTES = 15 * 1024 * 1024;

// The largest centred square inside a w × h picture.
export function squareCrop(w, h) {
  const s = Math.min(w, h);
  return { sx: Math.floor((w - s) / 2), sy: Math.floor((h - s) / 2), s };
}

// Storage path of a person's photo: one folder per company, one file per person.
export const photoName = (orgId, rosterId) => `${orgId}/${rosterId}.webp`;

// Quality steps tried in order until the file fits.
export const QUALITIES = [0.85, 0.75, 0.65, 0.5, 0.4];

// Why a chosen file cannot be used, or '' when it can.
export function checkInput(file) {
  if (!file) return 'none';
  if (!ACCEPT.includes(file.type)) return 'type';
  if (file.size > MAX_INPUT_BYTES) return 'big';
  return '';
}

// File → square WebP Blob under MAX_BYTES. Browser only (uses createImageBitmap and a canvas).
export async function toAvatarBlob(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const { sx, sy, s } = squareCrop(bmp.width, bmp.height);
  const out = Math.min(SIZE, s);
  const c = document.createElement('canvas'); c.width = out; c.height = out;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, sx, sy, s, s, 0, 0, out, out);
  bmp.close?.();
  for (const q of QUALITIES) {
    const blob = await new Promise((res) => c.toBlob(res, 'image/webp', q));
    if (!blob || blob.type !== 'image/webp') throw new Error('webp');   // very old browsers cannot write WebP
    if (blob.size <= MAX_BYTES) return blob;
  }
  throw new Error('size');
}
