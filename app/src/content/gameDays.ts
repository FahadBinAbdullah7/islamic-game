import { toHijri } from '@/lib/hijri';
import type { L10n } from '@/lib/i18n';
import type { WaqtId } from '@/lib/prayer';
import { SCENES_2D } from '@/game/scenes2d';
import { WAQT_GAMES, type PathShape, type Theme, type WaqtGame } from './waqtGames';

/**
 * Thirty days, thirty journeys. Each prayer has six worlds that fit its dhikr, and five
 * path shapes; the day of the Hijri month picks one of each, so every day of a month is a
 * different combination. The dhikr and its count never change, only where you walk.
 */
type World = { name: L10n; theme: Partial<Theme> };

const w = (name: L10n, theme: Partial<Theme>): World => ({ name, theme });

const WORLDS: Record<WaqtId, World[]> = {
  // Fajr — forgiveness: a hard place that cools, thaws or clears into a garden
  fajr: [
    w({ en: 'The Fire Field', bn: 'আগুনের মাঠ', ar: 'حقل النار' }, {}),
    w(
      { en: 'Ember Dunes', bn: 'অঙ্গারের বালিয়াড়ি', ar: 'كثبان الجمر' },
      {
        surface: 'desert',
        skyFrom: '#2a1a2e',
        skyTo: '#ffd7a8',
        fogFrom: '#3a2430',
        fogTo: '#ffe2bf',
        hazardA: '#7a4a2e',
        hazardB: '#d9a066',
        peace: '#7fb05a',
        stone: '#c49a6c',
        walls: '#9a6a48',
        particles: 'embers',
        weather: 'sand',
      },
    ),
    w(
      { en: 'The Thawing Lake', bn: 'গলন্ত হ্রদ', ar: 'البحيرة الذائبة' },
      {
        surface: 'ice',
        skyFrom: '#1a2238',
        skyTo: '#ffd9c0',
        fogFrom: '#243049',
        fogTo: '#e8f0e0',
        hazardA: '#0e1a2a',
        hazardB: '#bcd8ec',
        peace: '#6fae5a',
        stone: '#e6f2fa',
        walls: '#5a6a80',
        particles: 'none',
        weather: 'snow',
      },
    ),
    w(
      { en: 'River of Mist', bn: 'কুয়াশার নদী', ar: 'نهر الضباب' },
      {
        surface: 'river',
        skyFrom: '#2a3040',
        skyTo: '#ffe0b8',
        fogFrom: '#5a6070',
        fogTo: '#e0efe0',
        hazardA: '#1c3038',
        hazardB: '#4d7d86',
        peace: '#5f9b4a',
        stone: '#7d8a78',
        walls: '#3d4a44',
        particles: 'none',
      },
    ),
    w(
      { en: 'Blue-Hour Fire', bn: 'ভোরের নীল আগুন', ar: 'نار الفجر الأزرق' },
      {
        skyFrom: '#160a24',
        skyTo: '#f3b8c8',
        fogFrom: '#2a0f2a',
        fogTo: '#e6d6ee',
        hazardA: '#170814',
        hazardB: '#ff4a2a',
        stone: '#8a8090',
        walls: '#4a3a52',
      },
    ),
    w(
      { en: 'The Rain-Washed Stream', bn: 'বৃষ্টিধোয়া স্রোত', ar: 'جدول غسله المطر' },
      {
        surface: 'river',
        skyFrom: '#263240',
        skyTo: '#f6d6a0',
        fogFrom: '#34404c',
        fogTo: '#e6ecd6',
        hazardA: '#18282e',
        hazardB: '#3f6a70',
        peace: '#6aa84e',
        stone: '#8a8478',
        walls: '#46524a',
        particles: 'none',
        weather: 'rain',
      },
    ),
  ],
  // Dhuhr — praise: always a climb, up out of the cloud into the noon sun
  dhuhr: [
    w({ en: 'The Cloud Mountain', bn: 'মেঘের পাহাড়', ar: 'جبل الغيم' }, {}),
    w(
      { en: 'Mesa Stairs', bn: 'মালভূমির সিঁড়ি', ar: 'درج الهضبة' },
      {
        surface: 'desert',
        skyFrom: '#c98a5a',
        skyTo: '#8fd0ff',
        fogFrom: '#d9a070',
        fogTo: '#e8f4ff',
        hazardA: '#6a3a24',
        hazardB: '#c47a4a',
        peace: '#f0e6d0',
        stone: '#c4875a',
        walls: '#9a5a3a',
        weather: 'sand',
      },
    ),
    w(
      { en: 'The Glacier', bn: 'হিমবাহ', ar: 'النهر الجليدي' },
      {
        surface: 'ice',
        skyFrom: '#7a8aa6',
        skyTo: '#9fd8ff',
        fogFrom: '#8a9ab6',
        fogTo: '#e8f6ff',
        hazardA: '#3a4a66',
        hazardB: '#cfe6f6',
        peace: '#ffffff',
        stone: '#e6f2fa',
        walls: '#8a9ab0',
        weather: 'snow',
      },
    ),
    w(
      { en: 'Waterfall Cliffs', bn: 'ঝর্ণার খাড়া পাহাড়', ar: 'منحدرات الشلال' },
      {
        surface: 'river',
        skyFrom: '#5f7f86',
        skyTo: '#a8e0ff',
        fogFrom: '#7a9a9a',
        fogTo: '#e6f8ff',
        hazardA: '#2a4a4e',
        hazardB: '#7ab0b6',
        peace: '#e9f8ff',
        stone: '#7d8a70',
        walls: '#4a5a4a',
      },
    ),
    w(
      { en: 'The Red Canyon', bn: 'লাল গিরিখাত', ar: 'الوادي الأحمر' },
      {
        skyFrom: '#8a5a4a',
        skyTo: '#9fd8ff',
        fogFrom: '#a06a52',
        fogTo: '#f0f0ff',
        hazardA: '#4a2a22',
        hazardB: '#a0644a',
        peace: '#fff6e8',
        stone: '#b07a5a',
        walls: '#7a4a3a',
      },
    ),
    w(
      { en: 'The Snow Peak', bn: 'তুষার চূড়া', ar: 'القمة الثلجية' },
      {
        surface: 'ice',
        skyFrom: '#4a5a7a',
        skyTo: '#bfe6ff',
        fogFrom: '#5a6a86',
        fogTo: '#ffffff',
        hazardA: '#2a3446',
        hazardB: '#e6eef8',
        peace: '#ffffff',
        stone: '#d8e4ee',
        walls: '#6a7a90',
        weather: 'snow',
      },
    ),
  ],
  // Asr — tawhid: a storm of some kind that falls still
  asr: [
    w({ en: 'Across the Storm', bn: 'ঝড় পেরিয়ে', ar: 'عبر العاصفة' }, {}),
    w(
      { en: 'The Sandstorm', bn: 'বালুঝড়', ar: 'العاصفة الرملية' },
      {
        surface: 'desert',
        skyFrom: '#6a4a32',
        skyTo: '#ffd9a0',
        fogFrom: '#8a6440',
        fogTo: '#ffe6c2',
        hazardA: '#7a5232',
        hazardB: '#c49a62',
        peace: '#7fbf9a',
        stone: '#a07a52',
        walls: '#6a4a30',
        weather: 'sand',
      },
    ),
    w(
      { en: 'The Rapids', bn: 'খরস্রোতা নদী', ar: 'المنحدرات النهرية' },
      {
        surface: 'river',
        skyFrom: '#25303a',
        skyTo: '#ffd9a0',
        fogFrom: '#2e3a44',
        fogTo: '#ffe6c2',
        hazardA: '#12242a',
        hazardB: '#4a7a82',
        peace: '#5fae80',
        stone: '#6a7268',
        walls: '#2e3a36',
        weather: 'rain',
      },
    ),
    w(
      { en: 'Sleet on the Floes', bn: 'বরফখণ্ডে শিলাবৃষ্টি', ar: 'صقيع على الجليد' },
      {
        surface: 'ice',
        skyFrom: '#2a3240',
        skyTo: '#ffe0c0',
        fogFrom: '#38414e',
        fogTo: '#ffeedd',
        hazardA: '#0c1622',
        hazardB: '#7aa0b8',
        peace: '#2fb3b0',
        stone: '#e6f0f8',
        walls: '#3a4450',
        weather: 'snow',
      },
    ),
    w(
      { en: 'The Golden Sea', bn: 'সোনালি সাগর', ar: 'البحر الذهبي' },
      {
        skyFrom: '#3a3036',
        skyTo: '#ffc47a',
        fogFrom: '#4a3a3a',
        fogTo: '#ffd9a8',
        hazardA: '#1a2228',
        hazardB: '#7a6a50',
        walls: '#3a3030',
        weather: 'none',
      },
    ),
    w(
      { en: 'Monsoon River', bn: 'বর্ষার নদী', ar: 'نهر الموسم' },
      {
        surface: 'river',
        skyFrom: '#1e2a2e',
        skyTo: '#ffe0a8',
        fogFrom: '#283438',
        fogTo: '#ffeccc',
        hazardA: '#16302a',
        hazardB: '#3f7a64',
        peace: '#4fae7a',
        stone: '#7a7a68',
        walls: '#2a3a30',
        weather: 'rain',
      },
    ),
  ],
  // Maghrib — glorification: lanterns lit along a road at sunset
  maghrib: [
    w({ en: 'The Lantern Road', bn: 'লণ্ঠনের পথ', ar: 'طريق الفوانيس' }, {}),
    w(
      { en: 'The Caravan Road', bn: 'কাফেলার পথ', ar: 'طريق القافلة' },
      {
        surface: 'desert',
        fogFrom: '#3a2030',
        hazardA: '#5a3424',
        hazardB: '#a06a42',
        stone: '#c49a6c',
        walls: '#4a2a24',
      },
    ),
    w(
      { en: 'Lanterns on the River', bn: 'নদীর বুকে লণ্ঠন', ar: 'فوانيس على النهر' },
      {
        surface: 'river',
        skyFrom: '#24162e',
        skyTo: '#f0904e',
        hazardA: '#141a2a',
        hazardB: '#4a3a5a',
        stone: '#8a7a6a',
      },
    ),
    w(
      { en: 'Snow Lanterns', bn: 'তুষারের লণ্ঠন', ar: 'فوانيس الثلج' },
      {
        surface: 'ice',
        skyFrom: '#22203a',
        skyTo: '#f0a07a',
        fogFrom: '#2a2840',
        fogTo: '#f6c8a8',
        hazardA: '#1a1c2c',
        hazardB: '#8a90b0',
        peace: '#e6d6c6',
        stone: '#e8eef6',
        walls: '#3a3850',
        weather: 'snow',
      },
    ),
    w(
      { en: 'Old City Lanes', bn: 'পুরোনো শহরের গলি', ar: 'أزقة المدينة القديمة' },
      {
        skyFrom: '#301a24',
        skyTo: '#f4a05a',
        fogFrom: '#3a2028',
        fogTo: '#f6c08a',
        hazardA: '#2a1a1a',
        hazardB: '#5a3a30',
        peace: '#d0a06a',
        stone: '#b89a7a',
        walls: '#4a3028',
      },
    ),
    w(
      { en: 'The Sunset Lake', bn: 'সূর্যাস্তের হ্রদ', ar: 'بحيرة الغروب' },
      {
        surface: 'river',
        skyFrom: '#3a1a3a',
        skyTo: '#ff9a5a',
        fogFrom: '#3a2038',
        fogTo: '#ffbf8a',
        hazardA: '#2a1a34',
        hazardB: '#a0507a',
        stone: '#9a8a7a',
        walls: '#3a2236',
      },
    ),
  ],
  // Isha — salawat: a dark sky filling with stars
  isha: [
    w({ en: 'A Sky Full of Light', bn: 'আলোয় ভরা আকাশ', ar: 'سماء مليئة بالنور' }, {}),
    w(
      { en: 'Desert Stars', bn: 'মরুভূমির তারা', ar: 'نجوم الصحراء' },
      {
        surface: 'desert',
        hazardA: '#2a2234',
        hazardB: '#4a3e54',
        peace: '#2a3a4a',
        stone: '#8a7a6a',
        walls: '#1a1a2a',
      },
    ),
    w(
      { en: 'The Frozen Lake', bn: 'জমাট হ্রদ', ar: 'البحيرة المتجمدة' },
      {
        surface: 'ice',
        skyFrom: '#04101c',
        skyTo: '#123a4a',
        fogFrom: '#061420',
        fogTo: '#123a48',
        hazardA: '#060e18',
        hazardB: '#2a4a6a',
        stone: '#cfe0ee',
        walls: '#141e2c',
        weather: 'snow',
      },
    ),
    w(
      { en: 'River of Stars', bn: 'তারার নদী', ar: 'نهر النجوم' },
      {
        surface: 'river',
        skyFrom: '#060a20',
        skyTo: '#18285a',
        fogFrom: '#081030',
        fogTo: '#1a2a58',
        hazardA: '#060c22',
        hazardB: '#1a2a5a',
        stone: '#6a7080',
        walls: '#121a2c',
        particles: 'fireflies',
      },
    ),
    w(
      { en: 'Moonlit Clouds', bn: 'চাঁদনি মেঘ', ar: 'غيوم مقمرة' },
      {
        skyFrom: '#0e1236',
        skyTo: '#2a3a7a',
        fogFrom: '#121a40',
        fogTo: '#2a3a70',
        hazardA: '#0a0e24',
        hazardB: '#2a3260',
        peace: '#2a3a5a',
        stone: '#8a90a6',
        walls: '#1a2038',
      },
    ),
    w(
      { en: 'The Night Sea', bn: 'রাতের সাগর', ar: 'بحر الليل' },
      {
        surface: 'sea',
        skyFrom: '#050a1a',
        skyTo: '#16264e',
        fogFrom: '#081022',
        fogTo: '#18284e',
        hazardA: '#040814',
        hazardB: '#14244a',
        stone: '#5a4a3a',
        walls: '#101828',
      },
    ),
  ],
};

