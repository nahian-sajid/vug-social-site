/** Canada as a field of dots, with hearts arcing between cities and waking the dots where they land. */
import map from '../data/canada.json';
import { isStill, loopWhileVisible, onStill } from './motion';

interface Flight { from: number; to: number; t: number; speed: number; lift: number }
interface Ripple { x: number; y: number; t: number }

const DOT = '#DDA000', INK = '#0E1B3D', RED = '#F0503C', WHITE = '#FFFFFF';
// The map data is 1000 wide; the margin leaves room for labels at the edges
const PAD_X = 40, PAD_Y = 18, VIEW_W = map.width + PAD_X * 2, VIEW_H = 900;
/** Label side for each city, picked so names don't cover each other */
const LEFT = new Set(['Toronto', "St. John's"]);
const HEART = new Path2D('M0 12C-13 3-17-4-17-10c0-7 5-11 10-11 3 0 6 2 7 5 1-3 4-5 7-5 5 0 10 4 10 11 0 6-4 13-17 22z');

export function startMap(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!;
  const { cities, dots } = map;
  let k = 1;
  let flights: Flight[] = [];
  let ripples: Ripple[] = [];
  let pointer: { x: number; y: number } | null = null;
  let next = 0;

  const point = (f: Flight, t: number) => {
    const a = cities[f.from], b = cities[f.to], u = 1 - t;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - f.lift;
    return { x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y };
  };

  function launch(t = 0) {
    const from = Math.floor(Math.random() * cities.length);
    const to = (from + 1 + Math.floor(Math.random() * (cities.length - 1))) % cities.length;
    const far = Math.hypot(cities[from].x - cities[to].x, cities[from].y - cities[to].y);
    flights.push({ from, to, t, speed: 1 / (1.3 + far / 420), lift: 50 + far * 0.32 });
  }

  function draw() {
    c.setTransform(k, 0, 0, k, PAD_X * k, PAD_Y * k);
    c.clearRect(-PAD_X, -PAD_Y, VIEW_W, VIEW_H);

    for (const [x0, y0] of dots) {
      let x = x0, y = y0, glow = 0;
      for (const r of ripples) {
        const d = Math.abs(Math.hypot(x0 - r.x, y0 - r.y) - r.t * 150);
        if (d < 24) glow = Math.max(glow, (1 - d / 24) * (1 - r.t));
      }
      if (pointer) {
        const dx = x0 - pointer.x, dy = y0 - pointer.y, d = Math.hypot(dx, dy);
        if (d < 95 && d > 0) {
          const push = (1 - d / 95) ** 2 * 26;
          x += (dx / d) * push; y += (dy / d) * push;
          glow = Math.max(glow, 1 - d / 95);
        }
      }
      c.fillStyle = glow > 0.12 ? WHITE : DOT;
      c.beginPath();
      c.arc(x, y, 4.6 + glow * 3.6, 0, 7);
      c.fill();
    }

    c.lineWidth = 3;
    c.lineCap = 'round';
    for (const f of flights) {
      c.strokeStyle = INK;
      c.setLineDash([1, 9]);
      c.beginPath();
      for (let i = 0; i <= 24; i++) {
        const p = point(f, Math.max(0, f.t - 0.42) + (Math.min(0.42, f.t) * i) / 24);
        i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y);
      }
      c.stroke();
    }
    c.setLineDash([]);

    const small = canvas.clientWidth < 620;
    c.font = `600 ${small ? 30 : 19}px Fredoka, sans-serif`;
    c.textBaseline = 'middle';
    for (const city of cities) {
      // On a phone the dots sit too close together to mark every city
      if (small && !['Vancouver', 'Calgary', 'Toronto', 'Iqaluit'].includes(city.name)) continue;
      c.fillStyle = INK;
      c.beginPath();
      c.arc(city.x, city.y, small ? 9 : 7, 0, 7);
      c.fill();
      const left = LEFT.has(city.name);
      const below = city.name === 'Vancouver';
      c.textAlign = left ? 'right' : 'left';
      const x = city.x + (below ? (small ? -8 : -30) : left ? -15 : 15), y = city.y + (below ? (small ? 40 : 26) : 0);
      c.strokeStyle = '#FFC83D';
      c.lineWidth = 6;
      c.lineJoin = 'round';
      c.strokeText(city.name, x, y);
      c.fillText(city.name, x, y);
    }

    for (const f of flights) {
      const p = point(f, f.t);
      c.save();
      c.translate(p.x, p.y);
      const s = (small ? 1.5 : 1) * Math.min(1, Math.sin(Math.PI * Math.min(0.96, Math.max(0.04, f.t))) * 2.5);
      c.scale(s, s);
      c.rotate(Math.sin(f.t * 12) * 0.2);
      c.lineWidth = 6;
      c.strokeStyle = WHITE;
      c.stroke(HEART);
      c.fillStyle = RED;
      c.fill(HEART);
      c.restore();
    }
  }

  function still() {
    // A fixed picture for people who prefer no movement
    flights = [[0, 6, 0.55], [4, 7, 0.4], [9, 11, 0.5], [10, 3, 0.6], [1, 2, 0.5]]
      .map(([from, to, t]) => ({ from, to, t, speed: 0, lift: 90 }));
    ripples = [];
    draw();
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round((canvas.clientWidth * VIEW_H * ratio) / VIEW_W);
    k = canvas.width / VIEW_W;
    isStill() ? still() : draw();
  }

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    pointer = { x: ((e.clientX - box.left) / box.width) * VIEW_W - PAD_X, y: ((e.clientY - box.top) / box.height) * VIEW_H - PAD_Y };
  });
  canvas.addEventListener('pointerleave', () => { pointer = null; });

  for (let i = 0; i < 4; i++) launch(Math.random() * 0.7);
  new ResizeObserver(resize).observe(canvas);
  document.fonts.load('600 19px Fredoka').then(resize);
  onStill((off) => { if (off) still(); });

  loopWhileVisible(canvas, (dt, now) => {
    if (now > next && flights.length < 7) { launch(); next = now + 420 + Math.random() * 500; }
    for (const f of flights) {
      f.t += (f.speed || 0.5) * dt;
      if (f.t >= 1) ripples.push({ x: cities[f.to].x, y: cities[f.to].y, t: 0 });
    }
    flights = flights.filter((f) => f.t < 1);
    ripples.forEach((r) => { r.t += dt * 0.95; });
    ripples = ripples.filter((r) => r.t < 1);
    draw();
  });
}
