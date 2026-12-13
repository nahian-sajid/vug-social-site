# VUG Social website

The marketing site for VUG Social. It is a static site built with [Astro](https://astro.build): plain HTML, CSS and a little TypeScript, with no framework in the browser, no backend and no trackers.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321, updates as you edit
npm run build      # type-checks, then writes the site to dist/
npm run preview    # serves dist/
npm test           # browser test, needs Chrome and a running preview
```

Needs Node 22 or newer.

## Where things are

| Path | What |
|---|---|
| `src/pages/` | One file per page. `vug.astro` is the page people see when someone sends them a VUG |
| `src/components/` | The sections of the home page, plus header, footer and store badges |
| `src/data/vug.ts` | Stickers, backgrounds, feelings and the words a VUG can say |
| `src/data/faq.ts`, `site.ts` | FAQ answers, menu links, store links |
| `src/legal/` | The legal text, kept apart from the design so a wording change is a one-file edit |
| `src/scripts/` | `pile` (hero stickers), `studio` and `card` (VUG maker), `map` (Canada) |
| `public/` | Images, stickers and app recordings |
| `tools/` | Scripts that made the assets, and the browser test |

## Common changes

**Add a sticker.** Run `python tools/die_cut.py new.png public/stickers/new.webp --max 280` to give it the white edge, then add a line to the **end** of `ART` in `src/data/vug.ts`. Links people have already sent store positions in that list, so never reorder it or remove from it. The same goes for `BACKDROPS` and `WORDS`.

**Change legal text.** Edit the file in `src/legal/`, and the date in the matching file in `src/pages/`. The contents list builds itself from the `<h2>` headings.

## How a VUG link works

`vug.html#16103505502…` holds the whole VUG: background, words, and each sticker's position, turn and size. Nothing is saved on a server. Words are picked from a list, not typed, so a link on the VUG domain can never carry someone's abuse. A visitor's own photo never leaves their device, so those VUGs go out as a picture instead of a link.

## Put it online

`.github/workflows/deploy.yml` publishes to GitHub Pages on every push to `main`. Do this once: **Settings > Pages > Source > GitHub Actions**.

For `givevugs.com`, any static host works: build command `npm run build`, output folder `dist`. Set `SITE_URL` if the address is different.

## Credits

Fonts: Fredoka and Nunito (SIL Open Font License). Our Fredoka file has one change: the original squeezes the space before a capital V, which turned "a VUG" into "aVUG". Map outline: Natural Earth (public domain). Friends photo by pressfoto, Magnific.
