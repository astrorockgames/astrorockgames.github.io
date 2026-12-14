// Runs after every build. A failure here stops the deployment.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_ADS_SHA256, ROOT_FILES } from './root-files.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const errors = [];
const sha = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

for (const file of ROOT_FILES) {
  const source = join(root, file);
  const built = join(dist, file);
  if (!existsSync(source)) errors.push(`${file} is missing from the repository root`);
  else if (!existsSync(built)) errors.push(`${file} is missing from dist/`);
  else if (sha(source) !== sha(built)) errors.push(`dist/${file} differs from the original`);
}
if (existsSync(join(root, 'app-ads.txt')) && sha(join(root, 'app-ads.txt')) !== APP_ADS_SHA256) {
  errors.push('app-ads.txt has changed. If intentional, update APP_ADS_SHA256 in scripts/root-files.mjs');
}

// Every internal link, image and script must point at a file that was built.
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const isFile = (path) => existsSync(path) && statSync(path).isFile();
const resolves = (url) => {
  const path = join(dist, decodeURIComponent(url));
  return isFile(path) || isFile(`${path}.html`) || isFile(join(path, 'index.html'));
};
const pages = existsSync(dist) ? walk(dist).filter((f) => f.endsWith('.html')) : [];
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const urls = [...html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)].map((m) => m[1]);
  for (const [, set] of html.matchAll(/srcset="([^"]+)"/g)) {
    urls.push(...set.split(',').map((part) => part.trim().split(' ')[0]));
  }
  for (const url of new Set(urls)) {
    if (url.startsWith('/') && !resolves(url)) errors.push(`${relative(dist, page)}: broken link ${url}`);
  }
}

if (errors.length) {
  console.error(`\nBuild verification FAILED:\n- ${errors.join('\n- ')}\n`);
  process.exit(1);
}
console.log(`Build verified: ${ROOT_FILES.join(', ')} match the originals; links OK on ${pages.length} pages.`);
