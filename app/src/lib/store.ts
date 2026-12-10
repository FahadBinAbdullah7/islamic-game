import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Lang } from './i18n';
import type { Completion, History, MethodId, PrayerSettings, WaqtId } from './prayer';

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

  history: History;
  storyRead: Record<string, string[]>;
  storyDone: Record<string, true>;
  journal: Record<string, { first: string; count: number }>;
  garden: GardenItem[];

  set: (p: Partial<Pick<State, 'lang' | 'onboarded' | 'location' | 'method' | 'madhab' | 'hijriOffset' | 'notify'>>) => void;
  completeWaqt: (dayKey: string, w: WaqtId, c: Completion) => void;
  readScene: (dayKey: string, sceneId: string, duaIds: string[], occasion: string | undefined, totalScenes: number) => boolean;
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
      history: {},
      storyRead: {},
      storyDone: {},
      journal: {},
      garden: [],

      set: (p) => set(p),

      completeWaqt: (dayKey, w, c) => {
        const prev = get().history[dayKey]?.[w];
        if (prev === 'on_time' || prev === c) return;
        set((s) => ({
          history: { ...s.history, [dayKey]: { ...s.history[dayKey], [w]: c } },
          // a late completion upgraded to on-time never happens; only plant once
          garden: prev ? s.garden : [...s.garden, { kind: c === 'on_time' ? 'tree' : 'flower', at: dayKey }],
        }));
      },

      /** returns true when this read completed the day's story */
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
        set({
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
      partialize: ({ set: _s, completeWaqt: _c, readScene: _r, ...rest }) => rest,
    },
  ),
);

export const usePrayerSettings = (): PrayerSettings | null => {
  const loc = useApp((s) => s.location);
  const method = useApp((s) => s.method);
  const madhab = useApp((s) => s.madhab);
  return useMemo(() => (loc ? { lat: loc.lat, lng: loc.lng, method, madhab } : null), [loc, method, madhab]);
};
