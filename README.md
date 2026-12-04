# kylepetzinger.com

Personal site: links plus a feed of what Kyle is reading, watching and listening to.
Built with [Astro](https://astro.build), deployed on Cloudflare Workers (static assets) from this repo.

## Add something to the feed

Drop one Markdown file in `src/content/feed/` (any name, e.g. `2026-12-04-some-article.md`):

```md
---
url: https://example.com/article   # omit for a `thinking` note
type: reading                      # reading | watching | tv | listening | playing | using | thinking
date: 2026-12-04
now: false                         # true = show in the "Currently…" box
# title / image: optional overrides of the auto preview
---
Optional note.
```

From your phone: the **Post to my site** share-sheet shortcut does this for you. Setup: [docs/share-shortcut.md](docs/share-shortcut.md).

On build, `scripts/unfurl.mjs` fetches each new URL's title, image and site name into
`src/data/previews.json` (commit it to avoid re-fetching).

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # unfurl + build to dist/
```

## Deploy (Cloudflare)

Cloudflare dashboard → Workers & Pages → Create → Import a repository → this repo.
Build command `npm run build`, deploy command `npx wrangler deploy` (config in `wrangler.jsonc`).
Optional env var `PUBLIC_POSTHOG_KEY` turns on analytics and feed click tracking.

`public/isryandayfired/` is served unchanged at `/isryandayfired/`.
