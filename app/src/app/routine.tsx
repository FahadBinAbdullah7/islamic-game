import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C, Card, Rise, Screen, Txt, s } from '@/components/ui';
import { whereAt } from '@/content/occasions';
import {
  planOf,
  PLACE_NAMES,
  ROUTINE_PRESETS,
  setTime,
  TIME_ICONS,
  TIME_NAMES,
  timesFor,
  weekFrom,
  type DayPlan,
  type RoutinePlace,
  type RoutineTime,
  type Week,
} from '@/content/routine';
import { startOfDay } from '@/lib/hijri';
import { useT, type StrKey } from '@/lib/i18n';
import { clock12, minutesOf, slotsFor, WAQT_NAMES, type WaqtId } from '@/lib/prayer';
import { useApp, usePrayerSettings } from '@/lib/store';

const DAY_NAMES: Record<'en' | 'bn' | 'ar', string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'],
  ar: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
};
const WHERE_KEY: Record<string, StrKey> = { work: 'whereWork', school: 'whereSchool', way: 'whereWay', home: 'whereHome' };
const STEP = 15;

type Row = { kind: 'time'; key: RoutineTime; at: number } | { kind: 'prayer'; waqt: WaqtId; at: number };

const PLACE_ICON: Record<RoutinePlace, string> = { work: '🏢', school: '🎒', home: '🏠' };

/**
 * The week, a day at a time: pick a day, say what kind of day it is (office, school, home or
 * nothing planned), set its times next to the prayers, and copy it to the days that are the same.
 */
