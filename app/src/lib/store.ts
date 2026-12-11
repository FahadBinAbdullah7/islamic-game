import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { dayId } from '@/content/today';
import type { Lang } from './i18n';
import type { Completion, History, MethodId, PrayerSettings, WaqtId } from './prayer';

export type MoonView = 'location' | 'north' | 'south';
export type GardenKind = 'tree' | 'flower' | 'lantern' | 'bench' | 'stream' | 'palm' | 'star' | 'crescent';
export type GardenItem = { kind: GardenKind; at: string };

const OCCASION_ITEM: Record<string, GardenKind> = {
  ramadan: 'palm', fast: 'palm', white_days: 'palm', odd_night: 'star', jumuah: 'lantern',
  new_month: 'crescent', eid: 'crescent', arafah: 'palm', dhul_hijjah_ten: 'palm', ashura: 'stream',
};
const DAY_REWARDS: GardenKind[] = ['lantern', 'bench', 'stream'];

type State = {
  lang: Lang;
  onboarded: boolean;
  location: { lat: number; lng: number; label: string } | null;
  method: MethodId;
  madhab: 'hanafi' | 'shafi';
  hijriOffset: number;
  notify: boolean;
  /** minutes before the adhan to remind (0 = at the adhan) */
  remindLead: number;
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
  /** duas read today (any of them, from anywhere); cleared when the day changes */
  recited: { day: string; ids: string[] };
  /** reminder pop-ups already shown: "occasion:date:daysBefore" */
  eventAlerts: Record<string, true>;

  set: (p: Partial<Pick<State, 'lang' | 'onboarded' | 'location' | 'method' | 'madhab' | 'hijriOffset' | 'notify' | 'remindLead' | 'remindOff' | 'remindTahajjud' | 'sound' | 'moonView' | 'moonOnOpen' | 'tourDone'>>) => void;
  completeWaqt: (dayKey: string, w: WaqtId, c: Completion) => void;
  readScene: (dayKey: string, sceneId: string, duaIds: string[], occasion: string | undefined, totalScenes: number) => boolean;
  pickChoice: (dayKey: string, choiceId: string, optionId: string) => void;
  markAlert: (key: string) => void;
  /** mark (or unmark) a dua as read today */
  recite: (id: string, on?: boolean) => void;
};

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      lang: 'en',
      onboarded: false,
      location: null,
      method: 'Karachi',
      madhab: 'hanafi',
      hijriOffset: 0,
      notify: true,
      remindLead: 0,
      remindOff: [],
      remindTahajjud: false,
      sound: true,
      moonView: 'location',
      moonOnOpen: true,
      tourDone: false,
      history: {},
      storyRead: {},
      storyDone: {},
      storyPicks: {},
      journal: {},
      garden: [],
      eventAlerts: {},
      recited: { day: '', ids: [] },

      set: (p) => set(p),
      markAlert: (key) => set((s) => ({ eventAlerts: { ...s.eventAlerts, [key]: true } })),

      completeWaqt: (dayKey, w, c) => {
        const prev = get().history[dayKey]?.[w];
        if (prev === 'on_time' || prev === c) return;
        set((s) => ({
          history: { ...s.history, [dayKey]: { ...s.history[dayKey], [w]: c } },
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
      recite: (id, on = true) => {
        const s = get();
        const today = dayId();
        const ids = s.recited?.day === today ? s.recited.ids : [];
        set({ recited: { day: today, ids: on ? [...new Set([...ids, id])] : ids.filter((x) => x !== id) } });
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
      partialize: ({ set: _s, completeWaqt: _c, readScene: _r, pickChoice: _p, markAlert: _m, recite: _rc, ...rest }) => rest,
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
        const keep = <T,>(o: Record<string, T> | undefined, min: string) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => k >= min));
        const alerts = Object.fromEntries(
          Object.entries(state.eventAlerts ?? {}).filter(([k]) => {
            const m = /\d{4}-\d{2}-\d{2}/.exec(k);
            return !m || m[0] >= month;
          }),
        );
        setTimeout(() => useApp.setState({ storyRead: keep(state.storyRead, week), storyPicks: keep(state.storyPicks, week), eventAlerts: alerts }), 0);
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
export const usePrayerCall = create<{ call: { waqt: CallWaqt; dua: string } | null; show: (c: { waqt: CallWaqt; dua: string } | null) => void }>()((set) => ({
  call: null,
  show: (call) => set({ call }),
}));
