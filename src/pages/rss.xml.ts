import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getFeed } from '../lib/feed';
import { TYPE_LABELS } from '../data/types';

export async function GET(context: APIContext) {
  const feed = await getFeed();
  return rss({
    title: 'Kyle Petzinger',
    description: "What I'm reading, watching and listening to.",
    site: context.site!,
    items: feed.map((i) => ({
      title: `${TYPE_LABELS[i.data.type].label}: ${i.preview.title ?? (i.body ?? '').slice(0, 80)}`,
      link: i.data.url ?? `${context.site}feed/`,
      pubDate: i.data.date,
      description: i.body ?? '',
    })),
  });
}
