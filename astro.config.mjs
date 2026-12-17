import { defineConfig } from 'astro/config';
import rootFiles from './scripts/copy-root-files.mjs';
import pressKit from './scripts/press-kit.mjs';

export default defineConfig({
  site: 'https://astrorockgames.com',
  // "preserve" keeps the file layout of src/pages, so /privacypolicy stays
  // privacypolicy.html and keeps working at the address already in use.
  build: { format: 'preserve' },
  trailingSlash: 'ignore',
  integrations: [rootFiles(), pressKit()],
});
