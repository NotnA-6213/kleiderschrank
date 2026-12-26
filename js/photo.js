// Fotos vorbereiten: verkleinern, Ausschnitte (Freisteller) erkennen und aus der Zwischenablage holen

const MAX_PHOTO = 1000;    // längste Kante in Pixeln, ein Foto braucht so etwa 100 bis 200 KB
const MAX_CUTOUT = 800;    // Ausschnitte sind PNG und brauchen mehr Platz

function toCanvas(image, source, max) {
  const scale = Math.min(1, max / Math.max(source.width, source.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, source.x, source.y, source.width, source.height, 0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

// Sucht das Motiv in einem Bild mit durchsichtigem Hintergrund. Gibt null zurück, wenn nichts durchsichtig ist.
function findCutout(image, whole) {
  const { canvas, context } = toCanvas(image, whole, 400);
  const { width, height } = canvas;
  const { data } = context.getImageData(0, 0, width, height);
  let left = width, top = height, right = -1, bottom = -1, clear = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < 20) { clear++; continue; }
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
  }
  if (right < 0 || clear < width * height * 0.01) return null;
  // Zurück auf die Originalgröße, mit einem Pixel Luft
  const factor = whole.width / width;
  const x = Math.max(0, (left - 1) * factor), y = Math.max(0, (top - 1) * factor);
  return { x, y, width: Math.min(whole.width, (right + 2) * factor) - x, height: Math.min(whole.height, (bottom + 2) * factor) - y };
}

const encode = (canvas, type, quality) => new Promise(resolve => canvas.toBlob(resolve, type, quality));

export async function preparePhoto(file, max = MAX_PHOTO) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const whole = { x: 0, y: 0, width: image.naturalWidth, height: image.naturalHeight };
    const cutout = findCutout(image, whole);
    const { canvas, context } = toCanvas(image, cutout || whole, cutout ? MAX_CUTOUT : max);
    let blob;
    if (cutout) {
      // WebP ist viel kleiner. Safari kann es nicht schreiben und liefert dann von selbst PNG.
      blob = await encode(canvas, 'image/webp', 0.85);
    } else {
      context.globalCompositeOperation = 'destination-over';
      context.fillStyle = '#FFFFFF';
      context.fillRect(0, 0, canvas.width, canvas.height);
      blob = await encode(canvas, 'image/jpeg', 0.8);
    }
    if (!blob) throw new Error('Foto konnte nicht verkleinert werden');
    return blob;
  } finally { URL.revokeObjectURL(url); }
}

// Ausschnitte und gezeichnete Beispiele haben keinen Hintergrund, echte Fotos sind immer JPEG
export const isCutout = blob => ['image/png', 'image/webp', 'image/svg+xml'].includes(blob?.type);

// Muss direkt beim Tippen laufen, sonst erlaubt Safari das Lesen nicht. Gibt null zurück, wenn kein Bild kopiert ist.
export async function pasteImage() {
  for (const entry of await navigator.clipboard.read()) {
    const type = entry.types.find(name => name.startsWith('image/'));
    if (type) return entry.getType(type);
  }
  return null;
}
