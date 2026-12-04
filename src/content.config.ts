import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const TYPES = ['reading', 'watching', 'tv', 'listening', 'playing', 'using', 'thinking'] as const;

const feed = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/feed' }),
  schema: z.object({
    url: z.string().url().optional(), // optional only for `thinking` notes
    type: z.enum(TYPES),
    date: z.coerce.date(),
    now: z.boolean().default(false), // pin in the "Currently…" box
    title: z.string().optional(), // overrides the auto preview
    image: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { feed };
