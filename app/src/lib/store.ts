import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { JarCat, JarStatus } from '@/content/jar';
import { weekFrom, type Week } from '@/content/routine';
import { dayId } from '@/content/today';
import type { Lang } from './i18n';
import type { AzanTimes, Completion, History, MethodId, PrayerSettings, WaqtId } from './prayer';

export type MoonView = 'location' | 'north' | 'south';
export type GardenKind = 'tree' | 'flower' | 'lantern' | 'bench' | 'stream' | 'palm' | 'star' | 'crescent';
export type GardenItem = { kind: GardenKind; at: string };

const OCCASION_ITEM: Record<string, GardenKind> = {
  ramadan: 'palm',
  fast: 'palm',
  white_days: 'palm',
  odd_night: 'star',
  jumuah: 'lantern',
  new_month: 'crescent',
  eid: 'crescent',
  arafah: 'palm',
  dhul_hijjah_ten: 'palm',
  ashura: 'stream',
};
const DAY_REWARDS: GardenKind[] = ['lantern', 'bench', 'stream'];

export type { Week } from '@/content/routine';

type State = {
  lang: Lang;
  onboarded: boolean;
  /** what the app calls the user (asked first, editable in Settings) */
  name: string;
  /** the user's week: a plan for each day (0 = Sunday): office, school or home, with its times; null = no plan */
  routine: Week | null;
  location: { lat: number; lng: number; label: string } | null;
  method: MethodId;
  madhab: 'hanafi' | 'shafi';
  hijriOffset: number;
  notify: boolean;
  /** minutes before the adhan to remind (0 = at the adhan) */
  remindLead: number;
  /** the reminder 10 minutes before the Azan */
  remindAzan: boolean;
  /** the reminder 10 minutes before a prayer's time ends */
  remindEnding: boolean;
  /** the mosque's Azan times, where the user has set them */
  azan: AzanTimes;
  /** prayers whose reminder is switched off */
  remindOff: WaqtId[];
  /** a reminder in the last third of the night */
  remindTahajjud: boolean;
  sound: boolean;
  /** how the moon is drawn: as seen from the saved location, or by hemisphere */
  moonView: MoonView;
  /** show the moon screen each time the app opens */
  moonOnOpen: boolean;
  /** the guided tour has been finished or skipped */
  tourDone: boolean;

  history: History;
  storyRead: Record<string, string[]>;
  storyDone: Record<string, true>;
  /** choices made in the day story: dayKey → choiceId → optionId */
  storyPicks: Record<string, Record<string, string>>;
  journal: Record<string, { first: string; count: number }>;
  garden: GardenItem[];
  /** the Dua Jar: halal duas sealed with their date, and one line of thanks a day */
  jar: { duas: JarDua[]; thanks: { at: string; text: string }[]; opened: number };
  /** the evening check-in: what really happened on a day (moment ids), kept a week */
  checkins: Record<string, string[]>;
  /** duas read today (any of them, from anywhere); cleared when the day changes */
  recited: { day: string; ids: string[] };
  /** reminder pop-ups already shown: "occasion:date:daysBefore" */
  eventAlerts: Record<string, true>;
  /** the day the Dua Jar reminder last showed (it shows every few days while duas wait) */
  jarNudgeAt: string;
  /** feelings opened today in "How do you feel"; today's duas are drawn from them */
  felt: { day: string; ids: string[] };
  /** moon intro already shown today, by part of the day (morning, midday, night) */
  moonSeen: { day: string; parts: string[] };
  /** days the app was really used (a prayer, a story scene, a dua, a check-in): the run of days in a row ending on `last`, and all days */
  active: Active;
  /** how many times each dhikr was said today; starts again each day (the day before is deleted) */
  counts: { day: string; by: Record<string, number> };
  /** at prayer time the prayer screen opens by itself (over the lock screen too); off = notification only */
  prayerPopup: boolean;

  set: (
    p: Partial<
      Pick<
        State,
        | 'lang'
        | 'onboarded'
        | 'name'
        | 'routine'
        | 'location'
        | 'method'
        | 'madhab'
        | 'hijriOffset'
        | 'notify'
        | 'remindLead'
        | 'remindOff'
        | 'remindAzan'
        | 'remindEnding'
        | 'azan'
        | 'remindTahajjud'
        | 'sound'
        | 'moonView'
        | 'moonOnOpen'
        | 'tourDone'
        | 'jarNudgeAt'
        | 'felt'
        | 'moonSeen'
        | 'prayerPopup'
      >
    >,
  ) => void;
  completeWaqt: (dayKey: string, w: WaqtId, c: Completion) => void;
  /** add to today's counts: dua id → how many more times */
  tally: (adds: Record<string, number>) => void;
  readScene: (dayKey: string, sceneId: string, duaIds: string[], occasion: string | undefined, totalScenes: number) => boolean;
  pickChoice: (dayKey: string, choiceId: string, optionId: string) => void;
  markAlert: (key: string) => void;
  /** mark (or unmark) a dua as read today */
  recite: (id: string, on?: boolean) => void;
  checkIn: (dayKey: string, ids: string[]) => void;
  jarAdd: (d: Omit<JarDua, 'id' | 'status' | 'asked'>) => void;
  jarMark: (id: string, status: JarStatus, monthKey: string) => void;
  jarRemove: (id: string) => void;
  jarThank: (at: string, text: string) => void;
  jarOpened: (hijriYear: number) => void;
};

