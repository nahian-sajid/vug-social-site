import { ART, BACKDROPS, MOODS, WORDS } from '../data/vug';
import { url } from '../data/site';
import { MAX_ITEMS, SCALES, encode, paintBackdrop, place, toPng, type Item, type Vug } from './card';
import { burst } from './confetti';

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const $$ = <T extends HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];
const clamp = (n: number) => Math.round(Math.min(98, Math.max(2, n)));
const press = (buttons: HTMLElement[], on: (b: HTMLElement) => boolean) =>
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(on(b))));

/** Phones get the share sheet. On a computer, copying and saving are what people expect. */
const shareSheet = matchMedia('(pointer: coarse)').matches && 'share' in navigator;

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] };
/** Where new stickers land, so they don't all stack in one place. */
const SPOTS = [[22, 20], [78, 80], [80, 20], [20, 80], [50, 14], [86, 50], [14, 50]];
const TILTS = [23, 1, 0, 22, 2];

export function startStudio() {
  const card = $('#card'), photo = $('#photo'), words = $('#words'), note = $('#note');
  const tools = $$<HTMLButtonElement>('[data-tool]');
  const moods = $$('[data-mood]'), backs = $$('[data-back]');
  const vug: Vug = { backdrop: 0, words: 0, items: [] };
  const nodes = new Map<Item, HTMLButtonElement>();
  let mood = 0;
  let hero: Item | null = null; // the Vuggie that belongs to the chosen feeling
  let own: string | null = null;
  let selected: Item | null = null;
  let added = 0;

  const say = (text: string) => { note.textContent = text; };

  function select(item: Item | null) {
    selected = item;
    nodes.forEach((el, i) => el.setAttribute('aria-pressed', String(i === item)));
    tools.forEach((t) => { t.disabled = !item; });
  }

  function remove(item: Item) {
    vug.items.splice(vug.items.indexOf(item), 1);
    nodes.get(item)?.remove();
    nodes.delete(item);
    if (item === hero) hero = null;
    select(null);
  }

  function add(item: Item, behind = false) {
    const art = ART[item.art];
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'item new';
    el.setAttribute('aria-label', art.label);
    el.innerHTML = `<img src="${url(art.src)}" alt="" width="300" height="${Math.round(300 / art.ratio)}" draggable="false">`;
    place(el, item);
    if (behind) { photo.prepend(el); vug.items.unshift(item); } else { photo.append(el); vug.items.push(item); }
    nodes.set(item, el);

    let grab: { x: number; y: number } | null = null;
    el.addEventListener('pointerdown', (e) => {
      const box = photo.getBoundingClientRect();
      grab = { x: e.clientX - (item.x / 100) * box.width, y: e.clientY - (item.y / 100) * box.height };
      el.setPointerCapture(e.pointerId);
      select(item);
    });
    el.addEventListener('pointermove', (e) => {
      if (!grab) return;
      const box = photo.getBoundingClientRect();
      item.x = clamp(((e.clientX - grab.x) / box.width) * 100);
      item.y = clamp(((e.clientY - grab.y) / box.height) * 100);
      place(el, item);
    });
    const drop = () => { grab = null; };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    el.addEventListener('focus', () => select(item));
    el.addEventListener('keydown', (e) => {
      const move = ARROWS[e.key];
      if (move) {
        e.preventDefault();
        item.x = clamp(item.x + move[0]);
        item.y = clamp(item.y + move[1]);
        place(el, item);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        remove(item);
        photo.querySelector<HTMLElement>('.item:last-child')?.focus();
      }
    });
  }

  function setBackdrop(index: number) {
    vug.backdrop = index;
    if (own) URL.revokeObjectURL(own);
    own = null;
    paintBackdrop(photo, index);
    press(backs, (b) => Number(b.dataset.back) === index);
  }

  function setWords(index: number) {
    vug.words = index;
    words.textContent = WORDS[index];
  }

  function setMood(index: number) {
    mood = index;
    const m = MOODS[index];
    // Swap the main Vuggie where it stands; anything else already stuck on stays
    const spot = hero ? { ...hero } : { x: 50, y: 55, turn: 0, scale: 2 };
    if (hero) remove(hero);
    hero = { ...spot, art: m.art };
    add(hero, true);
    if (!own && !BACKDROPS[vug.backdrop].photo) setBackdrop(m.backdrop);
    setWords(m.words[0]);
    press(moods, (b) => b.dataset.mood === String(index));
  }

  moods.forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.mood !== 'any') return setMood(Number(b.dataset.mood));
    setMood((mood + 1 + Math.floor(Math.random() * (MOODS.length - 1))) % MOODS.length);
    setWords(MOODS[mood].words[Math.floor(Math.random() * 3)]);
  }));

  $$('[data-art]').forEach((b) => b.addEventListener('click', () => {
    if (vug.items.length >= MAX_ITEMS) return say(`That's ${MAX_ITEMS} stickers, the most one VUG can hold. Remove one to add another.`);
    const [x, y] = SPOTS[added % SPOTS.length];
    const item = { art: Number(b.dataset.art), x, y, turn: TILTS[added % TILTS.length], scale: 1 };
    added++;
    add(item);
    select(item);
  }));

  backs.forEach((b) => b.addEventListener('click', () => setBackdrop(Number(b.dataset.back))));

  $('#reword').addEventListener('click', () => {
    const list = MOODS[mood].words;
    setWords(list[(list.indexOf(vug.words) + 1) % list.length]);
  });

  $<HTMLInputElement>('#own').addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const src = URL.createObjectURL(file);
    const test = new Image();
    test.onload = () => {
      if (own) URL.revokeObjectURL(own);
      own = src;
      paintBackdrop(photo, vug.backdrop, own);
      press(backs, () => false);
      say('Your photo stays on this device, so this VUG goes out as a picture instead of a link.');
    };
    test.onerror = () => {
      URL.revokeObjectURL(src);
      say("That file didn't open as a photo. Try a JPG or PNG.");
    };
    test.src = src;
  });

  tools.forEach((t) => t.addEventListener('click', () => {
    if (!selected) return;
    if (t.dataset.tool === 'remove') return remove(selected);
    if (t.dataset.tool === 'left') selected.turn = (selected.turn + 23) % 24;
    if (t.dataset.tool === 'right') selected.turn = (selected.turn + 1) % 24;
    if (t.dataset.tool === 'size') selected.scale = (selected.scale + 1) % SCALES.length;
    place(nodes.get(selected)!, selected);
  }));
  document.addEventListener('pointerdown', (e) => {
    if (selected && !(e.target as Element).closest('.board')) select(null);
  });

  const cheer = () => {
    const box = card.getBoundingClientRect();
    burst(box.left + box.width / 2, box.top + box.height / 2, 22);
  };

  async function savePicture(share: boolean) {
    try {
      const blob = await toPng(vug, own);
      const file = new File([blob], 'my-vug.png', { type: 'image/png' });
      if (share && shareSheet && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        say('Picture saved. Drop it in the group chat.');
      }
      cheer();
    } catch (err) {
      if ((err as Error).name !== 'AbortError') say("The picture didn't save. Try again, or send a link instead.");
    }
  }

  async function sendLink() {
    const link = new URL(url('vug.html'), location.href);
    link.hash = encode(vug);
    try {
      if (shareSheet) await navigator.share({ title: 'You got a VUG', text: 'I sent you a VUG', url: link.href });
      else await navigator.clipboard.writeText(link.href);
      cheer();
      say(shareSheet ? 'Sent! ' : 'Link copied. Paste it to your person. ');
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      say("The link didn't copy. Open it here and share it from there: ");
    }
    note.append(Object.assign(document.createElement('a'), { href: link.href, textContent: "See what they'll get", target: '_blank' }));
  }

  $('#save').addEventListener('click', () => savePicture(false));
  $('#send').addEventListener('click', () => (own ? savePicture(true) : sendLink()));

  setMood(0);
  add({ art: ART.findIndex((a) => a.id === 'no-cap'), x: 77, y: 15, turn: 1, scale: 1 });
  added = 1;
  select(null);
}