/** five path shapes: gentle S, wide sweeps, a zigzag, nearly straight, long curves */
const PATHS: PathShape[] = [
  { wind: 1.3, freq: 0.42, zig: 0 },
  { wind: 2.4, freq: 0.22, zig: 0 },
  { wind: 0.5, freq: 0.4, zig: 0.85 },
  { wind: 0.35, freq: 0.3, zig: 0 },
  { wind: 2.9, freq: 0.15, zig: 0.3 },
];

export type DayGame = WaqtGame & { world: L10n; hijriDay: number; scene?: string };

/**
 * Which prayers each picture suits, by its light: dawn scenes for Fajr, daylight for Dhuhr
 * and Asr, dusk for Maghrib, the night sky for Isha. A picture is never shown at the wrong hour.
 */
const WHEN: Record<string, WaqtId[]> = {
  bloom: ['fajr', 'dhuhr'],
  ashes: ['fajr'],
  pool: ['dhuhr', 'asr'],
  jars: ['maghrib', 'isha'],
  dig: ['dhuhr', 'asr'],
  stars: ['isha'],
  seed: ['fajr', 'dhuhr', 'asr'],
  spring: ['fajr', 'dhuhr'],
  sunrise: ['fajr'],
  lanterns: ['maghrib', 'isha'],
  path: ['dhuhr', 'asr'],
  rain: ['dhuhr', 'asr'],
  galaxy: ['isha'],
  bridge: ['dhuhr', 'asr'],
  honey: ['maghrib'],
  boat: ['fajr', 'asr'],
  mountain: ['dhuhr', 'asr'],
  fullmoon: ['isha'],
  fireflies: ['maghrib', 'isha'],
  wheat: ['asr', 'maghrib'],
  butterflies: ['dhuhr', 'asr'],
  waterfall: ['dhuhr', 'asr'],
  garden3: ['dhuhr', 'asr'],
  lotus: ['fajr'],
  kite: ['dhuhr', 'asr'],
  nest: ['fajr', 'dhuhr'],
  orchard: ['dhuhr', 'asr'],
  masjid: ['maghrib'],
};
/** the part of the day by the clock, roughly as the prayers divide it (for pictures only) */
export function waqtByHour(d: Date): WaqtId {
  const m = d.getHours() * 60 + d.getMinutes();
  return m >= 4 * 60 && m < 7 * 60
    ? 'fajr'
    : m < 15 * 60 && m >= 7 * 60
      ? 'dhuhr'
      : m >= 15 * 60 && m < 17 * 60 + 30
        ? 'asr'
        : m >= 17 * 60 + 30 && m < 19 * 60
          ? 'maghrib'
          : 'isha';
}
export const sceneSuits = (id: string, w: WaqtId) => (WHEN[id] ?? ORDER).includes(w);

