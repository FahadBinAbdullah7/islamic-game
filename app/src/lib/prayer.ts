import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';
import type { L10n, Lang } from './i18n';
import { addDays, dateKey, startOfDay } from './hijri';

export type WaqtId = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const WAQTS: WaqtId[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const WAQT_NAMES: Record<WaqtId, L10n> = {
  fajr: { en: 'Fajr', bn: 'ফজর', ar: 'الفجر' },
  dhuhr: { en: 'Dhuhr', bn: 'যোহর', ar: 'الظهر' },
  asr: { en: 'Asr', bn: 'আসর', ar: 'العصر' },
  maghrib: { en: 'Maghrib', bn: 'মাগরিব', ar: 'المغرب' },
  isha: { en: 'Isha', bn: 'এশা', ar: 'العشاء' },
};

export const METHODS = {
  Karachi: 'University of Islamic Sciences, Karachi',
  MuslimWorldLeague: 'Muslim World League',
  UmmAlQura: 'Umm al-Qura, Makkah',
  Egyptian: 'Egyptian General Authority',
  NorthAmerica: 'ISNA (North America)',
  MoonsightingCommittee: 'Moonsighting Committee',
  Dubai: 'Dubai',
  Qatar: 'Qatar',
  Kuwait: 'Kuwait',
  Singapore: 'Singapore',
  Turkey: 'Diyanet (Turkey)',
} as const;
export type MethodId = keyof typeof METHODS;

export type PrayerSettings = {
  lat: number;
  lng: number;
  method: MethodId;
  madhab: 'hanafi' | 'shafi';
};

export type Slot = { waqt: WaqtId; start: Date; end: Date };

function times(day: Date, s: PrayerSettings) {
  const params = CalculationMethod[s.method]();
  params.madhab = s.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return new PrayerTimes(new Coordinates(s.lat, s.lng), startOfDay(day), params);
}

/**
 * The five windows of a prayer-day. A window ends when its time ends:
 * Fajr at sunrise, Dhuhr at Asr, Asr at Maghrib, Maghrib at Isha, Isha at the next Fajr.
 */
export function slotsFor(day: Date, s: PrayerSettings): Slot[] {
  const t = times(day, s);
  const nextFajr = times(addDays(day, 1), s).fajr;
  return [
    { waqt: 'fajr', start: t.fajr, end: t.sunrise },
    { waqt: 'dhuhr', start: t.dhuhr, end: t.asr },
    { waqt: 'asr', start: t.asr, end: t.maghrib },
    { waqt: 'maghrib', start: t.maghrib, end: t.isha },
    { waqt: 'isha', start: t.isha, end: nextFajr },
  ];
}

/**
 * When the mosque calls the Azan. It cannot be calculated: each mosque sets its own, often well
 * after the waqt begins. So the user sets it: a clock time (minutes after midnight), or for
 * Maghrib, which follows the sunset, minutes after the waqt begins.
 */
export type AzanTimes = Partial<Record<WaqtId, number>>;

/** usual gap after the waqt begins where mosques wait (South Asia); elsewhere the Azan marks the waqt */
const USUAL_GAP: Record<WaqtId, number> = { fajr: 20, dhuhr: 60, asr: 15, maghrib: 0, isha: 15 };

/** the Azan of a slot; `est` is true while it is only the usual time, not one the user set */
export function azanOf(slot: Slot, s: PrayerSettings, set: AzanTimes = {}): { at: Date; est: boolean } {
  const mine = set[slot.waqt];
  if (mine !== undefined) {
    const at = slot.waqt === 'maghrib' ? new Date(slot.start.getTime() + mine * 60_000) : new Date(startOfDay(slot.start).getTime());
    if (slot.waqt !== 'maghrib') at.setHours(Math.floor(mine / 60), mine % 60, 0, 0);
    // a time left over from another season can fall outside the waqt: then it is not used
    if (at >= slot.start && at < slot.end) return { at, est: false };
  }
  if (s.method !== 'Karachi') return { at: slot.start, est: true };
  if (slot.waqt === 'dhuhr') {
    const one = new Date(startOfDay(slot.start).getTime());
    one.setHours(13, 0, 0, 0);
    if (one >= slot.start && one < slot.end) return { at: one, est: true };
  }
  return { at: new Date(slot.start.getTime() + USUAL_GAP[slot.waqt] * 60_000), est: true };
}

/** The prayer-day "now" belongs to: before today's Fajr we are still in yesterday's Isha. */
export function currentPrayerDay(now: Date, s: PrayerSettings): Date {
  const today = startOfDay(now);
  return now < times(today, s).fajr ? addDays(today, -1) : today;
}

export type SlotState = 'locked' | 'open' | 'missed';
export const slotState = (slot: Slot, now: Date): SlotState => (now < slot.start ? 'locked' : now < slot.end ? 'open' : 'missed');

export type Completion = 'on_time' | 'late';
export type History = Record<string, Partial<Record<WaqtId, Completion>>>;

/** Consecutive on-time waqts, counting back from now. An open, not-yet-done waqt doesn't break it. */
export function computeStreak(history: History, now: Date, s: PrayerSettings, maxDays = 120): number {
  let streak = 0;
  let day = currentPrayerDay(now, s);
  for (let i = 0; i < maxDays; i++) {
    const slots = slotsFor(day, s).reverse();
    const rec = history[dateKey(day)] ?? {};
    for (const slot of slots) {
      const st = slotState(slot, now);
      if (st === 'locked') continue;
      if (rec[slot.waqt] === 'on_time') streak++;
      else if (st === 'open') continue;
      else return streak;
    }
    day = addDays(day, -1);
  }
  return streak;
}

export function defaultsForLocation(lat: number, lng: number): { method: MethodId; madhab: 'hanafi' | 'shafi' } {
  const inBox = (la1: number, la2: number, ln1: number, ln2: number) => lat >= la1 && lat <= la2 && lng >= ln1 && lng <= ln2;
  if (inBox(5, 37, 60, 98)) return { method: 'Karachi', madhab: 'hanafi' }; // South Asia
  if (inBox(36, 42, 26, 45)) return { method: 'Turkey', madhab: 'hanafi' };
  if (inBox(12, 33, 34, 60)) return { method: 'UmmAlQura', madhab: 'shafi' }; // Arabian peninsula
  if (inBox(20, 32, 24, 37)) return { method: 'Egyptian', madhab: 'shafi' };
  if (inBox(15, 72, -170, -50)) return { method: 'NorthAmerica', madhab: 'shafi' };
  if (inBox(-11, 7, 95, 141)) return { method: 'Singapore', madhab: 'shafi' };
  return { method: 'MuslimWorldLeague', madhab: 'shafi' };
}

export const CITIES: { label: string; lat: number; lng: number }[] = [
  { label: 'Dhaka', lat: 23.8103, lng: 90.4125 },
  { label: 'Chattogram', lat: 22.3569, lng: 91.7832 },
  { label: 'Sylhet', lat: 24.8949, lng: 91.8687 },
  { label: 'Kolkata', lat: 22.5726, lng: 88.3639 },
  { label: 'Makkah', lat: 21.3891, lng: 39.8579 },
  { label: 'Madinah', lat: 24.5247, lng: 39.5692 },
  { label: 'Dubai', lat: 25.2048, lng: 55.2708 },
  { label: 'Cairo', lat: 30.0444, lng: 31.2357 },
  { label: 'Istanbul', lat: 41.0082, lng: 28.9784 },
  { label: 'Kuala Lumpur', lat: 3.139, lng: 101.6869 },
  { label: 'London', lat: 51.5072, lng: -0.1276 },
  { label: 'New York', lat: 40.7128, lng: -74.006 },
  { label: 'Toronto', lat: 43.6532, lng: -79.3832 },
];

/**
 * A time of day the way people say it: "7:05 PM", never "19:05". Bangla names the part of
 * the day ("সন্ধ্যা 7:05"), Arabic adds ص/م. Wrap in n() to get the language's digits.
 */
export function clock12(minutes: number, lang: Lang = 'en'): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const hm = `${h % 12 || 12}:${String(m % 60).padStart(2, '0')}`;
  if (lang === 'bn') return `${h >= 4 && h < 12 ? 'সকাল' : h >= 12 && h < 15 ? 'দুপুর' : h >= 15 && h < 18 ? 'বিকাল' : h >= 18 && h < 20 ? 'সন্ধ্যা' : 'রাত'} ${hm}`;
  if (lang === 'ar') return `${hm} ${h < 12 ? 'ص' : 'م'}`;
  return `${hm} ${h < 12 ? 'AM' : 'PM'}`;
}

export const fmtTime = (d: Date, lang: Lang = 'en') => clock12(d.getHours() * 60 + d.getMinutes(), lang);
/** minutes after midnight of a Date */
export const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes();

export const fmtDuration = (ms: number) => {
  const m = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
};
