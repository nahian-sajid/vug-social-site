import { defineConfig } from 'astro/config';

// SITE_URL and BASE_PATH are set by the GitHub Pages workflow. For a custom domain
// (givevugs.com) set SITE_URL to it and leave BASE_PATH empty.
export default defineConfig({
  site: process.env.SITE_URL || 'https://givevugs.com',
  base: process.env.BASE_PATH || '/',
  // Keeps the old addresses working: about.html, terms.html, privacy.html, conditions.html
  build: { format: 'file' },
  trailingSlash: 'never',
  devToolbar: { enabled: false },
});
