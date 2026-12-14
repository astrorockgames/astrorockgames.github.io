import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { PLATFORMS, STORES, type StoreId } from './platforms';

// Artwork is picked up by file name, so nothing needs to be listed in game.json.
const art = import.meta.glob<ImageMetadata>('/content/games/*/{icon,cover,logo,character}.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
});
const shots = import.meta.glob<ImageMetadata>('/content/games/*/screenshots/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
});

// A game page shows at most this many screenshots (the first ones by file name).
const MAX_SCREENSHOTS = 8;

export type Game = CollectionEntry<'games'>['data'] & {
  slug: string;
  url: string;
  icon: ImageMetadata;
  cover?: ImageMetadata;
  logo?: ImageMetadata;
  character?: ImageMetadata;
  screenshots: ImageMetadata[];
  groups: string[];
  links: { id: StoreId; url: string }[];
};

const findArt = (slug: string, name: 'icon' | 'cover' | 'logo' | 'character') =>
  Object.entries(art).find(([path]) => path.startsWith(`/content/games/${slug}/${name}.`))?.[1];

export async function getGames(): Promise<Game[]> {
  const entries = await getCollection('games', ({ data }) => !data.hidden);
  return entries
    .map(({ id, data }) => {
      const icon = findArt(id, 'icon');
      if (!icon) throw new Error(`Missing artwork: add content/games/${id}/icon.png (square image)`);
      return {
        ...data,
        slug: id,
        url: `/games/${id}`,
        icon,
        cover: findArt(id, 'cover'),
        logo: findArt(id, 'logo'),
        character: findArt(id, 'character'),
        screenshots: Object.keys(shots)
          .filter((path) => path.startsWith(`/content/games/${id}/screenshots/`))
          .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
          .slice(0, MAX_SCREENSHOTS)
          .map((path) => shots[path]),
        groups: [...new Set(data.platforms.map((p) => PLATFORMS[p].group))],
        links: (Object.keys(STORES) as StoreId[])
          .filter((key) => data.stores[key])
          .map((key) => ({ id: key, url: data.stores[key]! })),
      };
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export const released = (games: Game[]) => games.filter((g) => g.status === 'released');
export const upcoming = (games: Game[]) => games.filter((g) => g.status === 'coming-soon');
export const featured = (games: Game[]) => released(games).filter((g) => g.featured);

/** Games sharing a genre come first, then the rest in their usual order. */
export function relatedTo(game: Game, games: Game[], count = 3) {
  const shared = (other: Game) => other.categories.filter((c) => game.categories.includes(c)).length;
  return games
    .filter((g) => g.slug !== game.slug)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, count);
}
