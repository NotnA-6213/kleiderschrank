// Zeichnet ein gemerktes Outfit als Bild zum Teilen, flach oder an der Puppe
import { photoUrl } from './ui.js';
import { isCutout } from './photo.js';
import { layout } from './outfit.js';
import { measureShapes } from './shape.js';
import { DOLL_SCALE, dollProblem, dollScene, measureDoll } from './doll.js';

const WIDTH = 1080, HEIGHT = 1350, PAD = 60;

async function load(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

// Körper oder Kopf der Puppe als Bild, Farben wie .doll im CSS. Der Rand lässt Platz für erhobene Hände.
async function loadDrawing(content, size) {
  const shapes = content.replaceAll('class="soft"', 'fill="#000" fill-opacity="0.1" stroke="none"');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-20 -20 140 140"><g fill="#D2C4B1" stroke="#A09280" stroke-width="0.5" stroke-linejoin="round">${shapes}</g></svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try { return await load(url); } finally { URL.revokeObjectURL(url); }
}

// Legt den Schatten nur auf den Stoff
function shaded(image, stops, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = 'source-atop';
  const gradient = context.createLinearGradient(0, 0, canvas.width, 0);
  stops.forEach(([place, color]) => gradient.addColorStop(Math.min(1, Math.max(0, place)), color));
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function outfitImage(outfit, parts, wantsDoll = false) {
  await measureShapes(parts);
  if (wantsDoll) await measureDoll(parts);
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  context.fillStyle = '#F4F3EF';
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = '#16161A';
  context.font = "800 84px 'Bricolage Grotesque', system-ui, sans-serif";
  context.fillText(outfit.name, PAD, 150, WIDTH - 2 * PAD);
  context.fillStyle = '#5F5E66';
  context.font = '500 38px Inter, system-ui, sans-serif';
  context.fillText(outfit.occasion, PAD, 215);

  // Fläche unter der Überschrift, darauf liegen die Teile wie auf der Outfit-Seite
  const top = 265;
  const area = { width: WIDTH - 2 * PAD, height: HEIGHT - top - PAD };
  context.beginPath();
  context.roundRect(PAD, top, area.width, area.height, 48);
  context.fillStyle = '#E9E6DF';
  context.fill();
  // Quadrat wie auf der Outfit-Seite, sonst stimmen die Größen nicht
  const side = Math.min(area.width, area.height);
  const startX = PAD + (area.width - side) / 2, startY = top + (area.height - side) / 2;
  const drawPiece = async ({ item, x, y, w, h, at, hem, flip, stops }) => {
    if (!item.photo) return;
    const image = await load(photoUrl(item.photo));
    const boxWidth = side * w / 100, boxHeight = side * h / 100;
    const scale = Math.min(boxWidth / image.naturalWidth, boxHeight / image.naturalHeight);
    const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
    const left = startX + side * x / 100 + (boxWidth - width) / 2;
    const upper = startY + side * y / 100 + (boxHeight - height) * (at === 'top' ? 0 : at === 'bottom' ? 1 : 0.5);
    context.save();
    if (isCutout(item.photo)) {
      if (hem) {   // vom Shirt drunter nur den Saum, wie im CSS
        context.beginPath();
        context.rect(left - 30, startY + side * (y + h * 0.84) / 100, width + 60, boxHeight * 0.16 + 40);
        context.clip();
      }
      context.shadowColor = 'rgba(0, 0, 0, 0.25)';
      context.shadowBlur = 18;
      context.shadowOffsetY = 8;
    } else {
      context.beginPath();
      context.roundRect(left, upper, width, height, 28);
      context.clip();
    }
    if (flip) { context.translate(2 * left + width, 0); context.scale(-1, 1); }
    context.drawImage(stops ? shaded(image, stops, width, height) : image, left, upper, width, height);
    context.restore();
  };
  if (wantsDoll && !dollProblem(parts)) {
    const scene = dollScene(parts);
    const drawFigure = async content => context.drawImage(await loadDrawing(content, side * 1.4), startX - side * 0.2, startY - side * 0.2, side * 1.4, side * 1.4);
    context.save();
    context.translate(startX + side * 0.5, startY + side * 0.98);   // wie transform-origin im CSS
    context.scale(DOLL_SCALE, DOLL_SCALE);
    context.translate(-startX - side * 0.5, -startY - side * 0.98);
    await drawFigure(scene.body);
    for (const spot of scene.clothes) await drawPiece(spot);
    await drawFigure(scene.head);
    if (scene.hat) await drawPiece(scene.hat);
    context.restore();
  } else for (const spot of layout(parts)) await drawPiece(spot);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88));
  return new File([blob], 'outfit.jpg', { type: 'image/jpeg' });
}
