// Regenerates the logo mark and favicons from src/assets/logo.png.
// Run: node scripts/make-icons.mjs
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// The source logo sits on a white rounded tile. Flood-fill from the edges to remove
// the tile; the white ring inside the helmet is enclosed, so it is kept.
const { data, info } = await sharp('src/assets/logo.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const isBackground = (p) => data[p * 4 + 3] < 250 || Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]) > 235;
const outside = new Uint8Array(width * height);
const queue = [0];
outside[0] = 1;
const neighbours = (p) => [p % width && p - 1, p % width < width - 1 && p + 1, p >= width && p - width, p < width * (height - 1) && p + width]
  .filter((n) => n !== false && n !== 0);
while (queue.length) {
  for (const n of neighbours(queue.pop())) {
    if (!outside[n] && isBackground(n)) { outside[n] = 1; queue.push(n); }
  }
}
for (let p = 0; p < width * height; p++) {
  if (outside[p]) data[p * 4 + 3] = 0;
}
// Soften the cut: grey edge pixels become partly transparent black.
for (let p = 0; p < width * height; p++) {
  if (outside[p] || !neighbours(p).some((n) => outside[n])) continue;
  const [r, g, b] = data.subarray(p * 4, p * 4 + 3);
  if (Math.max(r, g, b) - Math.min(r, g, b) < 20) {
    data[p * 4 + 3] = 255 - r;
    data.fill(0, p * 4, p * 4 + 3);
  }
}
const logo = await sharp(data, { raw: info }).png().trim().toBuffer();
await writeFile('src/assets/logo-mark.png', logo);

async function icon(size, padding) {
  const inner = Math.round(size * (1 - padding * 2));
  const art = await sharp(logo).resize(inner, inner, { fit: 'contain', background: '#00000000' }).toBuffer();
  const tile = `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * 0.22}" fill="#fff"/></svg>`;
  return sharp(Buffer.from(tile)).composite([{ input: art, gravity: 'center' }]).png().toBuffer();
}

await writeFile('public/favicon-192.png', await icon(192, 0.04));
await writeFile('public/favicon-512.png', await icon(512, 0.06));
await writeFile('public/apple-touch-icon.png', await icon(180, 0.08));

// .ico file containing a single 32×32 PNG
const png = await icon(32, 0);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18);
await writeFile('public/favicon.ico', Buffer.concat([header, png]));
console.log('Logo mark and favicons written');
