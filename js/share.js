// Zeichnet ein gemerktes Outfit als Bild zum Teilen
import { photoUrl } from './ui.js';
import { isCutout } from './photo.js';
import { layout } from './outfit.js';

const WIDTH = 1080, HEIGHT = 1350, PAD = 60;

export async function outfitImage(outfit, parts) {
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
  for (const { item, x, y, w, h } of layout(parts)) {
    if (!item.photo) continue;
    const image = new Image();
    image.src = photoUrl(item.photo);
    await image.decode();
    const boxWidth = area.width * w / 100, boxHeight = area.height * h / 100;
    const scale = Math.min(boxWidth / image.naturalWidth, boxHeight / image.naturalHeight);
    const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
    const left = PAD + area.width * x / 100 + (boxWidth - width) / 2;
    const upper = top + area.height * y / 100 + (boxHeight - height) / 2;
    context.save();
    if (isCutout(item.photo)) {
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
