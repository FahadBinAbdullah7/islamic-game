import type { L10n } from '@/lib/i18n';
import { addDays, toHijri, type Hijri } from '@/lib/hijri';
import { CHOICES, type Choice } from './choices';
import { DAY_EVENTS } from './dayEvents';
import { momentScenes } from './moments';
import { DAY_TEMPLATE, SCENES } from './scenes';

export type OccasionId =
  'jumuah' | 'white_days' | 'ramadan' | 'odd_night' | 'dhul_hijjah_ten' | 'arafah' | 'eid_fitr' | 'eid_adha' | 'new_year' | 'ashura' | 'new_month' | 'shaban' | 'shab_barat';

export const OCCASION_NAMES: Record<OccasionId, L10n> = {
  jumuah: { en: 'Jumuʿah', bn: 'জুমা', ar: 'الجمعة' },
  white_days: { en: 'White Days', bn: 'আইয়ামে বীয', ar: 'الأيام البيض' },
  ramadan: { en: 'Ramadan', bn: 'রমজান', ar: 'رمضان' },
  odd_night: { en: 'Odd night of the last ten', bn: 'শেষ দশকের বেজোড় রাত', ar: 'ليلة وتر من العشر' },
  dhul_hijjah_ten: { en: 'First ten of Dhul Hijjah', bn: 'জিলহজ্জের প্রথম দশক', ar: 'عشر ذي الحجة' },
  arafah: { en: 'Day of Arafah', bn: 'আরাফার দিন', ar: 'يوم عرفة' },
  eid_fitr: { en: 'Eid al-Fitr', bn: 'ঈদুল ফিতর', ar: 'عيد الفطر' },
  eid_adha: { en: 'Eid al-Adha', bn: 'ঈদুল আযহা', ar: 'عيد الأضحى' },
  new_year: { en: 'Islamic New Year', bn: 'হিজরি নববর্ষ', ar: 'رأس السنة الهجرية' },
  ashura: { en: 'Ashura', bn: 'আশুরা', ar: 'عاشوراء' },
  new_month: { en: 'New Hijri month', bn: 'নতুন হিজরি মাস', ar: 'شهر هجري جديد' },
  shaban: { en: 'Shaʿban begins — Ramadan is near', bn: 'শাবান শুরু — রমজান কাছে', ar: 'دخول شعبان — رمضان قريب' },
  shab_barat: { en: 'Shab-e-Barat (mid-Shaʿban night)', bn: 'শবে বরাত (মধ্য শাবানের রাত)', ar: 'ليلة النصف من شعبان' },
};

/** Occasions that "headline" a day (shown in the calendar & banner). Weekly/monthly ones are minor. */
export const MAJOR: OccasionId[] = ['shaban', 'shab_barat', 'ramadan', 'odd_night', 'dhul_hijjah_ten', 'arafah', 'eid_fitr', 'eid_adha', 'new_year', 'ashura'];

export function occasionsOn(date: Date, h: Hijri): OccasionId[] {
  const o: OccasionId[] = [];
  const { day, month } = h;
  if (date.getDay() === 5) o.push('jumuah');
  if (month === 9) o.push('ramadan');
  // The night of the 21st begins at Maghrib on the 20th, etc.
  if (month === 9 && [20, 22, 24, 26, 28].includes(day)) o.push('odd_night');
  if (month === 12 && day <= 9) o.push('dhul_hijjah_ten');
  if (month === 12 && day === 9) o.push('arafah');
  if (month === 10 && day === 1) o.push('eid_fitr');
  if (month === 12 && day === 10) o.push('eid_adha');
  if (month === 1 && day === 1) o.push('new_year');
  if (month === 1 && (day === 9 || day === 10)) o.push('ashura');
  // White days; the 13th of Dhul Hijjah is a day of Tashriq (no fasting); none in Ramadan (already fasting).
  if (day >= 13 && day <= 15 && month !== 9 && !(month === 12 && day === 13)) o.push('white_days');
  if (day === 1) o.push('new_month');
  if (month === 8 && day === 1) o.push('shaban');
  // the night of the 15th begins at Maghrib on the 14th
  if (month === 8 && day === 14) o.push('shab_barat');
  return o;
}

export type Step = { kind: 'scene'; id: string; mine?: boolean } | { kind: 'choice'; id: string; choice: Choice; picked?: string };

export type DayStory = {
  /** what the player walks through: scenes, and choices; stops at the first unanswered choice */
  steps: Step[];
  /** every scene of the day, unanswered choices filled with their first option (for totals) */
  scenes: string[];
  occasions: OccasionId[];
  hijri: Hijri;
};

/** Assemble the day for a date: the template, that day's occasions, and the choices made so far. */
/** the user's week, as the story needs it (see Routine in the store) */
export type DayRoutine = { place: 'work' | 'school'; days: number[]; start: number; end: number };

/** Is today one of the routine's days (and not Eid)? Then the morning is already decided. */
export function routineToday(date: Date, routine: DayRoutine | null | undefined) {
  return routine && routine.days.includes(date.getDay()) ? routine : null;
}

