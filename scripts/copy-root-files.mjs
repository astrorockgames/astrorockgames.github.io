import { copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { ROOT_FILES } from './root-files.mjs';

export default function rootFiles() {
  let root;
  return {
    name: 'copy-root-files',
    hooks: {
      'astro:config:done': ({ config }) => { root = config.root; },
      'astro:build:done': async ({ dir, logger }) => {
        for (const file of ROOT_FILES) {
          await copyFile(fileURLToPath(new URL(file, root)), fileURLToPath(new URL(file, dir)));
          logger.info(`Copied ${file} to the site root`);
        }
      },
    },
  };
}
