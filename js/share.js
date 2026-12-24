// Zeichnet ein gemerktes Outfit als Bild zum Teilen
import { photoUrl } from './ui.js';
import { isCutout } from './photo.js';
import { layout } from './outfit.js';
import { measureShapes } from './shape.js';

const WIDTH = 1080, HEIGHT = 1350, PAD = 60;

export async function outfitImage(outfit, parts) {
  await measureShapes(parts);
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
  for (const { item, x, y, w, h, at, hem } of layout(parts)) {
    if (!item.photo) continue;
    const image = new Image();
    image.src = photoUrl(item.photo);
    await image.decode();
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
    context.drawImage(image, left, upper, width, height);
    context.restore();
  }
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88));
  return new File([blob], 'outfit.jpg', { type: 'image/jpeg' });
}