export function buildDayStory(date: Date, hijriOffset: number, picks: Record<string, string> = {}, moments: string[] = [], routine: DayRoutine | null = null): DayStory {
  const hijri = toHijri(date, hijriOffset);
  const occ = occasionsOn(date, hijri);
  let day = [...DAY_TEMPLATE];
  const has = (x: OccasionId) => occ.includes(x);
  const after = (anchor: string, ...ids: string[]) => {
    const i = day.indexOf(anchor);
    day.splice(i === -1 ? day.length : i + 1, 0, ...ids);
  };
  const before = (anchor: string, ...ids: string[]) => {
    const i = day.indexOf(anchor);
    day.splice(i === -1 ? day.length : i, 0, ...ids);
  };
  const remove = (...ids: string[]) => (day = day.filter((x) => !ids.includes(x)));

  const eid = has('eid_fitr') || has('eid_adha');
  const fasting = !eid && (has('ramadan') || has('white_days') || has('arafah') || has('ashura'));

  if (fasting) {
    if (has('ramadan')) after('wudu', 'suhoor');
    else if (has('white_days')) after('wudu', 'white_fast');
    after('home', 'iftar');
  }
  if (has('ashura')) after('wudu', 'ashura');
  if (has('arafah')) after('?midday', 'arafah');
  else if (has('dhul_hijjah_ten')) after('?morning', 'dh_ten');
  if (has('jumuah')) {
    after('dress', 'jumuah_morning');
    before('home', 'jumuah_hour');
  }
  if (eid) {
    after('dress', 'eid_morning');
    remove('?morning'); // no work or school on Eid
  }
  // this day's own event: thirty days, thirty different things
  const ev = DAY_EVENTS[(hijri.day - 1) % DAY_EVENTS.length];
  const anchor = { morning: '?morning', midday: '?midday', afternoon: '?afternoon', night: '' }[ev.slot];
  if (anchor && day.includes(anchor)) after(anchor, ev.id);
  else if (ev.slot === 'night') before('sleep', ev.id);
  else before('home', ev.id);
  if (has('odd_night')) before('sleep', 'qadr_night');
  // the player's own yesterday, told again with its duas (before coming home)
  const mine = new Set(momentScenes(moments).filter((id) => SCENES[id] && !day.includes(id)));
  before('home', ...mine);
  if (has('new_month') || has('new_year')) before('sleep', 'crescent');

  // a workday or school day from the routine: the morning is set, the middle of the day is a
  // break there, and the day closes with leaving (before the afternoon if it ends early)
  const rt = eid ? null : routineToday(date, routine);
  if (rt && picks.morning === rt.place) {
    const brk = `?break_${rt.place}`;
    day = day.map((x) => (x === '?midday' ? brk : x));
    const end = rt.place === 'work' ? 'work_end' : 'school_end';
    if (rt.end >= 17 * 60) {
      remove('?afternoon');
      before('home', end);
    } else after(brk, end);
  }

  // the options a choice offers today: no lunch while fasting, Eid visits instead of the market
  const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const optionsFor = (ch: Choice): Choice => ({
    ...ch,
    options: [...ch.options]
      // on a routine day the usual place comes first, with its hours (other plans stay possible)
      .sort((a, b) => (rt && ch.id === 'morning' ? Number(b.id === rt.place) - Number(a.id === rt.place) : 0))
      .map((o) =>
        rt && ch.id === 'morning' && o.id === rt.place
          ? {
              ...o,
              label:
                rt.place === 'work'
                  ? { en: 'My usual office day', bn: 'নিয়মিত অফিসের দিন', ar: 'يوم عملي المعتاد' }
                  : { en: 'My usual school day', bn: 'নিয়মিত স্কুলের দিন', ar: 'يوم دراستي المعتاد' },
              hint: { en: `${hm(rt.start)} – ${hm(rt.end)}`, bn: `${hm(rt.start)} – ${hm(rt.end)}`, ar: `${hm(rt.start)} – ${hm(rt.end)}` },
            }
          : o,
      )
      .map((o) => ({
        ...o,
        art: eid && o.id === 'market' ? ('gift' as const) : o.art,
        label: eid && o.id === 'market' ? SCENES.eid_visit.title : o.label,
        scenes: o.scenes.filter((x) => !(fasting && (x === 'eat' || x === 'ate'))).map((x) => (eid && x === 'market' ? 'eid_visit' : x)),
      }))
      .filter((o) => o.scenes.length > 0),
  });

  const steps: Step[] = [];
  const scenes: string[] = [];
  let open = true; // still before the first unanswered choice
  for (const beat of day) {
    if (!beat.startsWith('?')) {
      scenes.push(beat);
      if (open) steps.push(mine.has(beat) ? { kind: 'scene', id: beat, mine: true } : { kind: 'scene', id: beat });
      continue;
    }
    const choice = optionsFor(CHOICES[beat.slice(1)]);
    const opt = choice.options.find((o) => o.id === picks[choice.id]);
    scenes.push(...(opt ?? choice.options[0]).scenes);
    if (!open) continue;
    steps.push({ kind: 'choice', id: choice.id, choice, picked: opt?.id });
    if (opt) for (const id of opt.scenes) steps.push({ kind: 'scene', id });
    else open = false;
  }
  const uniq = <T>(xs: T[], key: (x: T) => string) => xs.filter((x, i) => xs.findIndex((y) => key(y) === key(x)) === i);
  return {
    steps: uniq(steps, (x) => `${x.kind}:${x.id}`),
    scenes: uniq(scenes, (x) => x),
    occasions: occ,
    hijri,
  };
}

/** Next occurrences of major occasions, for the calendar's "upcoming" list. */
export function upcoming(from: Date, hijriOffset: number, days = 400) {
  const out: { id: OccasionId; date: Date }[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < days; i++) {
    const d = addDays(from, i);
    const occ = occasionsOn(d, toHijri(d, hijriOffset));
    for (const id of occ) {
      if (!MAJOR.includes(id) || seen.has(id)) continue;
      seen.add(id);
      out.push({ id, date: d });
    }
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime());
}
