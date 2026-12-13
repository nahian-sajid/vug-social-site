/** One switch for all movement: the OS setting, or the footer button. */
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const KEY = 'vug-still';
const listeners = new Set<(still: boolean) => void>();
let still = false;
try { still = localStorage.getItem(KEY) === '1'; } catch { /* storage blocked */ }

export const isStill = () => still || reduced;
export const onStill = (fn: (still: boolean) => void) => { listeners.add(fn); };

export function setStill(value: boolean) {
  still = value;
  try { localStorage.setItem(KEY, value ? '1' : '0'); } catch { /* storage blocked */ }
  document.documentElement.classList.toggle('still', value);
  listeners.forEach((fn) => fn(isStill()));
}

/**
 * Run a frame loop only while `el` is on screen and movement is allowed.
 * `frame` gets seconds since the last frame.
 */
export function loopWhileVisible(el: Element, frame: (dt: number, now: number) => void) {
  let raf = 0, last = 0, visible = false;
  const tick = (now: number) => {
    frame(Math.min((now - last) / 1000, 0.05), now);
    last = now;
    raf = requestAnimationFrame(tick);
  };
  const update = () => {
    const run = visible && !isStill();
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(el);
  onStill(update);
}
