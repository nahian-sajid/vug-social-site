import { isStill } from './motion';

const HEART = 'M50 84C20 64 4 46 4 27 4 13 15 4 28 4c9 0 17 5 22 13C55 9 63 4 72 4c13 0 24 9 24 23 0 19-16 37-46 57z';
const SPARK = 'M50 4c4 25 21 42 46 46-25 4-42 21-46 46-4-25-21-42-46-46 25-4 42-21 46-46z';
const COLORS = ['#F0503C', '#FF8FC4', '#FFC83D', '#7FE8B5', '#B9A6FF', '#FF7A1A'];

/** Throw hearts and sparks out from a point, in viewport coordinates. */
export function burst(x: number, y: number, count = 14) {
  if (isStill()) return;
  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:60;pointer-events:none`;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const reach = 70 + Math.random() * 110;
    const size = 16 + Math.random() * 18;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.style.cssText = `position:absolute;width:${size}px;max-width:none;left:${-size / 2}px;top:${-size / 2}px`;
    svg.innerHTML = `<path d="${i % 2 ? HEART : SPARK}" fill="${COLORS[i % COLORS.length]}"/>`;
    box.append(svg);
    const dx = Math.cos(angle) * reach, dy = Math.sin(angle) * reach;
    svg.animate(
      [
        { transform: 'scale(.3)', opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) scale(1.1) rotate(${Math.random() * 180 - 90}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx * 1.1}px,${dy + 60}px) scale(.6) rotate(${Math.random() * 240 - 120}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'forwards' },
    );
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 1300);
}
