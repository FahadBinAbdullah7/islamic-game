import type { L10n } from '@/lib/i18n';

/**
 * The player's usual day, minute by minute (minutes after midnight). The story walks
 * through it on the routine's days, and asks about each prayer at its real time.
 */
export type RoutinePlace = 'work' | 'school' | 'home';
export type Routine = {
  place: RoutinePlace;
  /** days of the week it applies to (0 = Sunday) */
  days: number[];
  wake: number;
  /** washed and dressed, back from the shower */
  ready: number;
  /** out of the door (not used for a day at home) */
  leave: number;
  /** reach work or school; at home, when the day's work starts */
  start: number;
  lunch: number;
  /** leave work or school; at home, when the day's work is done */
  end: number;
  /** back home (same as end for a day at home) */
  home: number;
  sleep: number;
};

export type RoutineTime = 'wake' | 'ready' | 'leave' | 'start' | 'lunch' | 'end' | 'home' | 'sleep';
export const ROUTINE_TIMES: RoutineTime[] = ['wake', 'ready', 'leave', 'start', 'lunch', 'end', 'home', 'sleep'];

const h = (x: number) => Math.round(x * 60);

export const ROUTINE_PRESETS: Record<RoutinePlace, Omit<Routine, 'days'>> = {
  work: { place: 'work', wake: h(8), ready: h(8.5), leave: h(9.25), start: h(10), lunch: h(13.5), end: h(18), home: h(19), sleep: h(23) },
  school: { place: 'school', wake: h(6.5), ready: h(7), leave: h(7.5), start: h(8), lunch: h(12), end: h(14), home: h(14.5), sleep: h(22) },
  home: { place: 'home', wake: h(6.5), ready: h(7), leave: h(7), start: h(9), lunch: h(13), end: h(17), home: h(17), sleep: h(22.5) },
};

export const PLACE_NAMES: Record<RoutinePlace, L10n> = {
  work: { en: 'Office / work', bn: 'অফিস / কাজ', ar: 'المكتب / العمل' },
  school: { en: 'School / university', bn: 'স্কুল / বিশ্ববিদ্যালয়', ar: 'المدرسة / الجامعة' },
  home: { en: 'At home', bn: 'বাসায়', ar: 'في البيت' },
};

/** what each time is called on the routine page, per kind of day */
export const TIME_NAMES: Record<RoutineTime, (place: RoutinePlace) => L10n> = {
  wake: () => ({ en: 'Wake up', bn: 'ঘুম থেকে ওঠা', ar: 'الاستيقاظ' }),
  ready: () => ({ en: 'Shower done, dressed', bn: 'গোসল সেরে তৈরি', ar: 'الاستحمام واللباس' }),
  leave: (p) =>
    p === 'school'
      ? { en: 'Leave for school', bn: 'স্কুলের জন্য বের হওয়া', ar: 'الخروج إلى المدرسة' }
      : { en: 'Leave for the office', bn: 'অফিসের জন্য বের হওয়া', ar: 'الخروج إلى العمل' },
  start: (p) =>
    p === 'home'
      ? { en: 'Start the day’s work', bn: 'দিনের কাজ শুরু', ar: 'بدء عمل اليوم' }
      : p === 'school'
        ? { en: 'Reach school', bn: 'স্কুলে পৌঁছানো', ar: 'الوصول إلى المدرسة' }
        : { en: 'Reach the office', bn: 'অফিসে পৌঁছানো', ar: 'الوصول إلى العمل' },
  lunch: () => ({ en: 'Lunch break', bn: 'দুপুরের খাবারের বিরতি', ar: 'استراحة الغداء' }),
  end: (p) =>
    p === 'home'
      ? { en: 'The day’s work is done', bn: 'দিনের কাজ শেষ', ar: 'انتهاء عمل اليوم' }
      : p === 'school'
        ? { en: 'Classes end', bn: 'ক্লাস শেষ', ar: 'انتهاء الدروس' }
        : { en: 'Leave the office', bn: 'অফিস থেকে বের হওয়া', ar: 'الخروج من العمل' },
  home: () => ({ en: 'Back home', bn: 'বাসায় ফেরা', ar: 'العودة إلى البيت' }),
  sleep: () => ({ en: 'Sleep', bn: 'ঘুম', ar: 'النوم' }),
};

export const TIME_ICONS: Record<RoutineTime, string> = { wake: '🌅', ready: '🚿', leave: '🚪', start: '🏢', lunch: '🍽️', end: '🔚', home: '🏠', sleep: '🌙' };

/** the times this kind of day uses (a day at home has no commute) */
export const timesFor = (place: RoutinePlace): RoutineTime[] => (place === 'home' ? ['wake', 'ready', 'start', 'lunch', 'end', 'sleep'] : ROUTINE_TIMES);

/** the plan for one day; a week has one per day (null = no plan that day) */
export type DayPlan = Omit<Routine, 'days'>;
export type Week = (DayPlan | null)[];

const fill = (r: Partial<DayPlan> & { place: RoutinePlace }): DayPlan => {
  const base = ROUTINE_PRESETS[r.place] ?? ROUTINE_PRESETS.work;
  const start = r.start ?? base.start;
  const end = r.end ?? base.end;
  const out: DayPlan = {
    ...base,
    place: r.place,
    wake: r.wake ?? Math.min(base.wake, start - 90),
    ready: r.ready ?? Math.min(base.ready, start - 60),
    leave: r.leave ?? start - 45,
    start,
    lunch: r.lunch ?? Math.min(Math.max(base.lunch, start + 60), end - 30),
    end,
    home: r.home ?? end + 60,
    sleep: r.sleep ?? base.sleep,
  };
  if (out.place === 'home') {
    out.leave = out.ready;
    out.home = out.end;
  }
  return out;
};

/**
 * The week from whatever is saved. Older versions kept one routine for a set of days
 * ({ place, days, times… }); each of those days now gets its own copy to change.
 */
export function weekFrom(saved: unknown): Week | null {
  if (!saved) return null;
  if (Array.isArray(saved)) {
    const w = Array.from({ length: 7 }, (_, i) => (saved[i] && (saved[i] as DayPlan).place ? fill(saved[i] as DayPlan) : null));
    return w.some(Boolean) ? w : null;
  }
  const r = saved as Partial<Routine> & { place?: RoutinePlace };
  if (!r.place) return null;
  const plan = fill(r as DayPlan);
  const days = r.days ?? [0, 1, 2, 3, 4];
  return Array.from({ length: 7 }, (_, i) => (days.includes(i) ? { ...plan } : null));
}

/** a new plan of this kind, keeping the times of another day of the same kind if there is one */
export function planOf(week: Week | null, place: RoutinePlace): DayPlan {
  const same = week?.find((d) => d?.place === place);
  return same ? { ...same } : { ...ROUTINE_PRESETS[place] };
}

/** change one time and push the later ones along so the day stays in order */
export function setTime(r: DayPlan, key: RoutineTime, value: number): DayPlan {
  const out = { ...r, [key]: Math.max(0, Math.min(24 * 60 - 5, value)) };
  const keys = timesFor(r.place);
  const i = keys.indexOf(key);
  for (let k = i + 1; k < keys.length; k++) if (out[keys[k]] < out[keys[k - 1]]) out[keys[k]] = out[keys[k - 1]];
  for (let k = i - 1; k >= 0; k--) if (out[keys[k]] > out[keys[k + 1]]) out[keys[k]] = out[keys[k + 1]];
  if (out.place === 'home') {
    out.leave = out.ready;
    out.home = out.end;
  }
  return out;
}
