const MAX_DIMENSION = 1600;
const QUALITY = 0.85;

/**
 * Reads an image file and returns raw base64 (no data: prefix).
 * Large images are downscaled and re-encoded as JPEG to keep payloads small.
 * GIFs are passed through untouched so they stay animated.
 */
export async function imageToBase64(file: File): Promise<string> {
  const dataUrl = await readAsDataUrl(file);
  if (file.type === 'image/gif') return stripPrefix(dataUrl);

  const img = await loadImage(dataUrl);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return stripPrefix(dataUrl);
  ctx.fillStyle = '#fff'; // flatten transparency for JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return stripPrefix(canvas.toDataURL('image/jpeg', QUALITY));
}

function stripPrefix(dataUrl: string) {
  return dataUrl.slice(dataUrl.indexOf(',') + 1);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load image'));
    img.src = src;
  });
}
