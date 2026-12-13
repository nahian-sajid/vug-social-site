/**
 * The hero's sticker pile: round bodies, gravity, and the phone as something to land on.
 * One small file, so a physics library isn't worth its download.
 */
import { burst } from './confetti';
import { isStill, loopWhileVisible } from './motion';

interface Body {
  el: HTMLElement;
  w: number; h: number; r: number; m: number;
  x: number; y: number; vx: number; vy: number;
  a: number; va: number;
  delay: number;
}

const GRAVITY = 2600;
const STEP = 1 / 120;
const BOUNCE = 0.28;
const GRIP = 0.12; // how much sliding turns into spinning
const TOP_SPEED = 2600;

export function startPile(layer: HTMLElement, perch: HTMLElement) {
  const images = [...layer.querySelectorAll<HTMLImageElement>('img')];
  let W = 0, H = 0;
  let phone = { l: 0, r: 0, t: 0, corner: 0 };
  let bodies: Body[] = [];
  let held: { body: Body; dx: number; dy: number; x: number; y: number } | null = null;
  let dragged = false;

  function measure() {
    W = layer.clientWidth;
    H = layer.clientHeight;
    // offset*, not getBoundingClientRect: the phone is still sliding in on first load
    const w = perch.offsetWidth, stage = perch.offsetParent as HTMLElement;
    phone = { l: (W - w) / 2, r: (W + w) / 2, t: stage.offsetTop + perch.offsetTop, corner: w * 0.135 };
  }

  function size(b: Body) {
    const unit = Math.min(150, Math.max(84, W * 0.088));
    const ratio = Number(b.el.dataset.ratio);
    const long = unit * (b.el.dataset.kind === 'vuggies' ? 1.16 : 0.98);
    b.w = ratio >= 1 ? long : long * ratio;
    b.h = ratio >= 1 ? long / ratio : long;
    b.r = ((b.w + b.h) / 4) * 0.94;
    b.m = b.r * b.r;
    b.el.style.width = `${b.w}px`;
    b.el.style.height = `${b.h}px`;
  }

  function spawn() {
    const list = W < 700 ? images.slice(0, 12) : images;
    bodies = list.map((el, i) => {
      // Alternate sides so the pile builds up around the phone, not only on top of it
      const side = i % 2 ? 1 : -1;
      const b: Body = {
        el, w: 0, h: 0, r: 0, m: 0,
        x: W / 2 + side * (0.16 + Math.random() * 0.3) * W, y: -160 - Math.random() * 120,
        vx: -side * Math.random() * 60, vy: 0,
        a: Math.random() * 1.2 - 0.6, va: Math.random() * 3 - 1.5,
        delay: 0.35 + i * 0.11,
      };
      size(b);
      return b;
    });
  }

  /** Push a body out of something solid, with a little bounce and spin. */
  function hit(b: Body, nx: number, ny: number, depth: number) {
    b.x += nx * depth;
    b.y += ny * depth;
    const vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    const bounce = vn < -140 ? BOUNCE : 0;
    b.vx -= (1 + bounce) * vn * nx;
    b.vy -= (1 + bounce) * vn * ny;
    const tx = -ny, ty = nx;
    const slip = b.vx * tx + b.vy * ty - b.va * b.r;
    b.vx -= slip * GRIP * tx;
    b.vy -= slip * GRIP * ty;
    b.va += (slip * GRIP) / b.r;
  }

  function collide(p: Body, q: Body) {
    const dx = q.x - p.x, dy = q.y - p.y, reach = p.r + q.r;
    const d2 = dx * dx + dy * dy;
    if (d2 >= reach * reach || d2 === 0) return;
    const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
    const share = q.m / (p.m + q.m), push = (reach - d) * 0.7;
    p.x -= nx * push * share; p.y -= ny * push * share;
    q.x += nx * push * (1 - share); q.y += ny * push * (1 - share);
    const vn = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
    if (vn >= 0) return;
    const impulse = -(1 + (vn < -140 ? BOUNCE : 0)) * vn;
    p.vx -= nx * impulse * share; p.vy -= ny * impulse * share;
    q.vx += nx * impulse * (1 - share); q.vy += ny * impulse * (1 - share);
  }

  function step(dt: number) {
    for (const b of bodies) {
      if (b.delay > 0) b.delay -= dt;
      if (b.delay > 0) continue;
      if (held?.body === b) {
        b.vx = (held.x - held.dx - b.x) / 0.05;
        b.vy = (held.y - held.dy - b.y) / 0.05;
      } else {
        b.vy += GRAVITY * dt;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      b.va *= 0.994;
      b.vx *= 0.9992;
    }
    const live = bodies.filter((b) => b.delay <= 0);
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) collide(live[i], live[j]);
      for (const b of live) {
        if (b.y + b.r > H) hit(b, 0, -1, b.y + b.r - H);
        if (b.x - b.r < 0) hit(b, 1, 0, b.r - b.x);
        if (b.x + b.r > W) hit(b, -1, 0, b.x + b.r - W);
        // The phone is a rounded box: push out from the nearest point of its inner rectangle
        const cx = Math.min(phone.r - phone.corner, Math.max(phone.l + phone.corner, b.x));
        const cy = Math.max(phone.t + phone.corner, b.y);
        const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy), reach = b.r + phone.corner;
        if (d >= reach) continue;
        if (d > 0.01) hit(b, dx / d, dy / d, reach - d);
        else hit(b, b.x < W / 2 ? -1 : 1, 0, reach); // dropped right inside it
      }
    }
    // Let a resting pile rest
    for (const b of live) {
      if (held?.body !== b && Math.hypot(b.vx, b.vy) < 26) { b.vx *= 0.9; b.va *= 0.86; }
    }
  }

  function paint() {
    for (const b of bodies) {
      if (b.delay > 0) continue;
      b.el.classList.add('live');
      b.el.style.transform = `translate(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px) rotate(${b.a.toFixed(3)}rad)`;
    }
  }

  /** With movement off: drop everything at once and show only the result. */
  function settle() {
    bodies.forEach((b, i) => { b.delay = 0; b.y = -160 - i * 130; });
    for (let i = 0; i < 900; i++) step(STEP);
    paint();
  }

  const at = (e: PointerEvent) => {
    const box = layer.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  images.forEach((el) => {
    const mine = () => bodies.find((b) => b.el === el);
    el.addEventListener('pointerdown', (e) => {
      dragged = false;
      const body = mine();
      // Dragging would fight with scrolling on a touch screen, so there a tap tosses instead
      if (!body || isStill() || e.pointerType === 'touch') return;
      e.preventDefault();
      const p = at(e);
      held = { body, dx: p.x - body.x, dy: p.y - body.y, ...p };
      el.classList.add('held');
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (held?.body.el !== el) return;
      const p = at(e);
      if (Math.hypot(p.x - held.x, p.y - held.y) > 3) dragged = true;
      Object.assign(held, p);
    });
    const drop = () => {
      if (held?.body.el !== el) return;
      const b = held.body, speed = Math.hypot(b.vx, b.vy);
      if (speed > TOP_SPEED) { b.vx *= TOP_SPEED / speed; b.vy *= TOP_SPEED / speed; }
      held = null;
      el.classList.remove('held');
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    el.addEventListener('click', (e) => {
      const body = mine();
      if (!body || dragged || isStill()) return;
      body.vy = -1250;
      body.vx = Math.random() * 500 - 250;
      body.va = Math.random() * 14 - 7;
      burst(e.clientX, e.clientY, 8);
    });
  });

  measure();
  spawn();
  if (isStill()) settle();

  let spare = 0;
  loopWhileVisible(layer, (dt) => {
    spare += dt;
    while (spare >= STEP) { step(STEP); spare -= STEP; }
    paint();
  });

  new ResizeObserver(() => {
    const before = W;
    measure();
    if (W === before) return;
    bodies.forEach((b) => { b.x *= W / before; size(b); });
    if (isStill()) settle();
  }).observe(layer);
}
