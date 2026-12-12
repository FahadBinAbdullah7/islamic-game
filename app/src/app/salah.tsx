import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { C, Screen, Txt, s } from '@/components/ui';
import { dua, translit } from '@/content/duas';
import { gameFor, type DayGame } from '@/content/gameDays';
import { dateKey, fromKey } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { computeStreak, currentPrayerDay, fmtDuration, fmtTime, slotsFor, slotState, WAQT_NAMES, type SlotState, type WaqtId } from '@/lib/prayer';
import { useApp, usePrayerSettings } from '@/lib/store';

function useNow(ms = 30_000) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** the five prayers of the day: the one that matters now as a big card, and all five below */
export default function SalahScreen() {
  const { t, l, n, lang } = useT();
  const settings = usePrayerSettings();
  const history = useApp((x) => x.history);
  const hijriOffset = useApp((x) => x.hijriOffset);
  const now = useNow();
  const pKey = settings ? dateKey(currentPrayerDay(now, settings)) : '';
  const slots = useMemo(() => (settings ? slotsFor(fromKey(pKey), settings) : []), [pKey, settings]);
  const streak = useMemo(() => (settings ? computeStreak(history, now, settings) : 0), [history, now, settings]);
  if (!settings) return <Screen title={t('segSalah')}>{null}</Screen>;

  const states = slots.map((slot) => ({ slot, st: slotState(slot, now), done: history[pKey]?.[slot.waqt] }));
  const focus = states.find((x) => !x.done && x.st === 'open') ?? states.find((x) => !x.done && x.st === 'locked') ?? states.find((x) => !x.done);
  const open = (w: WaqtId) => router.push({ pathname: '/waqt/[id]', params: { id: w, day: pKey } });
  const doneCount = states.filter((x) => x.done).length;

  return (
    <Screen title={t('segSalah')}>
      <Txt style={[s.muted, { lineHeight: 20 }]}>{t('salahIntro')}</Txt>
      {focus ? (
        <HeroPrayer
          waqt={focus.slot.waqt}
          st={focus.st}
          start={focus.slot.start}
          now={now}
          game={gameFor(focus.slot.waqt, fromKey(pKey), hijriOffset)}
          onPlay={() => open(focus.slot.waqt)}
        />
      ) : (
        <View style={[ss.hero, { backgroundColor: '#17301f', borderColor: C.green }]}>
          <Txt style={[ss.heroTitle, { color: C.green }]}>✓ {t('allDone')}</Txt>
          <Txt style={ss.heroHow}>{t('allDoneSub')}</Txt>
          <Txt style={ss.heroHow}>{t('replayHint')}</Txt>
        </View>
      )}

      <Txt style={ss.section}>{t('todayPrayers')}</Txt>
      <View style={{ gap: 8 }}>
        {states.map(({ slot, st, done }) => {
          const playable = st !== 'locked';
          const color = done === 'on_time' ? C.green : done === 'late' ? C.amber : st === 'open' ? C.gold : st === 'missed' ? C.amber : C.muted;
          const icon = done ? '✓' : st === 'locked' ? '🔒' : st === 'open' ? '▶' : '!';
          const game = gameFor(slot.waqt, fromKey(pKey), hijriOffset);
          return (
            <Pressable
              key={slot.waqt}
              onPress={playable ? () => open(slot.waqt) : undefined}
              style={({ pressed }) => [
                ss.row,
                st === 'open' && !done && { borderColor: C.gold, backgroundColor: '#241f14' },
                done && { borderColor: '#2f4a33' },
                pressed && playable && { opacity: 0.8 },
              ]}
            >
              <View style={[ss.badge, { borderColor: color }]}>
                <Text style={{ color, fontSize: 15, fontWeight: '800' }}>{icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={ss.rowName}>
                  {l(WAQT_NAMES[slot.waqt])} <Text style={ss.rowTime}>· {n(fmtTime(slot.start, lang))}</Text>
                </Text>
                <Text style={ss.rowSub} numberOfLines={1}>
                  📿 {l(game.world)}
                </Text>
              </View>
              <Text style={[ss.rowAct, { color: done || st === 'locked' ? C.muted : C.gold }]}>{done ? `↻ ${t('playAgain')}` : st === 'locked' ? '' : `▶ ${t('startShort')}`}</Text>
            </Pressable>
          );
        })}
      </View>
      <Txt style={[s.muted, { textAlign: 'center', fontSize: 12.5 }]}>
        {t('salahDone', { a: n(doneCount), b: n(5) })}
        {streak > 0 ? ` · 🕌 ${t('waqtStreak', { n: n(streak) })}` : ''}
      </Txt>
    </Screen>
  );
}

function HeroPrayer({ waqt, st, start, now, game, onPlay }: { waqt: WaqtId; st: SlotState; start: Date; now: Date; game: DayGame; onPlay: () => void }) {
  const { t, l, n, lang } = useT();
  const total = game.segments.reduce((a, x) => a + x.count, 0);
  const names = game.segments.map((x) => translit(dua(x.dua), lang)).join(' · ');
  const label = st === 'open' ? t('nowPrayer') : st === 'locked' ? `${t('nextPrayer')} · ${t('opensIn', { t: fmtDuration(start.getTime() - now.getTime()) })}` : t('missedPrayer');
  return (
    <Pressable onPress={st === 'locked' ? undefined : onPlay} style={({ pressed }) => [ss.hero, pressed && st !== 'locked' && { opacity: 0.92 }]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
          <Defs>
            <LinearGradient id="hero" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={game.theme.skyFrom} />
              <Stop offset="1" stopColor={game.theme.skyTo} stopOpacity={0.85} />
            </LinearGradient>
            <LinearGradient id="heroShade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#000" stopOpacity={0.15} />
              <Stop offset="1" stopColor="#000" stopOpacity={0.55} />
            </LinearGradient>
          </Defs>
          <Rect width={100} height={100} fill="url(#hero)" />
          <Rect width={100} height={100} fill="url(#heroShade)" />
        </Svg>
      </View>
      <Text style={ss.heroLabel}>
        {label.toUpperCase()} · {l(WAQT_NAMES[waqt])} {n(fmtTime(start, lang))}
      </Text>
      <Txt style={ss.heroTitle}>📿 {l(game.world)}</Txt>
      <Txt style={[ss.heroHow, { fontWeight: '700' }]}>{t('heroGame', { w: l(WAQT_NAMES[waqt]) })}</Txt>
      <Txt style={ss.heroHow}>{t('howToPlay', { d: names, n: n(total) })}</Txt>
      {st !== 'locked' ? (
        <View style={ss.playBtn}>
          <Text style={ss.playTxt}>▶ {st === 'open' ? t('playNow') : t('playLate')}</Text>
        </View>
      ) : (
        <View style={[ss.playBtn, { backgroundColor: '#ffffff22' }]}>
          <Text style={[ss.playTxt, { color: '#fff' }]}>🔒 {t('opensIn', { t: fmtDuration(start.getTime() - now.getTime()) })}</Text>
        </View>
      )}
    </Pressable>
  );
}

const ss = StyleSheet.create({
  hero: { borderRadius: 22, padding: 18, gap: 6, overflow: 'hidden', borderWidth: 1, borderColor: '#ffffff22', minHeight: 170 },
  heroLabel: { color: '#ffffffcc', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  heroTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  heroHow: { color: '#ffffffdd', fontSize: 14, lineHeight: 20 },
  playBtn: { alignSelf: 'flex-start', backgroundColor: C.gold, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 11, marginTop: 8 },
  playTxt: { color: '#1b1408', fontWeight: '800', fontSize: 15 },
  section: { fontSize: 13, fontWeight: '700', color: C.muted, letterSpacing: 1, marginBottom: -4, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  badge: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  rowName: { color: C.text, fontSize: 15.5, fontWeight: '700' },
  rowTime: { color: C.muted, fontSize: 13, fontWeight: '400' },
  rowSub: { color: C.muted, fontSize: 12, marginTop: 2 },
  rowAct: { fontSize: 12.5, fontWeight: '700' },
});
