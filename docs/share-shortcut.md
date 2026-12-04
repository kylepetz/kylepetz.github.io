# "Post to my site" iPhone shortcut

Share any link from Safari, YouTube, Spotify, Apple News, etc. → pick **Post to my site** → type an optional note → done.
The shortcut saves one file to `src/content/feed/` through the GitHub API. Cloudflare rebuilds the site, and
`scripts/unfurl.mjs` fills in the title, image and site name. The link is live in about a minute.

Setup takes about 20 minutes, once.

## 1. Make a GitHub token (on any device)

1. Open <https://github.com/settings/personal-access-tokens/new>.
2. **Name:** `Post to my site shortcut`. **Expiration:** 1 year (set a reminder to renew it).
3. **Repository access:** *Only select repositories* → `kylepetz/kylepetz.github.io`.
4. **Permissions → Repository permissions → Contents:** *Read and write*. Leave everything else as is.
5. **Generate token** and copy it (starts with `github_pat_`). It can only edit files in this one repo,
   and you can revoke it from the same page at any time.

## 2. Build the shortcut (Shortcuts app on iPhone)

Create a new shortcut named **Post to my site**. Tap the **ⓘ** at the bottom and turn on
**Show in Share Sheet**. Under *Receive*, keep only **URLs**, **Safari web pages** and **Text**, and set
*If there's no input* to **Get Clipboard**.

Add these actions in order. `[Name]` means "tap the variable called Name".

| # | Action | Set it up like this |
|---|---|---|
| 1 | **Text** | Paste your token. |
| 2 | **Set Variable** | Name `Token`, input: `[Text]` |
| 3 | **Get URLs from Input** | Input: `[Shortcut Input]` |
| 4 | **Get Item from List** | *First Item* from `[URLs]` |
| 5 | **Set Variable** | Name `Link`, input: `[Item from List]` |
| 6 | **Get Component of URL** | *Host* of `[Link]` |
| 7 | **Replace Text** | Find `^(www\|m)\.` → replace with nothing, in `[Component of URL]`. Tap *Show More*, turn on **Regular Expression**. |
| 8 | **Dictionary** | Add the domain → type pairs from the table below (all *Text*). |
| 9 | **Get Dictionary Value** | *Value* for key `[Updated Text]` in `[Dictionary]` |
| 10 | **Set Variable** | Name `Type`, input: `[Dictionary Value]` |
| 11 | **If** | `[Type]` *does not have any value* |
| 12 | ↳ **Text** | `reading` |
| 13 | ↳ **Set Variable** | Name `Type`, input: `[Text]` (end of If; delete the empty *Otherwise*) |
| 14 | **Ask for Input** | Type *Text*, prompt: `Your take? (leave blank to skip)` |
| 15 | **Set Variable** | Name `Note`, input: `[Provided Input]` |
| 16 | **Format Date** | `[Current Date]`, *Date Format:* **ISO 8601**, *Include ISO 8601 Time:* on |
| 17 | **Set Variable** | Name `Stamp`, input: `[Formatted Date]` |
| 18 | **Format Date** | `[Current Date]`, *Date Format:* **Custom**, format `yyyy-MM-dd-HHmmss` |
| 19 | **Set Variable** | Name `FileName`, input: `[Formatted Date]` |
| 20 | **Text** | The file, exactly as shown under *File template* below. |
| 21 | **Base64 Encode** | Input: `[Text]`. Tap *Show More*, set *Line Breaks* to **None**. |
| 22 | **Get Contents of URL** | See *Upload request* below. |
| 23 | **Get Dictionary Value** | *Value* for key `commit` in `[Contents of URL]` |
| 24 | **If** | `[Dictionary Value]` *has any value* |
| 25 | ↳ **Show Notification** | `Posted ✓` |
| 26 | **Otherwise** → **Show Result** | `[Contents of URL]` (shows GitHub's error if something went wrong) |

### Domain → type table (step 8)

Anything not listed is posted as `reading`. Add more domains any time.

| Key (domain) | Value (type) |
|---|---|
| `youtube.com`, `youtu.be`, `vimeo.com`, `letterboxd.com` | `watching` |
| `tv.apple.com`, `netflix.com`, `max.com`, `hulu.com`, `disneyplus.com`, `peacocktv.com`, `justwatch.com`, `imdb.com` | `tv` |
| `open.spotify.com`, `music.apple.com`, `podcasts.apple.com`, `soundcloud.com`, `bandcamp.com`, `overcast.fm`, `pca.st` | `listening` |
| `store.steampowered.com`, `nintendo.com`, `backloggd.com` | `playing` |
| `apps.apple.com`, `github.com`, `producthunt.com` | `using` |

(One row in the Dictionary action per domain; the commas above are just to keep this table short.)

### File template (step 20)

Type the dashes and labels; tap in the variables. The note goes on the line after the closing `---`.

```
---
url: "[Link]"
type: [Type]
date: [Stamp]
---
[Note]
```

### Upload request (step 22)

- **URL:** `https://api.github.com/repos/kylepetz/kylepetz.github.io/contents/src/content/feed/[FileName].md`
- **Method:** `PUT`
- **Headers:**
  - `Authorization` → `Bearer [Token]`
  - `Accept` → `application/vnd.github+json`
- **Request Body:** *JSON*
  - `message` (Text) → `Add link [Link]`
  - `content` (Text) → `[Base64 Encoded]`
  - `branch` (Text) → `main`

## 3. Try it

Open any article in Safari → Share → **Post to my site** (tap *Edit Actions* in the share sheet to pin it near the top).
You should see **Posted ✓**, a new commit on GitHub, and the link on the site a minute later.

## Optional tweaks

- **Pick the type yourself:** after step 13, add **Choose from Menu** with options `Auto`, `reading`, `watching`,
  `tv`, `listening`, `playing`, `using`. In each option except *Auto*, add **Text** with that word and
  **Set Variable** `Type`. One extra tap per post.
- **Pin to "Currently…":** add `now: true` as a line in the file template, in a second copy of the shortcut
  called *Now watching/reading*.
- **Review before it goes live:** add `draft: true` to the file template; publish later by deleting that line.
- **Fix a post:** edit or delete the file in `src/content/feed/` on github.com (the GitHub app works too).
