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
`PUBLIC_POSTHOG_KEY` in `.env.production` (a public value) turns on analytics and feed click tracking.

`public/isryandayfired/` is served unchanged at `/isryandayfired/`.

## Contact form

`worker/index.js` handles `POST /api/contact`. It checks a honeypot field and Turnstile, then sends the message through [Resend](https://resend.com).
Until the settings below exist, the form shows a friendly "not switched on yet" message.

Set these in Cloudflare → `kylepetzinger-com` → Settings:

| Name | Kind | Value |
|---|---|---|
| `RESEND_API_KEY` | Secret (runtime) | Resend API key |
| `CONTACT_TO` | Secret (runtime) | Inbox that receives messages |
| `CONTACT_FROM` | Set in `wrangler.jsonc` `vars` (not the dashboard: deploys overwrite dashboard variables) | `Kyle's site <contact@send.kylepetzinger.com>` |
| `TURNSTILE_SECRET_KEY` | Secret (runtime) | Turnstile widget secret |
| `PUBLIC_TURNSTILE_SITE_KEY` | `.env.production` in the repo (public value) | Turnstile widget site key |

Verify a **subdomain** such as `send.kylepetzinger.com` in Resend so the root domain's Google mail (MX) records stay untouched.
