# VUG Social website

Marketing site for VUG Social (GiveVUGS Corp., Calgary), a virtual-hug messaging app. Setup and everyday tasks are in `README.md`.

## Stack

Astro 6 static output, vanilla TypeScript, no client framework, no backend, no analytics. Node 22+.
`npm run build` = `astro check` + build. `npm test` = `tools/e2e.mjs` against a running preview (or pass a URL).

## Rules

- **Branches:** `feature/`, `fix/` or `chore/` from `main`. Never commit to `main`.
- **Design:** Fredoka (display) and Nunito (body) only. Colours are the tokens in `src/styles/global.css`. Depth is one solid
  bottom shadow; no black outlines, blurs or gradients on controls. Boldness lives in the stickers, so keep what surrounds them plain.
- **`ART`, `BACKDROPS`, `WORDS` in `src/data/vug.ts` are append-only.** Sent links store their positions.
- **No free text in VUG links.** Words come from the list, so nothing abusive can be hosted on the VUG domain. `decode()` rejects anything else.
- **Legal text is verbatim** from the company. Never reword `src/legal/` for design reasons.
- **Facts only.** Product claims come from the App Store listing, givevugs.com or the legal pages. No invented stats, reviews or counts.
- Page addresses (`about.html`, `terms.html`, `privacy.html`, `conditions.html`) must keep working. Build links with `url()`, since
  GitHub Pages serves the site from a sub-folder.
- Movement goes through `src/scripts/motion.ts` (OS reduced-motion setting + the footer's Pause button).

## Gotchas

- **Astro stays on 6 for now.** Astro 7 and Rollup ship unsigned native binaries that Windows Smart App Control blocks, hence the
  `rollup` -> `@rollup/wasm-node` override in `package.json`.
- `npm audit` lists Astro/sharp advisories. They concern server rendering and image optimisation, which a static build doesn't
  ship. Review again before adding any server feature or processing uploaded images.
- `--outDir` on another drive fails (Astro renames files, which can't cross drives).
- Percentage padding on `.phone` is relative to its parent: wrap it in a sized element.