export type Active = { last: string; run: number; total: number };

const prevDay = (id: string) => {
  const [y, m, d] = id.split('-').map(Number);
  return dayId(new Date(y, m - 1, d - 1));
};

/** today counted as an active day: the run grows if yesterday was one too, else starts again */
export function bumpActive(a: Active | undefined, today = dayId()): Active {
  const x = a ?? { last: '', run: 0, total: 0 };
  if (x.last === today) return x;
  return { last: today, run: x.last === prevDay(today) ? x.run + 1 : 1, total: x.total + 1 };
}

/** the streak to show today: it stays alive until the end of the day after the last active one */
export function dayStreak(a: Active | undefined, today = dayId()): number {
  if (!a?.last) return 0;
  return a.last === today || a.last === prevDay(today) ? a.run : 0;
}

/** for people updating from a version without this: rebuilt from the days already saved */
function activeFrom(st: Partial<State>): Active {
  const days = [...new Set([...Object.keys(st.history ?? {}), ...Object.keys(st.storyRead ?? {}), ...Object.keys(st.checkins ?? {})])]
    .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k))
    .sort();
  if (!days.length) return { last: '', run: 0, total: 0 };
  let run = 1;
  for (let i = days.length - 1; i > 0 && days[i - 1] === prevDay(days[i]); i--) run++;
  return { last: days[days.length - 1], run, total: days.length };
}

export type JarDua = {
  id: string;
  text: string;
  cat: JarCat;
  /** day it was sealed (yyyy-mm-dd) and its Hijri year */
  at: string;
  hy: number;
  status: JarStatus;
  /** the Hijri month (yyyy-mm) it was last asked about, and when it was answered */
  asked: string;
  doneAt?: string;
};

