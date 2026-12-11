import type { L10n } from '@/lib/i18n';
import type { WaqtId } from '@/lib/prayer';

/** Visual mode of the hazard surface shader. */
export type Surface = 'lava' | 'sea' | 'abyss' | 'dusk' | 'night' | 'desert' | 'river' | 'ice';

/** Weather over the path; it thins as the journey nears its end. */
export type Weather = 'none' | 'rain' | 'snow' | 'sand';

/** The path's shape: side-to-side sway, how often it bends, and a step-to-step zigzag. */
export type PathShape = { wind: number; freq: number; zig: number };

export type Theme = {
  surface: Surface;
  /** start (hardship) → end (peace) colours */
  skyFrom: string;
  skyTo: string;
  fogFrom: string;
  fogTo: string;
  hazardA: string;
  hazardB: string; // hardship surface: dark base, glow
  peace: string; // final ground colour
  stone: string;
  /** vertical rise per step (mountain climb) */
  rise: number;
  /** what appears as you progress */
  props: 'trees' | 'island' | 'lanterns' | 'stars' | 'summit';
  /** rock spires lining the path */
  walls: string;
  /** ambient particles */
  particles: 'embers' | 'fireflies' | 'none';
  weather?: Weather;
  path?: PathShape;
};

export type WaqtGame = {
  id: WaqtId;
  title: L10n;
  tagline: L10n;
  segments: { dua: string; count: number }[];
  theme: Theme;
};

export const WAQT_GAMES: Record<WaqtId, WaqtGame> = {
  fajr: {
    id: 'fajr',
    title: { en: 'The Path of Forgiveness', bn: 'ক্ষমার পথ', ar: 'طريق المغفرة' },
    tagline: { en: 'Each Astaghfirullah is a stone across the fire.', bn: 'প্রতিটি আস্তাগফিরুল্লাহ আগুনের উপর একটি পাথর।', ar: 'كل استغفار حجر فوق النار.' },
    segments: [{ dua: 'astaghfirullah', count: 100 }],
    theme: {
      surface: 'lava',
      skyFrom: '#120806',
      skyTo: '#f6c99b',
      fogFrom: '#2a0d06',
      fogTo: '#cfe8d0',
      hazardA: '#1a0a05',
      hazardB: '#ff5a12',
      peace: '#5f9b4a',
      stone: '#9a928a',
      rise: 0,
      props: 'trees',
      walls: '#6a5a52',
      particles: 'embers',
    },
  },
  dhuhr: {
    id: 'dhuhr',
    title: { en: 'The Climb of Praise', bn: 'প্রশংসার আরোহণ', ar: 'صعود التسبيح' },
    tagline: { en: 'Thirty-three ledges each, up out of the cloud.', bn: 'প্রতিটিতে তেত্রিশ ধাপ, মেঘের উপরে।', ar: 'ثلاث وثلاثون درجة لكلٍّ، فوق الغيم.' },
    segments: [
      { dua: 'subhanallah', count: 33 },
      { dua: 'alhamdulillah', count: 33 },
      { dua: 'allahuakbar', count: 34 },
    ],
    theme: {
      surface: 'abyss',
      skyFrom: '#5c6f86',
      skyTo: '#8fd0ff',
      fogFrom: '#6b7b8e',
      fogTo: '#d8f0ff',
      hazardA: '#2b2f38',
      hazardB: '#7b8090',
      peace: '#e9f4ff',
      stone: '#8a8172',
      rise: 0.35,
      props: 'summit',
      walls: '#4a4f5a',
      particles: 'none',
    },
  },
  asr: {
    id: 'asr',
    title: { en: 'Across the Storm', bn: 'ঝড় পেরিয়ে', ar: 'عبر العاصفة' },
    tagline: { en: 'La ilaha illallah — and the sea grows still.', bn: 'লা ইলাহা ইল্লাল্লাহ — আর সাগর শান্ত হয়ে আসে।', ar: 'لا إله إلا الله — فيسكن البحر.' },
    segments: [{ dua: 'tahlil', count: 100 }],
    theme: {
      surface: 'sea',
      skyFrom: '#1d2630',
      skyTo: '#ffd9a0',
      fogFrom: '#26313d',
      fogTo: '#ffe6c2',
      hazardA: '#0d1820',
      hazardB: '#3e6478',
      peace: '#2fb3b0',
      stone: '#7a5a3a',
      rise: 0,
      props: 'island',
      walls: '#2c3238',
      particles: 'none',
      weather: 'rain',
    },
  },
  maghrib: {
    id: 'maghrib',
    title: { en: 'The Lantern Road', bn: 'লণ্ঠনের পথ', ar: 'طريق الفوانيس' },
    tagline: { en: 'Light a lantern with every glorification.', bn: 'প্রতিটি তাসবিহে একটি লণ্ঠন জ্বালান।', ar: 'أضئ فانوسًا مع كل تسبيحة.' },
    segments: [{ dua: 'subhanallahi_wabihamdihi', count: 100 }],
    theme: {
      surface: 'dusk',
      skyFrom: '#2a1630',
      skyTo: '#f08a4b',
      fogFrom: '#2a1630',
      fogTo: '#f3b27a',
      hazardA: '#140c18',
      hazardB: '#3a2140',
      peace: '#c98b4e',
      stone: '#a08a6e',
      rise: 0,
      props: 'lanterns',
      walls: '#2a1c2a',
      particles: 'fireflies',
    },
  },
  isha: {
    id: 'isha',
    title: { en: 'A Sky Full of Light', bn: 'আলোয় ভরা আকাশ', ar: 'سماء مليئة بالنور' },
    tagline: { en: 'Each salawat lights a star.', bn: 'প্রতিটি দরূদে একটি তারা জ্বলে।', ar: 'كل صلاة على النبي تضيء نجمة.' },
    segments: [{ dua: 'salawat_short', count: 100 }],
    theme: {
      surface: 'night',
      skyFrom: '#081030',
      skyTo: '#1a2a5c',
      fogFrom: '#0a1434',
      fogTo: '#1b2a55',
      hazardA: '#020308',
      hazardB: '#0b1230',
      peace: '#1f3b3a',
      stone: '#6a7080',
      rise: 0,
      props: 'stars',
      walls: '#141a2c',
      particles: 'none',
    },
  },
};

export const totalCount = (g: WaqtGame) => g.segments.reduce((a, s) => a + s.count, 0);

export function segmentAt(g: WaqtGame, count: number) {
  let acc = 0;
  for (const s of g.segments) {
    if (count < acc + s.count) return { seg: s, inSeg: count - acc };
    acc += s.count;
  }
  const last = g.segments[g.segments.length - 1];
  return { seg: last, inSeg: last.count };
}
