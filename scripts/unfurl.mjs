// Fetches title / image / site name for each feed entry's URL and caches it in
// src/data/previews.json. Entries already cached are skipped. Network failures
// never fail the build: the card just falls back to the bare URL.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const FEED_DIR = 'src/content/feed';
const CACHE = 'src/data/previews.json';

const cache = JSON.parse(await readFile(CACHE, 'utf8').catch(() => '{}'));
const files = (await readdir(FEED_DIR, { recursive: true })).filter((f) => f.endsWith('.md'));

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

function meta(html, ...keys) {
  for (const key of keys) {
    const re = new RegExp(
      `<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${key}["']`,
      'i',
    );
    const m = html.match(re);
    if (m) return decode(m[1] ?? m[2]);
  }
}

let changed = false;
for (const file of files) {
  const text = await readFile(join(FEED_DIR, file), 'utf8');
  const url = text.match(/^url:\s*["']?([^\s"']+)/m)?.[1];
  if (!url || cache[url]) continue;
  try {
    const res = await fetch(url, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; link-preview/1.0)' },
      signal: AbortSignal.timeout(8000),
    });
    const html = (await res.text()).slice(0, 300_000);
    let image = meta(html, 'og:image', 'twitter:image');
    if (image) image = new URL(image, url).href;
    cache[url] = {
      title: meta(html, 'og:title', 'twitter:title') ?? (decode(html.match(/<title[^>]*>([^<]*)/i)?.[1] ?? '') || undefined),
      description: meta(html, 'og:description', 'description'),
      image,
      site: meta(html, 'og:site_name') ?? new URL(url).hostname.replace(/^www\./, ''),
    };
    changed = true;
    console.log(`unfurled ${url}`);
  } catch (err) {
    console.warn(`could not unfurl ${url}: ${err.message}`);
  }
}

if (changed) await writeFile(CACHE, JSON.stringify(cache, null, 2) + '\n');