/** a year of thanks is ~36 KB; older lines beyond this are dropped */
const MAX_THANKS = 400;

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      lang: 'en',
      onboarded: false,
      name: '',
      routine: null,
      location: null,
      method: 'Karachi',
      madhab: 'hanafi',
      hijriOffset: 0,
      notify: true,
      remindLead: 0,
      remindOff: [],
      remindAzan: true,
      remindEnding: true,
      azan: {},
      remindTahajjud: false,
      sound: true,
      moonView: 'location',
      moonOnOpen: true,
      // the guided tour opens only from the Tutorial button (or Settings), never by itself
      tourDone: true,
      history: {},
      storyRead: {},
      storyDone: {},
      storyPicks: {},
      journal: {},
      garden: [],
      eventAlerts: {},
      jarNudgeAt: '',
      felt: { day: '', ids: [] },
      moonSeen: { day: '', parts: [] },
      prayerPopup: true,
      active: { last: '', run: 0, total: 0 },
      counts: { day: '', by: {} },
      recited: { day: '', ids: [] },
      checkins: {},
      jar: { duas: [], thanks: [], opened: 0 },

      set: (p) => set(p),
      markAlert: (key) => set((s) => ({ eventAlerts: { ...s.eventAlerts, [key]: true } })),

      completeWaqt: (dayKey, w, c) => {
        const prev = get().history[dayKey]?.[w];
        if (prev === 'on_time' || prev === c) return;
        set((s) => ({
          history: { ...s.history, [dayKey]: { ...s.history[dayKey], [w]: c } },
          active: bumpActive(s.active),
          // a late completion upgraded to on-time never happens; only plant once
          garden: prev ? s.garden : [...s.garden, { kind: c === 'on_time' ? 'tree' : 'flower', at: dayKey }],
        }));
      },

      pickChoice: (dayKey, choiceId, optionId) =>
        set((s) => {
          const day = s.storyPicks[dayKey] ?? {};
          if (day[choiceId]) return s; // a choice is final for the day
          return { storyPicks: { ...s.storyPicks, [dayKey]: { ...day, [choiceId]: optionId } } };
        }),
      /** returns true when this read completed the day's story */
      jarAdd: (d) => set((s) => ({ jar: { ...s.jar, duas: [{ ...d, id: Date.now().toString(36), status: 'waiting', asked: '' }, ...s.jar.duas] } })),
      jarMark: (id, status, monthKey) =>
        set((s) => ({
          jar: {
            ...s.jar,
            duas: s.jar.duas.map((x) =>
              x.id === id ? { ...x, status, asked: monthKey, doneAt: status === 'waiting' ? undefined : (x.doneAt ?? new Date().toISOString().slice(0, 10)) } : x,
            ),
          },
        })),
      jarRemove: (id) => set((s) => ({ jar: { ...s.jar, duas: s.jar.duas.filter((x) => x.id !== id) } })),
      jarThank: (at, text) => set((s) => ({ jar: { ...s.jar, thanks: [{ at, text }, ...s.jar.thanks.filter((x) => x.at !== at)].slice(0, MAX_THANKS) } })),
      jarOpened: (hijriYear) => set((s) => ({ jar: { ...s.jar, opened: hijriYear } })),
      tally: (adds) =>
        set((s) => {
          const today = dayId();
          const by = s.counts?.day === today ? { ...s.counts.by } : {};
          for (const [id, n] of Object.entries(adds)) by[id] = (by[id] ?? 0) + n;
          return { counts: { day: today, by }, active: bumpActive(s.active, today) };
        }),
      checkIn: (dayKey, ids) => set((s) => ({ checkins: { ...s.checkins, [dayKey]: ids }, active: bumpActive(s.active) })),
      recite: (id, on = true) => {
        const s = get();
        const today = dayId();
        const ids = s.recited?.day === today ? s.recited.ids : [];
        set({
          recited: { day: today, ids: on ? [...new Set([...ids, id])] : ids.filter((x) => x !== id) },
          ...(on ? { active: bumpActive(s.active, today) } : {}),
        });
      },
      readScene: (dayKey, sceneId, duaIds, occasion, totalScenes) => {
        const s = get();
        const already = s.storyRead[dayKey] ?? [];
        if (already.includes(sceneId)) return false;
        const read = [...already, sceneId];
        const now = new Date().toISOString();
        const journal = { ...s.journal };
        for (const id of duaIds) journal[id] = { first: journal[id]?.first ?? now, count: (journal[id]?.count ?? 0) + 1 };
        const garden = [...s.garden];
        if (occasion && OCCASION_ITEM[occasion]) garden.push({ kind: OCCASION_ITEM[occasion], at: dayKey });
        const finished = read.length >= totalScenes && !s.storyDone[dayKey];
        if (finished) garden.push({ kind: DAY_REWARDS[Object.keys(s.storyDone).length % DAY_REWARDS.length], at: dayKey });
        const today = dayId();
        const base = s.recited?.day === today ? s.recited.ids : [];
        set({
          recited: { day: today, ids: [...new Set([...base, ...duaIds])] },
          storyRead: { ...s.storyRead, [dayKey]: read },
          active: bumpActive(s.active, today),
          storyDone: finished ? { ...s.storyDone, [dayKey]: true } : s.storyDone,
          journal,
          garden,
        });
        return finished;
      },
    }),
    {
      name: 'dhikr-journey',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({
        set: _s,
        completeWaqt: _c,
        tally: _t,
        readScene: _r,
        pickChoice: _p,
        markAlert: _m,
        recite: _rc,
        checkIn: _ci,
        jarAdd: _ja,
        jarMark: _jm,
        jarRemove: _jr,
        jarThank: _jt,
        jarOpened: _jo,
        ...rest
      }) => rest,
      // keep the saved data small: day-by-day story progress only for the last week,
      // reminder bookkeeping only for the last month (history, journal and garden stay)
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const cut = (days: number) => {
          const d = new Date(Date.now() - days * 86_400_000);
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        };
        const week = cut(7);
        const month = cut(31);
        const keep = <T>(o: Record<string, T> | undefined, min: string) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => k >= min));
        const alerts = Object.fromEntries(
          Object.entries(state.eventAlerts ?? {}).filter(([k]) => {
            const m = /\d{4}-\d{2}-\d{2}/.exec(k);
            return !m || m[0] >= month;
          }),
        );
        setTimeout(
          () =>
            useApp.setState({
              storyRead: keep(state.storyRead, week),
              storyPicks: keep(state.storyPicks, week),
              checkins: keep(state.checkins, week),
              eventAlerts: alerts,
              routine: weekFrom(state.routine),
              active: state.active?.last ? state.active : activeFrom(state),
              // yesterday's dhikr count is not kept
              counts: state.counts?.day === dayId() ? state.counts : { day: dayId(), by: {} },
            }),
          0,
        );
      },
    },
  ),
);

