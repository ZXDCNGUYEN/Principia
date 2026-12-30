/** Longest side sent to the AI. Handwriting stays readable and phone photos stay well under the upload limit. */
const MAX_SIDE = 1600;

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Reads an image file and shrinks it to a JPEG that is quick to upload. */
export async function prepareChatImage(file: File): Promise<string> {
  const original = await readAsDataUrl(file);
  const img = new Image();
  img.src = original;
  await img.decode();
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  if (scale === 1 && file.size < 600_000 && /^image\/(png|jpeg|webp)$/.test(file.type)) return original;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return original;
  // JPEG has no transparency: without this, a transparent PNG would turn black.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.86);
}
