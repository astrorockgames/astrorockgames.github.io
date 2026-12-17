import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { PLATFORM_IDS, STORES, type StoreId } from './lib/platforms';

const link = z.union([z.literal(''), z.url({ protocol: /^https$/ })]).optional();

const games = defineCollection({
  loader: glob({
    base: './content/games',
    pattern: '*/game.json',
    // The folder name is the page address: /games/<folder-name>
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z
    .strictObject({
      name: z.string().min(1),
      storeName: z.string().optional(),
      shortDescription: z.string().min(1).max(180),
      description: z.array(z.string()).min(1),
      highlights: z.array(z.string()).default([]),
      howToPlay: z.array(z.string()).default([]),
      whatsNew: z.strictObject({ version: z.string().optional(), text: z.string().min(1) }).optional(),
      categories: z.array(z.string()).min(1),
      platforms: z.array(z.enum(PLATFORM_IDS)).min(1),
      stores: z
        .strictObject({ appStore: link, googlePlay: link, amazon: link, metaStore: link, steam: link })
        .default({}),
      status: z.enum(['released', 'coming-soon']),
      featured: z.boolean().default(false),
      topSection: z.boolean().default(false),
      releaseDate: z.union([z.literal(''), z.iso.date()]).optional(),
      order: z.number().default(100),
      containsAds: z.boolean().optional(),
      ageRating: z.string().optional(),
      color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#dcf3ff'),
      hidden: z.boolean().default(false),
    })
    .superRefine((game, ctx) => {
      let links = 0;
      for (const [key, url] of Object.entries(game.stores)) {
        if (!url) continue;
        links++;
        const { platform } = STORES[key as StoreId];
        if (!game.platforms.includes(platform)) {
          ctx.addIssue({ code: 'custom', message: `"stores.${key}" has a link, so "platforms" must include "${platform}"` });
        }
      }
      if (game.status === 'released' && links === 0) {
        ctx.addIssue({ code: 'custom', message: 'A released game needs at least one store link (or set "status" to "coming-soon")' });
      }
    }),
});

export const collections = { games };