export const usePrayerSettings = (): PrayerSettings | null => {
  const loc = useApp((s) => s.location);
  const method = useApp((s) => s.method);
  const madhab = useApp((s) => s.madhab);
  return useMemo(() => (loc ? { lat: loc.lat, lng: loc.lng, method, madhab } : null), [loc, method, madhab]);
};

/** a prayer reminder to show as an animated card inside the app (not saved) */
export type CallWaqt = WaqtId | 'tahajjud';
/** a prayer screen: 'soon' comes minutes before the Azan, 'start' when the time begins; start/end are the waqt's times (ms) */
export type PrayerCallInfo = { waqt: CallWaqt; dua: string; phase?: 'soon' | 'start' | 'ending'; lead?: number; start?: number; end?: number; azan?: number; est?: boolean };
export const usePrayerCall = create<{ call: PrayerCallInfo | null; show: (c: PrayerCallInfo | null) => void }>()((set) => ({
  call: null,
  show: (call) => set({ call }),
}));

/**
 * Raise the prayer screen with the minutes that are really left (it may be opened late).
 * Once the Azan time has come it says the prayer is due; once the waqt is over it shows nothing.
 */
export function openPrayerCall(c: PrayerCallInfo) {
  const left = (ms?: number) => (ms === undefined ? undefined : Math.ceil((ms - Date.now()) / 60_000));
  const show = usePrayerCall.getState().show;
  if (c.phase === 'soon') {
    const m = left(c.azan);
    return show(m !== undefined && m <= 0 ? { ...c, phase: 'start' } : { ...c, lead: m });
  }
  if (c.phase === 'ending') {
    const m = left(c.end);
    if (m !== undefined && m <= 0) return;
    return show({ ...c, lead: m });
  }
  show(c);
}
