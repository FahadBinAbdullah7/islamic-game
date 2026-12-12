import { num, type L10n } from '@/lib/i18n';
import { clock12, type WaqtId } from '@/lib/prayer';
import { planOf, type DayPlan, type RoutinePlace, type Week } from './routine';
import { FAJR_CHOICE, prayerChoice, type Where } from './salahScenes';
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
  /** on a routine day, the time of each step: "scene:id" / "choice:id" → minutes after midnight */
  clock: Record<string, number>;
};

/**
 * Where each day event can happen: outdoors (on the street, at a stall, on the ferry), at home,
 * only on a journey, or anywhere. On a timed day it is placed when the player is really there.
 */
type EvWhere = 'out' | 'home' | 'travel' | 'any';
const EV_WHERE: Record<string, EvWhere> = {
  ev_salam: 'out',
  ev_jazak: 'out',
  ev_first_fruit: 'out',
  ev_farewell: 'out',
  ev_graves: 'out',
  ev_anger: 'out',
  ev_charity: 'out',
  ev_boat: 'out',
  ev_afflicted: 'out',
  ev_rooster: 'home',
  ev_new_clothes: 'home',
  ev_wedding: 'home',
  ev_mashallah: 'home',
  ev_new_place: 'travel',
};

/** today's plan from the week: its usual place is offered first, with its hours */
export function routineToday(date: Date, week: Week | null | undefined): DayPlan | null {
  return week?.[date.getDay()] ?? null;
}

/** the kind of day a morning choice leads to (a journey keeps the free-form day) */
const PLACE_OF: Record<string, RoutinePlace> = { work: 'work', business: 'work', school: 'school', home: 'home', study: 'home' };

/** prayer start times of the day, in minutes after midnight */
export type DayTimes = Record<WaqtId, number>;
const DEFAULT_TIMES: DayTimes = { fajr: 5 * 60, dhuhr: 12 * 60 + 10, asr: 15 * 60 + 40, maghrib: 17 * 60 + 40, isha: 19 * 60 + 10 };

const both = (m: number): L10n => ({ en: clock12(m, 'en'), bn: num(clock12(m, 'bn'), 'bn'), ar: num(clock12(m, 'ar'), 'ar') });
const span = (a: number, b: number): L10n => {
  const x = both(a);
  const y = both(b);
  return { en: `${x.en} – ${y.en}`, bn: `${x.bn} – ${y.bn}`, ar: `${x.ar} – ${y.ar}` };
};

/**
 * The day as a timeline, when it is spent the usual way: wake, Fajr, shower, dress, out of
 * the door, work, the prayers at their real times, lunch, a free moment of dhikr, home, the
 * evening after 7 pm, sleep. Entries starting with '#' only mark a part of the day (where the
 * day's own events go) and are not shown.
 */
function timedDay(r: DayPlan, T: DayTimes): [string, number][] {
  const out: [string, number][] = [
    ['wake', r.wake],
    ['toilet', r.wake + 5],
    ['wudu', Math.max(r.wake + 10, r.ready - 10)],
    // asked once wudu is made, so a missed Fajr can be prayed straight away
    ['?pray_fajr', Math.max(r.wake + 11, r.ready - 9)],
    ['dress', r.ready],
    ['mirror', r.ready + 5],
    ['?morning', r.place === 'home' ? r.start : r.leave],
    [r.place === 'home' ? '?midday' : `?break_${r.place}`, r.lunch],
    ['dhikr_break', r.lunch + 40],
    ['#midday', r.lunch + 41],
    ['#afternoon', r.end - 1],
  ];
  if (r.place === 'home') out.push(['#home', r.end]);
  else out.push([r.place === 'work' ? 'work_end' : 'school_end', r.end], ['home', r.home]);
  const evening = Math.max(r.home + 15, 19 * 60);
  out.push(['?evening', evening < r.sleep ? evening : r.home + 15], ['sleep', r.sleep]);
  for (const w of ['dhuhr', 'asr', 'maghrib', 'isha'] as WaqtId[]) if (T[w] > r.wake && T[w] < r.sleep) out.push([`?pray_${w}`, T[w]]);
  // stable sort: the order above breaks ties
  return out
    .map((x, i) => [x, i] as const)
    .sort((a, b) => a[0][1] - b[0][1] || a[1] - b[1])
    .map((x) => x[0]);
}

/** where the player is at a minute of a routine day */
export function whereAt(r: DayPlan, m: number): Where {
  if (r.place === 'home') return 'home';
  if (m < r.leave || m >= r.home) return 'home';
  if (m >= r.start && m < r.end) return r.place;
  return 'way';
}

