/**
 * What a VUG made on the website can contain.
 *
 * Shared links store positions in these lists, so only ever ADD to the end.
 * Reordering or removing an entry changes VUGs people have already sent.
 */
export interface Art {
  id: string;
  label: string;
  src: string;
  /** width / height of the image file */
  ratio: number;
  /** default width, as a percentage of the photo */
  width: number;
}

const vuggie = (id: string, label: string, w: number, h: number): Art => ({
  id, label: `${label} Vuggie`, src: `vuggies/${id}.webp`, ratio: w / h, width: 46,
});
const sticker = (id: string, label: string, w: number, h: number, width = 30): Art => ({
  id, label: `“${label}” sticker`, src: `stickers/${id}.webp`, ratio: w / h, width,
});

export const ART: Art[] = [
  vuggie('kiss', 'Blowing a kiss', 383, 420),
  vuggie('yell', 'Hyped', 358, 420),
  vuggie('proud', 'Proud', 315, 420),
  vuggie('sparkle', 'Starry-eyed', 336, 420),
  vuggie('rose', 'Rose-in-teeth', 420, 417),
  vuggie('chill', 'Headphones', 420, 417),
  vuggie('silly', 'Propeller hat', 332, 420),
  vuggie('smitten', 'Heart-eyed', 419, 420),
  vuggie('angel', 'Angel', 420, 413),
  vuggie('nerd', 'Big glasses', 340, 420),
  vuggie('snorkel', 'Snorkelling', 365, 420),
  sticker('feeling-good', 'feeling good', 278, 300, 32),
  sticker('no-cap', 'no cap', 300, 201, 34),
  sticker('tea', 'tea', 300, 300, 26),
  sticker('rizz', 'rizz', 300, 280, 26),
  sticker('bussin', 'bussin', 300, 158, 34),
  sticker('chill', 'chill', 300, 300, 30),
  sticker('oh-okay', 'oh okay', 262, 300, 28),
  sticker('stan', 'stan', 300, 265, 28),
  sticker('killin-it', 'killin it!', 300, 156, 38),
  sticker('over-it', 'over it', 300, 245, 32),
  sticker('whatever', 'whatever', 300, 224, 36),
  sticker('vibes', 'vibes', 263, 300, 26),
  sticker('say-less', 'say less', 300, 129, 38),
  sticker('based', 'based!', 300, 163, 34),
  sticker('chat', 'chat', 257, 300, 24),
];

export interface Backdrop {
  id: string;
  label: string;
  color: string;
  photo?: string;
}

export const BACKDROPS: Backdrop[] = [
  { id: 'pink', label: 'Pink', color: '#FF8FC4' },
  { id: 'sun', label: 'Yellow', color: '#FFC83D' },
  { id: 'mint', label: 'Mint', color: '#7FE8B5' },
  { id: 'lilac', label: 'Lilac', color: '#B9A6FF' },
  { id: 'sky', label: 'Sky blue', color: '#A6E3F8' },
  { id: 'orange', label: 'Orange', color: '#FF9A4D' },
  { id: 'friends', label: 'Friends photo', color: '#A6E3F8', photo: 'img/card-friends.webp' },
  { id: 'calgary', label: 'Calgary at sunset', color: '#0E1B3D', photo: 'img/card-calgary.webp' },
];

/**
 * Words are picked, never typed. A link on the VUG domain can then only ever say
 * something on this list, so there is nothing to moderate and nothing to store.
 */
export const WORDS = [
  'thinking about you rn',
  'miss your face',
  'hug incoming',
  "LET'S GOOO you got this",
  'main character energy today',
  'go get it',
  'so proud of you fr',
  'look how far you came',
  'you did that!!',
  'you made my whole day',
  'today was better with you in it',
  'big smile, your fault',
  "not to be dramatic but you're the best",
  'this rose is for you',
  '10/10 human',
  'no pressure, just checking in',
  'take it slow today',
  "i'm around if you need me",
  'sending you a lil chaos',
  'be weird with me later',
  'this made me think of you',
];

export interface Mood {
  label: string;
  art: number;
  backdrop: number;
  words: [number, number, number];
}

export const MOODS: Mood[] = [
  { label: 'Love', art: 0, backdrop: 0, words: [0, 1, 2] },
  { label: 'Hyped', art: 1, backdrop: 5, words: [3, 4, 5] },
  { label: 'Proud', art: 2, backdrop: 2, words: [6, 7, 8] },
  { label: 'Happy', art: 3, backdrop: 1, words: [9, 10, 11] },
  { label: 'Smooth', art: 4, backdrop: 3, words: [12, 13, 14] },
  { label: 'Chill', art: 5, backdrop: 4, words: [15, 16, 17] },
  { label: 'Silly', art: 6, backdrop: 1, words: [18, 19, 20] },
];