/**
 * Which picture each prayer plays today: a flat dhikr scene that fits the hour, and the 3D
 * walk once every day (in a different prayer each day). Shuffled by the date, so the five
 * prayers of a day never share one and every day differs.
 */
function dayScenes(date: Date): Record<WaqtId, string> {
  const dayNo = Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
  let seed = dayNo * 9301 + 49297;
  const next = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const out = {} as Record<WaqtId, string>;
  const used = new Set<string>();
  const runner = ORDER[((dayNo % 5) + 5) % 5];
  // the prayers with the fewest fitting pictures choose first, so none is left without one
  const order = [...ORDER].sort((a, b) => SCENES_2D.filter((x) => sceneSuits(x.id, a)).length - SCENES_2D.filter((x) => sceneSuits(x.id, b)).length);
  for (const w of order) {
    if (w === runner) {
      out[w] = 'runner';
      continue;
    }
    const fit = SCENES_2D.map((x) => x.id).filter((id) => sceneSuits(id, w) && !used.has(id));
    const id = fit.length ? fit[Math.floor(next() * fit.length)] : 'runner';
    used.add(id);
    out[w] = id;
  }
  return out;
}

const ORDER: WaqtId[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const surfaceOf = (waqt: WaqtId, wd: World) => wd.theme.surface ?? WAQT_GAMES[waqt].theme.surface;
const weatherOf = (waqt: WaqtId, wd: World) => wd.theme.weather ?? WAQT_GAMES[waqt].theme.weather ?? 'none';

/**
 * Today's five worlds, chosen together so no two prayers of the same day share a ground
 * (desert, ice, river…) or, when possible, the same weather: every prayer feels like a new place.
 */
function dayWorlds(k: number): Record<WaqtId, number> {
  const used = new Set<string>();
  const wet = new Set<string>();
  const out = {} as Record<WaqtId, number>;
  ORDER.forEach((waqt, wi) => {
    const list = WORLDS[waqt];
    let best = (k + wi) % list.length;
    let bestScore = -1;
    for (let j = 0; j < list.length; j++) {
      const idx = (k + wi + j) % list.length;
      const sf = surfaceOf(waqt, list[idx]);
      const wx = weatherOf(waqt, list[idx]);
      const score = (used.has(sf) ? 0 : 2) + (wx === 'none' || !wet.has(wx) ? 1 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = idx;
      }
      if (score === 3) break;
    }
    out[waqt] = best;
    used.add(surfaceOf(waqt, list[best]));
    wet.add(weatherOf(waqt, list[best]));
  });
  return out;
}

/** The journey for a prayer on a given date. */
export function gameFor(waqt: WaqtId, date: Date, hijriOffset: number): DayGame {
  const base = WAQT_GAMES[waqt];
  const day = toHijri(date, hijriOffset).day; // 1..30
  const k = (day - 1) % 30;
  const world = WORLDS[waqt][dayWorlds(k)[waqt]];
  const path = PATHS[(Math.floor(k / 6) + ORDER.indexOf(waqt) * 2) % PATHS.length];
  const pick = dayScenes(date)[waqt];
  const flat = SCENES_2D.find((x) => x.id === pick);
  return {
    ...base,
    world: flat ? flat.name : world.name,
    hijriDay: day,
    scene: flat?.id,
    theme: { ...base.theme, ...world.theme, path, ...(flat ? flat.audio : {}) },
  };
}
