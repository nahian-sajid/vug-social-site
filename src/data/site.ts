const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Path to a page or a file in public/, correct on GitHub Pages and on a custom domain. */
export const url = (path = '') => `${base}/${path}`;

export const APP_STORE = 'https://apps.apple.com/ca/app/vug-social/id1566899770';
export const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.givevugs.vug2025';
export const EMAIL = 'info@givevugs.com';

export const NAV = [
  { label: 'Make a VUG', href: url('#make') },
  { label: 'The app', href: url('#app') },
  { label: 'Mission', href: url('#mission') },
  { label: 'About', href: url('about.html') },
];

export const SOCIAL = [
  ['Instagram', 'https://www.instagram.com/givevugs/'],
  ['TikTok', 'https://www.tiktok.com/@givevugs'],
  ['Facebook', 'https://www.facebook.com/GiveVUGS'],
  ['LinkedIn', 'https://www.linkedin.com/company/givevugs'],
] as const;

export const COMPANY = [
  ['About', url('about.html')],
  ['Partners', url('partners.html')],
  ['Merchants', url('merchants.html')],
  ['Blog', url('blog.html')],
  ['Investors', url('investors.html')],
  ['Careers', url('careers.html')],
  ['Press', url('press.html')],
  ['Contact', url('contact.html')],
] as const;

export const LEGAL = [
  ['Terms', url('terms.html')],
  ['Privacy', url('privacy.html')],
] as const;
