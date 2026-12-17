// Builds the downloadable press kit: original (full-size) game artwork and the
// studio logos are copied to /press-kit/ and packed into ZIP files.
// Nothing here needs editing when a game is added: it reads content/games.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { crc32 } from 'node:zlib';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const IMAGE = /\.(png|jpe?g|webp)$/i;
const ART = /^(icon|cover|logo)\.(png|jpe?g|webp)$/i;

// A ZIP file with no compression ("stored"). Images are already compressed.
function zip(files) {
  const parts = [];
  const central = [];
  let offset = 0;
  const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b; };
  const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; };
  for (const { name, data } of files) {
    const nameBytes = Buffer.from(name, 'utf8');
    const crc = crc32(data);
    const local = Buffer.concat([
      u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21),
      u32(crc), u32(data.length), u32(data.length), u16(nameBytes.length), u16(0), nameBytes, data,
    ]);
    central.push(Buffer.concat([
      u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21),
      u32(crc), u32(data.length), u32(data.length), u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0), u32(0),
      u32(offset), nameBytes,
    ]));
    parts.push(local);
    offset += local.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.concat([
    u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(directory.length), u32(offset), u16(0),
  ]);
  return Buffer.concat([...parts, directory, end]);
}

export default function pressKit() {
  let root;
  return {
    name: 'press-kit',
    hooks: {
      'astro:config:done': ({ config }) => { root = fileURLToPath(config.root); },
      'astro:build:done': async ({ dir, logger }) => {
        const out = join(fileURLToPath(dir), 'press-kit');
        const everything = [];
        const add = async (folder, sourceFile, zipFolder) => {
          const target = join(out, folder, basename(sourceFile));
          await mkdir(join(out, folder), { recursive: true });
          await copyFile(sourceFile, target);
          return { name: `${zipFolder}/${basename(sourceFile)}`, data: readFileSync(sourceFile) };
        };

        // Studio logos
        const studio = [];
        for (const file of ['logo.png', 'logo-mark.png']) {
          studio.push(await add('studio', join(root, 'src/assets', file), 'astro-rock-games'));
        }
        await writeFile(join(out, 'studio.zip'), zip(studio));
        everything.push(...studio.map((f) => ({ ...f, name: `studio/${basename(f.name)}` })));

        // Games
        const gamesDir = join(root, 'content/games');
        let count = 0;
        for (const slug of readdirSync(gamesDir).sort()) {
          const base = join(gamesDir, slug);
          const json = join(base, 'game.json');
          if (!statSync(base).isDirectory() || !existsSync(json)) continue;
          if (JSON.parse(readFileSync(json, 'utf8')).hidden) continue;
          const files = [];
          for (const name of readdirSync(base).sort()) {
            if (ART.test(name)) files.push(await add(slug, join(base, name), slug));
          }
          const shots = join(base, 'screenshots');
          if (existsSync(shots)) {
            for (const name of readdirSync(shots).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
              if (!IMAGE.test(name)) continue;
              const target = join(out, slug, 'screenshots');
              await mkdir(target, { recursive: true });
              await copyFile(join(shots, name), join(target, name));
              files.push({ name: `${slug}/screenshots/${name}`, data: readFileSync(join(shots, name)) });
            }
          }
          await writeFile(join(out, `${slug}.zip`), zip(files));
          everything.push(...files);
          count++;
        }
        await writeFile(join(out, 'astro-rock-games-press-kit.zip'), zip(everything));
        logger.info(`Press kit: ${count} games, ${everything.length} files (ZIP packs written)`);
      },
    },
  };
}
