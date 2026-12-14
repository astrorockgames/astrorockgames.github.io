// Social sharing images (1200×630), generated at build time.
import type { APIRoute } from 'astro';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { getGames } from '../../lib/games';

const file = (path: string) => join(process.cwd(), path);

export async function getStaticPaths() {
  const games = await getGames();
  return [
    { params: { name: 'default' }, props: { art: 'src/assets/logo-mark.png', color: '#d8f1ff', rounded: false } },
    ...games.map((g) => ({
      params: { name: g.slug },
      props: { art: `content/games/${g.slug}/icon`, color: g.color, rounded: true },
    })),
  ];
}

export const GET: APIRoute = async ({ props }) => {
  const { art, color, rounded } = props as { art: string; color: string; rounded: boolean };
  let source = file(art);
  if (rounded) {
    const dir = file(art.replace(/\/icon$/, ''));
    source = join(dir, readdirSync(dir).find((f) => /^icon\.(png|jpe?g|webp)$/.test(f))!);
  }
  const size = 500;
  let image = sharp(source).resize(size, size, { fit: 'contain', background: '#00000000' }).ensureAlpha();
  if (rounded) {
    const mask = `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="110"/></svg>`;
    image = sharp(await image.png().toBuffer()).composite([{ input: Buffer.from(mask), blend: 'dest-in' }]);
  }
  const star = (x: number, y: number, s: number) =>
    `<path transform="translate(${x} ${y}) scale(${s})" fill="#fde000" d="M12 1l3 7.500L23 12l-8 3.500L12 23l-3-7.500L1 12l8-3.500z"/>`;
  const background = `<svg width="1200" height="630"><rect width="1200" height="630" fill="${color}"/>
    <circle cx="600" cy="315" r="295" fill="#ffffff" opacity="0.7"/>
    ${star(150, 110, 3)}${star(980, 430, 4)}${star(1030, 90, 2)}${star(190, 450, 2)}
    <circle cx="120" cy="315" r="40" fill="#fe95bd"/><circle cx="1090" cy="260" r="28" fill="#00aefd"/></svg>`;
  const png = await sharp(Buffer.from(background))
    .composite([{ input: await image.png().toBuffer(), left: 350, top: 65 }])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