/** Assemble the day for a date: the template (or the routine's timeline), that day's occasions, and the choices made so far. */
export function buildDayStory(
  date: Date,
  hijriOffset: number,
  picks: Record<string, string> = {},
  moments: string[] = [],
  routine: Week | null = null,
  times: DayTimes = DEFAULT_TIMES,
): DayStory {
  const hijri = toHijri(date, hijriOffset);
  const occ = occasionsOn(date, hijri);
  const has = (x: OccasionId) => occ.includes(x);
  const eid = has('eid_fitr') || has('eid_adha');
  const fasting = !eid && (has('ramadan') || has('white_days') || has('arafah') || has('ashura'));

  // today's plan from the week. Once the morning is chosen, the day follows a timeline:
  // today's plan if it is that kind of day, else the times of another day of that kind
  // (or the usual ones), so an office day never turns into a free afternoon.
  const planned = eid ? null : routineToday(date, routine);
  const place = eid ? undefined : PLACE_OF[picks.morning];
  const rt = place ? (planned?.place === place ? planned : planOf(routine, place)) : planned;
  const onRoutine = !!rt && !!place;
  const clock: Record<string, number> = {};
  let day: string[];
  if (rt && onRoutine) {
    const tl = timedDay(rt, times);
    day = tl.map((x) => x[0]);
    for (const [id, m] of tl) clock[id.startsWith('?') ? `choice:${id.slice(1)}` : `scene:${id}`] = m;
  } else {
    day = [...DAY_TEMPLATE];
    // before the morning is chosen, a routine day still shows its morning hours
    if (rt) {
      clock['scene:wake'] = rt.wake;
      clock['scene:toilet'] = rt.wake + 5;
      clock['scene:wudu'] = Math.max(rt.wake + 10, rt.ready - 10);
      clock['choice:pray_fajr'] = Math.max(rt.wake + 11, rt.ready - 9);
      clock['scene:dress'] = rt.ready;
      clock['scene:mirror'] = rt.ready + 5;
      clock['choice:morning'] = rt.place === 'home' ? rt.start : rt.leave;
    }
  }

  // a missing anchor falls back to its marker ('?midday' → '#midday'), then to the end
  const at = (anchor: string) => {
    const i = day.indexOf(anchor);
    return i !== -1 ? i : day.indexOf(`#${anchor.replace('?', '')}`);
  };
  const after = (anchor: string, ...ids: string[]) => {
    const i = at(anchor);
    day.splice(i === -1 ? day.length : i + 1, 0, ...ids);
  };
  const before = (anchor: string, ...ids: string[]) => {
    const i = at(anchor);
    day.splice(i === -1 ? day.length : i, 0, ...ids);
  };
  const remove = (...ids: string[]) => (day = day.filter((x) => !ids.includes(x)));
  /** put a scene at a minute of a timed day: before the first step that comes later */
  const at_ = (id: string, m: number, first = false) => {
    const t = (x: string) => clock[x.startsWith('?') ? `choice:${x.slice(1)}` : x.startsWith('#') ? '' : `scene:${x}`];
    let i = day.findIndex((x) => (first ? (t(x) ?? -1) >= m : (t(x) ?? -1) > m));
    if (i === -1) i = day.length;
    day.splice(i, 0, id);
    clock[`scene:${id}`] = m;
  };

  if (fasting) {
    // suhoor is before Fajr and iftar at Maghrib, wherever the player is then
    const timed = !!rt && onRoutine;
    if (has('ramadan')) {
      if (timed) at_('suhoor', times.fajr - 30);
      else after('wudu', 'suhoor');
    } else if (has('white_days')) after('wudu', 'white_fast');
    // break the fast first, then pray Maghrib
    if (timed) at_('iftar', times.maghrib, true);
    else after('home', 'iftar');
  }
  if (has('ashura')) after('wudu', 'ashura');
  if (has('arafah')) after('?midday', 'arafah');
  else if (has('dhul_hijjah_ten')) after('?morning', 'dh_ten');
  if (has('jumuah')) {
    after('dress', 'jumuah_morning');
    // the last hour before Maghrib
    if (rt && onRoutine) at_('jumuah_hour', times.maghrib - 45);
    else before('home', 'jumuah_hour');
  }
  if (eid) {
    after('dress', 'eid_morning');
    remove('?morning'); // no work or school on Eid
  }
  // this day's own event: thirty days, thirty different things
  let evIdx = (hijri.day - 1) % DAY_EVENTS.length;
  if (EV_WHERE[DAY_EVENTS[evIdx].id] === 'travel' && picks.morning !== 'travel') evIdx = (evIdx + 1) % DAY_EVENTS.length;
  const ev = DAY_EVENTS[evIdx];
  if (rt && onRoutine) {
    // a timed day: the event happens when the player is where it can happen
    const kind = EV_WHERE[ev.id] ?? 'any';
    const away = rt.place !== 'home';
    const lunchOut = rt.lunch + 30; // after the meal, before the free moment of dhikr
    const m =
      ev.slot === 'night'
        ? rt.sleep - 40
        : kind === 'out'
          ? away
            ? ev.slot === 'midday'
              ? lunchOut // out for lunch
              : rt.end + 20 // outdoors on the way home
            : ev.slot === 'morning'
              ? rt.start + 30
              : rt.end + 30 // a day at home: out on an errand
          : kind === 'home'
            ? away
              ? ev.slot === 'morning'
                ? rt.ready + 10 // before leaving
                : rt.home + 30 // after coming home
              : ev.slot === 'morning'
                ? rt.ready + 10
                : rt.lunch + 60
            : ev.slot === 'morning'
              ? rt.start + 60
              : ev.slot === 'midday'
                ? lunchOut
                : Math.round((rt.lunch + rt.end) / 2) + 30;
    at_(ev.id, m);
  } else {
    const anchor = { morning: '?morning', midday: '?midday', afternoon: '?afternoon', night: '' }[ev.slot];
    if (anchor && at(anchor) !== -1) after(anchor, ev.id);
    else if (ev.slot === 'night') before('sleep', ev.id);
    else before('home', ev.id);
  }
  if (has('odd_night')) before('sleep', 'qadr_night');
  // the player's own yesterday, told again with its duas (before coming home)
  const mine = new Set(momentScenes(moments).filter((id) => SCENES[id] && !day.includes(id)));
  before('home', ...mine);
  if (has('new_month') || has('new_year')) before('sleep', 'crescent');
  day = day.filter((x) => !x.startsWith('#'));
  // on a timed day every scene shows a time: one without its own follows the step before it
  if (rt && onRoutine) {
    let last = 0;
    for (const x of day) {
      const k = x.startsWith('?') ? `choice:${x.slice(1)}` : `scene:${x}`;
      if (clock[k] === undefined) clock[k] = last + 2;
      last = clock[k];
    }
  }

  const choiceFor = (id: string): Choice => {
    if (id === 'pray_fajr') return FAJR_CHOICE;
    if (id.startsWith('pray_')) {
      const w = id.slice(5) as WaqtId;
      const m = clock[`choice:${id}`] ?? times[w];
      return prayerChoice(w, rt ? whereAt(rt, m) : 'home', both(m), has('jumuah'));
    }
    return CHOICES[id];
  };

  // the options a choice offers today: no lunch while fasting, Eid visits instead of the market
  const optionsFor = (ch: Choice): Choice => ({
    ...ch,
    options: [...ch.options]
      // on a routine day the usual place comes first, with its hours (other plans stay possible)
      .sort((a, b) => (planned && ch.id === 'morning' ? Number(b.id === planned.place) - Number(a.id === planned.place) : 0))
      // the routine asks about Dhuhr on its own, so the break is for lunch, rest or a call
      .filter((o) => !(onRoutine && o.id === 'masjid' && (ch.id.startsWith('break_') || ch.id === 'midday')))
      .map((o) =>
        planned && ch.id === 'morning' && o.id === planned.place
          ? {
              ...o,
              label:
                planned.place === 'work'
                  ? { en: 'My usual office day', bn: 'নিয়মিত অফিসের দিন', ar: 'يوم عملي المعتاد' }
                  : planned.place === 'school'
                    ? { en: 'My usual school day', bn: 'নিয়মিত স্কুলের দিন', ar: 'يوم دراستي المعتاد' }
                    : { en: 'My usual day at home', bn: 'বাসায় নিয়মিত দিন', ar: 'يومي المعتاد في البيت' },
              hint: span(planned.start, planned.end),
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

  // the scenes a choice leads to get their own times on a routine day
  const sceneTime = (choiceId: string, sceneId: string, k: number) => {
    if (!rt || (!onRoutine && choiceId !== 'pray_fajr')) return undefined;
    const fixed: Record<string, number> = { leave: rt.leave, ride: rt.leave + 10, work: rt.start, school: rt.start, help_home: rt.start, study_home: rt.start };
    if (choiceId === 'morning' && fixed[sceneId] !== undefined) return fixed[sceneId];
    const base = clock[`choice:${choiceId}`];
    return base === undefined ? undefined : base + 2 + k * 20;
  };

  const steps: Step[] = [];
  const scenes: string[] = [];
  let open = true; // still before the first unanswered choice
  for (const beat of day) {
    if (!beat.startsWith('?')) {
      scenes.push(beat);
      if (open) steps.push(mine.has(beat) ? { kind: 'scene', id: beat, mine: true } : { kind: 'scene', id: beat });
      continue;
    }
    const choice = optionsFor(choiceFor(beat.slice(1)));
    const opt = choice.options.find((o) => o.id === picks[choice.id]);
    const shown = (opt ?? choice.options[0]).scenes;
    shown.forEach((id, k) => {
      const m = sceneTime(choice.id, id, k);
      if (m !== undefined && clock[`scene:${id}`] === undefined) clock[`scene:${id}`] = m;
    });
    scenes.push(...shown);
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
    clock,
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
