/** One VUG: how it is written into a link, placed on the page, and saved as a picture. */
import { ART, BACKDROPS, WORDS } from '../data/vug';
import { url } from '../data/site';

export interface Item {
  art: number;
  /** centre, 0-99 percent of the photo */
  x: number;
  y: number;
  /** 0-23, in steps of 15 degrees */
  turn: number;
  /** index into SCALES */
  scale: number;
}
export interface Vug {
  backdrop: number;
  words: number;
  items: Item[];
}

export const SCALES = [0.72, 1, 1.35, 1.75];
export const MAX_ITEMS = 10;

const pad = (n: number) => String(n).padStart(2, '0');

/** "1" (version), backdrop, words, then 7 characters for each sticker. */
export const encode = (v: Vug) =>
  `1${v.backdrop.toString(36)}${pad(v.words)}`
  + v.items.map((i) => i.art.toString(36) + pad(i.x) + pad(i.y) + i.turn.toString(36) + i.scale).join('');

/** Returns null for anything that isn't a VUG this site could have made. */
export function decode(code: string): Vug | null {
  const m = /^1([0-9a-z])(\d\d)((?:[0-9a-z]\d{4}[0-9a-n]\d)*)$/.exec(code);
  if (!m) return null;
  const vug: Vug = {
    backdrop: parseInt(m[1], 36),
    words: Number(m[2]),
    items: (m[3].match(/.{7}/g) ?? []).map((s) => ({
      art: parseInt(s[0], 36),
      x: Number(s.slice(1, 3)),
      y: Number(s.slice(3, 5)),
      turn: parseInt(s[5], 36),
      scale: Number(s[6]),
    })),
  };
  const valid = BACKDROPS[vug.backdrop] && WORDS[vug.words] && vug.items.length <= MAX_ITEMS
    && vug.items.every((i) => ART[i.art] && SCALES[i.scale]);
  return valid ? vug : null;
}

const widthOf = (i: Item) => ART[i.art].width * SCALES[i.scale];

export function place(el: HTMLElement, i: Item) {
  el.style.left = `${i.x}%`;
  el.style.top = `${i.y}%`;
  el.style.width = `${widthOf(i)}%`;
  el.style.rotate = `${i.turn * 15}deg`;
}

const photoOf = (backdrop: number, own?: string | null) => {
  const { photo } = BACKDROPS[backdrop];
  return own ?? (photo ? url(photo) : null);
};

export function paintBackdrop(el: HTMLElement, backdrop: number, own?: string | null) {
  const src = photoOf(backdrop, own);
  el.style.backgroundColor = BACKDROPS[backdrop].color;
  el.style.backgroundImage = src ? `url("${src}")` : 'none';
}

const load = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
  const img = new Image();
  img.onload = () => done(img);
  img.onerror = () => fail(new Error(`Could not load ${src}`));
  img.src = src;
});

/** Draw the VUG as a 1080 x 1300 PNG, laid out like the card on the page. */
export async function toPng(v: Vug, own?: string | null): Promise<Blob> {
  const W = 1080, H = 1300, EDGE = 54, P = W - EDGE * 2;
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const c = canvas.getContext('2d')!;
  await document.fonts.load('700 72px Fredoka');

  c.fillStyle = '#fff';
  c.fillRect(0, 0, W, H);

  c.save();
  c.beginPath();
  c.roundRect(EDGE, EDGE, P, P, 28);
  c.clip();
  c.fillStyle = BACKDROPS[v.backdrop].color;
  c.fillRect(EDGE, EDGE, P, P);
  const src = photoOf(v.backdrop, own);
  if (src) {
    const img = await load(src);
    const k = Math.max(P / img.width, P / img.height);
    const w = img.width * k, h = img.height * k;
    c.drawImage(img, EDGE + (P - w) / 2, EDGE + (P - h) / 2, w, h);
  }
  c.restore();

  for (const i of v.items) {
    const img = await load(url(ART[i.art].src));
    const w = (widthOf(i) / 100) * P, h = w / ART[i.art].ratio;
    c.save();
    c.translate(EDGE + (i.x / 100) * P, EDGE + (i.y / 100) * P);
    c.rotate((i.turn * Math.PI) / 12);
    c.drawImage(img, -w / 2, -h / 2, w, h);
    c.restore();
  }

  let size = 78;
  do {
    size -= 2;
    c.font = `700 ${size}px Fredoka, sans-serif`;
  } while (c.measureText(WORDS[v.words]).width > P && size > 30);
  c.fillStyle = '#0E1B3D';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(WORDS[v.words], W / 2, EDGE + P + 96);
  c.drawImage(await load(url('img/logo.webp')), W / 2 - 45, H - 112, 90, 73);

  return new Promise((done, fail) => {
    canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('Canvas gave no image'))), 'image/png');
  });
}
