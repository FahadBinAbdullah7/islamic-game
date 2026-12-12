import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C, Card, Rise, Screen, Txt, s } from '@/components/ui';
import { whereAt } from '@/content/occasions';
import { fullRoutine, PLACE_NAMES, ROUTINE_PRESETS, setTime, TIME_ICONS, TIME_NAMES, timesFor, type Routine, type RoutinePlace, type RoutineTime } from '@/content/routine';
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

/** The whole usual day on one page: the times you set, with the five prayers where they fall. */
export default function RoutineScreen() {
  const { t, l, n, lang } = useT();
  const saved = useApp((x) => x.routine);
  const set = useApp((x) => x.set);
  const prayer = usePrayerSettings();
  const r = fullRoutine(saved);
  const save = (x: Routine | null) => set({ routine: x });
  const pick = (place: RoutinePlace | null) => {
    if (!place) return save(null);
    if (r?.place === place) return;
    save({ ...ROUTINE_PRESETS[place], days: r?.days ?? [0, 1, 2, 3, 4] });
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

  return (
    <Screen title={t('routine')}>
      <Txt style={[s.muted, { lineHeight: 20 }]}>{t('routineIntro')}</Txt>

      <Txt style={rs.section}>{t('routineKind')}</Txt>
      <View style={rs.chips}>
        <Chip label={t('routineOff')} on={!r} onPress={() => pick(null)} />
        {(['work', 'school', 'home'] as RoutinePlace[]).map((p) => (
          <Chip key={p} label={l(PLACE_NAMES[p])} on={r?.place === p} onPress={() => pick(p)} />
        ))}
      </View>

      {r && (
        <>
          <Txt style={rs.section}>{t('routineDays')}</Txt>
          <View style={rs.chips}>
            {DAY_NAMES[lang].map((d, i) => (
              <Chip key={i} label={d} on={r.days.includes(i)} onPress={() => save({ ...r, days: r.days.includes(i) ? r.days.filter((x) => x !== i) : [...r.days, i].sort() })} />
            ))}
          </View>

          <Txt style={rs.section}>{t('routineDay')}</Txt>
          <Card style={{ gap: 0, paddingVertical: 6 }}>
            {rows.map((row, k) => (
              <Rise key={row.kind === 'time' ? row.key : row.waqt} i={k}>
                {row.kind === 'time' ? (
                  <View style={[rs.row, k > 0 && rs.line]}>
                    <Text style={rs.icon}>{TIME_ICONS[row.key]}</Text>
                    <Text style={rs.name}>{l(TIME_NAMES[row.key](r.place))}</Text>
                    <Step label="−" onPress={() => save(setTime(r, row.key, row.at - STEP))} />
                    <Text style={rs.time}>{n(clock12(row.at, lang))}</Text>
                    <Step label="+" onPress={() => save(setTime(r, row.key, row.at + STEP))} />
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
          <Pressable onPress={() => save({ ...ROUTINE_PRESETS[r.place], days: r.days })} style={{ alignSelf: 'center', padding: 8 }}>
            <Text style={{ color: C.muted, fontSize: 13 }}>↺ {t('routineReset')}</Text>
          </Pressable>
          {r.place !== 'home' && (
            <Txt style={[s.muted, { fontSize: 12.5, lineHeight: 18 }]}>{t('routineWeek', { h: n(Math.round(((r.end - r.start) / 60) * r.days.length * 10) / 10) })}</Txt>
          )}
        </>
      )}
      <Txt style={[s.muted, { fontSize: 12, lineHeight: 18 }]}>{t('routineHint')}</Txt>
    </Screen>
  );
}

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