export default function RoutineScreen() {
  const { t, l, n, lang } = useT();
  const week = weekFrom(useApp((x) => x.routine));
  const set = useApp((x) => x.set);
  const prayer = usePrayerSettings();
  const [day, setDay] = useState(() => new Date().getDay());
  const r = week?.[day] ?? null;

  const saveWeek = (w: Week) => set({ routine: w.some(Boolean) ? w : null });
  const saveDay = (p: DayPlan | null) => {
    const w: Week = week ? [...week] : Array.from({ length: 7 }, () => null);
    w[day] = p;
    saveWeek(w);
  };
  const pick = (place: RoutinePlace | null) => {
    if (!place) return saveDay(null);
    if (r?.place === place) return;
    saveDay(planOf(week, place));
  };
  /** copy today's plan to another day, or clear that day if it already has this exact plan */
  const copyTo = (i: number) => {
    if (!r || i === day) return;
    const w: Week = week ? [...week] : Array.from({ length: 7 }, () => null);
    w[i] = same(w[i], r) ? null : { ...r };
    saveWeek(w);
  };

  const prayers = useMemo(() => {
    if (!prayer) return [] as { waqt: WaqtId; at: number }[];
    return slotsFor(startOfDay(new Date()), prayer).map((x) => ({ waqt: x.waqt, at: minutesOf(x.start) }));
  }, [prayer]);

  const rows: Row[] = r
    ? [...timesFor(r.place).map((key): Row => ({ kind: 'time', key, at: r[key] })), ...prayers.map((p): Row => ({ kind: 'prayer', ...p }))].sort(
        (a, b) => a.at - b.at || (a.kind === 'prayer' ? 1 : -1),
      )
    : [];
  const workHours = (week ?? []).reduce((h, d) => h + (d && d.place !== 'home' ? (d.end - d.start) / 60 : 0), 0);

  return (
    <Screen title={t('routine')}>
      <Txt style={[s.muted, { lineHeight: 20 }]}>{t('routineIntro')}</Txt>

      <Txt style={rs.section}>{t('routineWeekTitle')}</Txt>
      <View style={rs.week}>
        {DAY_NAMES[lang].map((d, i) => {
          const p = week?.[i];
          return (
            <Pressable key={i} onPress={() => setDay(i)} style={[rs.dayBox, i === day && rs.dayOn]} accessibilityRole="button" accessibilityState={{ selected: i === day }}>
              <Text style={{ color: i === day ? C.gold : C.text, fontSize: 12, fontWeight: '700' }}>{d}</Text>
              <Text style={{ fontSize: 16, marginTop: 2 }}>{p ? PLACE_ICON[p.place] : '·'}</Text>
              <Text style={{ color: C.muted, fontSize: 9.5, marginTop: 1 }} numberOfLines={1}>
                {p ? n(clock12(p.place === 'home' ? p.start : p.leave, lang).replace(/ ?(AM|PM)$/, '')) : ''}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Txt style={rs.section}>{t('routineKindOf', { d: DAY_LONG[lang][day] })}</Txt>
      <View style={rs.chips}>
        <Chip label={t('routineOff')} on={!r} onPress={() => pick(null)} />
        {(['work', 'school', 'home'] as RoutinePlace[]).map((p) => (
          <Chip key={p} label={`${PLACE_ICON[p]} ${l(PLACE_NAMES[p])}`} on={r?.place === p} onPress={() => pick(p)} />
        ))}
      </View>

      {r && (
        <>
          <Txt style={rs.section}>{t('routineDay')}</Txt>
          <Card style={{ gap: 0, paddingVertical: 6 }}>
            {rows.map((row, k) => (
              <Rise key={row.kind === 'time' ? row.key : row.waqt} i={k}>
                {row.kind === 'time' ? (
                  <View style={[rs.row, k > 0 && rs.line]}>
                    <Text style={rs.icon}>{TIME_ICONS[row.key]}</Text>
                    <Text style={rs.name}>{l(TIME_NAMES[row.key](r.place))}</Text>
                    <Step label="−" onPress={() => saveDay(setTime(r, row.key, row.at - STEP))} />
                    <Text style={rs.time}>{n(clock12(row.at, lang))}</Text>
                    <Step label="+" onPress={() => saveDay(setTime(r, row.key, row.at + STEP))} />
                  </View>
                ) : (
                  <View style={[rs.row, rs.prayer, k > 0 && rs.line]}>
                    <Text style={rs.icon}>🕌</Text>
                    <Text style={[rs.name, { color: C.gold }]}>
                      {t('routinePrayerAt', { w: l(WAQT_NAMES[row.waqt]), p: row.waqt === 'fajr' && row.at < r.wake ? t('whereHome') : t(WHERE_KEY[whereAt(r, row.at)]) })}
                    </Text>
                    <Text style={[rs.time, { color: C.gold, minWidth: 0 }]}>{n(clock12(row.at, lang))}</Text>
                  </View>
                )}
              </Rise>
            ))}
          </Card>
          <Pressable onPress={() => saveDay({ ...ROUTINE_PRESETS[r.place] })} style={{ alignSelf: 'center', padding: 8 }}>
            <Text style={{ color: C.muted, fontSize: 13 }}>↺ {t('routineReset')}</Text>
          </Pressable>

          <Txt style={rs.section}>{t('routineCopy', { d: DAY_LONG[lang][day] })}</Txt>
          <View style={rs.chips}>{DAY_NAMES[lang].map((d, i) => (i === day ? null : <Chip key={i} label={d} on={same(week?.[i] ?? null, r)} onPress={() => copyTo(i)} />))}</View>
          <Txt style={[s.muted, { fontSize: 12, lineHeight: 18 }]}>{t('routineCopyHint')}</Txt>
        </>
      )}
      {workHours > 0 && <Txt style={[s.muted, { fontSize: 12.5, lineHeight: 18 }]}>{t('routineWeek', { h: n(Math.round(workHours * 10) / 10) })}</Txt>}
      <Txt style={[s.muted, { fontSize: 12, lineHeight: 18 }]}>{t('routineHint')}</Txt>
    </Screen>
  );
}

const same = (a: DayPlan | null, b: DayPlan | null) => !!a && !!b && (Object.keys(b) as (keyof DayPlan)[]).every((k) => a[k] === b[k]);

const DAY_LONG: Record<'en' | 'bn' | 'ar', string[]> = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  bn: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
};

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[rs.chip, on && rs.chipOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
      <Text style={{ color: on ? C.gold : C.text, fontSize: 13.5 }}>{label}</Text>
    </Pressable>
  );
}

function Step({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} style={({ pressed }) => [rs.step, pressed && { opacity: 0.6 }]} accessibilityRole="button">
      <Text style={{ color: C.gold, fontSize: 18, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

const rs = StyleSheet.create({
  section: { fontWeight: '700', marginTop: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  week: { flexDirection: 'row', gap: 5 },
  dayBox: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  dayOn: { borderColor: C.gold, backgroundColor: '#2a2414' },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  chipOn: { borderColor: C.gold, backgroundColor: '#2a2414' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  prayer: { backgroundColor: '#1f1c12', marginHorizontal: -12, paddingHorizontal: 12 },
  icon: { fontSize: 18, width: 26, textAlign: 'center' },
  name: { flex: 1, color: C.text, fontSize: 14 },
  time: { color: C.text, fontSize: 15, fontWeight: '700', minWidth: 84, textAlign: 'center' },
  step: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
});
