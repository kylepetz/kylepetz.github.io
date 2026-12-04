import { getCollection, type CollectionEntry } from 'astro:content';
import previews from '../data/previews.json';

export type Preview = { title?: string; description?: string; image?: string; site?: string };
export type Item = CollectionEntry<'feed'> & { preview: Preview };

export async function getFeed(): Promise<Item[]> {
  const entries = await getCollection('feed', ({ data }) => !data.draft);
  return entries
    .map((e) => {
      const cached: Preview = e.data.url ? (previews as Record<string, Preview>)[e.data.url] ?? {} : {};
      return {
        ...e,
        preview: {
          ...cached,
          title: e.data.title ?? cached.title ?? e.data.url,
          image: e.data.image ?? cached.image,
          site: cached.site ?? (e.data.url ? new URL(e.data.url).hostname.replace(/^www\./, '') : undefined),
        },
      };
    })
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
