import { APP_STORE, PLAY_STORE } from '../data/site';
import { isStill, onStill, setStill } from './motion';

/* Pop-in on scroll */
const seen = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    seen.unobserve(e.target);
  }),
  { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
);
document.querySelectorAll('[data-pop]').forEach((el) => seen.observe(el));

/* Screen recordings load and play only while they are on screen */
const onScreen = new Set<HTMLVideoElement>();
const sync = (v: HTMLVideoElement) => (onScreen.has(v) && !isStill() ? v.play().catch(() => {}) : v.pause());
const videos = new IntersectionObserver((entries) => entries.forEach((e) => {
  const v = e.target as HTMLVideoElement;
  e.isIntersecting ? onScreen.add(v) : onScreen.delete(v);
  sync(v);
}), { rootMargin: '10%' });
const allVideos = document.querySelectorAll<HTMLVideoElement>('video');
allVideos.forEach((v) => videos.observe(v));
onStill(() => allVideos.forEach(sync));

/* Pause animations button */
const button = document.getElementById('motion') as HTMLButtonElement;
const label = () => {
  const still = document.documentElement.classList.contains('still');
  button.setAttribute('aria-pressed', String(still));
  button.textContent = still ? 'Play animations' : 'Pause animations';
};
if (isStill()) document.documentElement.classList.add('still');
label();
button.addEventListener('click', () => {
  setStill(!document.documentElement.classList.contains('still'));
  label();
});

/* On a phone, "Get the app" goes straight to the right store */
const ua = navigator.userAgent;
const store = /android/i.test(ua) ? PLAY_STORE : /iphone|ipad|ipod/i.test(ua) ? APP_STORE : null;
if (store) document.querySelectorAll<HTMLAnchorElement>('[data-get-app]').forEach((a) => { a.href = store; });
