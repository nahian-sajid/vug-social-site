import type { APIRoute } from 'astro';
import { url } from '../data/site';

import { POSTS } from '../data/blog';

const PAGES = [
  '', 'about.html', 'partners.html', 'merchants.html', 'blog.html', 'investors.html', 'careers.html', 'press.html', 'contact.html',
  'terms.html', 'privacy.html', 'conditions.html', 'confidentialite.html',
  ...POSTS.map((p) => `blog/${p.slug}.html`),
];

export const GET: APIRoute = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map((p) => `  <url><loc>${new URL(url(p), site)}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
