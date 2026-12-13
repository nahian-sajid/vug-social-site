# VUG Social website: Option C (Playful)

Static marketing site for VUG Social. Plain HTML and CSS, with no build step and no outside dependencies: the fonts, images, video and stickers are all in `assets/`.

## Pages
- `index.html`: home page
- `about.html`: about
- `terms.html`, `privacy.html`: legal (English)
- `conditions.html`: French version

## Run it locally
Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
# or
python -m http.server 8000
```

## Put it online (GitHub Pages)
Push to GitHub, then go to Settings > Pages and choose "Deploy from a branch", branch `main`, folder `/ (root)`.
