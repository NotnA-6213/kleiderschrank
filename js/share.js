// Zeichnet ein gemerktes Outfit als Bild zum Teilen
import { photoUrl } from './ui.js';
import { isCutout } from './photo.js';

const WIDTH = 1080, HEIGHT = 1350, PAD = 60, GAP = 24;

export async function outfitImage(outfit, parts) {
  const shown = parts.slice(0, 4);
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

  // Ein bis vier Teile füllen die Fläche unter der Überschrift
  const columns = shown.length > 1 ? 2 : 1;
  const rows = Math.ceil(shown.length / columns);
  const top = 265;
  const cellHeight = (HEIGHT - top - PAD - (rows - 1) * GAP) / rows;
  for (const [i, item] of shown.entries()) {
    const wide = columns === 1 || (i === shown.length - 1 && shown.length % 2 === 1);
    const cellWidth = wide ? WIDTH - 2 * PAD : (WIDTH - 2 * PAD - GAP) / 2;
    const x = PAD + (i % columns) * (cellWidth + GAP);
    const y = top + Math.floor(i / columns) * (cellHeight + GAP);
    context.save();
    context.beginPath();
    context.roundRect(x, y, cellWidth, cellHeight, 48);
    context.fillStyle = '#E9E6DF';
    context.fill();
    context.clip();
    if (item.photo) {
      const image = new Image();
      image.src = photoUrl(item.photo);
      await image.decode();
      // Fotos füllen die Fläche, Ausschnitte und Beispiele bleiben ganz sichtbar
      const cutout = isCutout(item.photo);
      const scale = (cutout ? 0.92 : 1) * (cutout ? Math.min : Math.max)(cellWidth / image.naturalWidth, cellHeight / image.naturalHeight);
      const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
      context.drawImage(image, x + (cellWidth - width) / 2, y + (cellHeight - height) / 2, width, height);
    }
    context.restore();
  }
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88));
  return new File([blob], 'outfit.jpg', { type: 'image/jpeg' });
}
