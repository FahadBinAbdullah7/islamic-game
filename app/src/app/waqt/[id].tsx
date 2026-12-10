import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, C } from '@/components/ui';
import { dua } from '@/content/duas';
import { segmentAt, totalCount, WAQT_GAMES } from '@/content/waqtGames';
import { RunnerScene } from '@/game/RunnerScene';
import { fromKey } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { slotsFor, slotState, WAQT_NAMES, type WaqtId } from '@/lib/prayer';
import { useApp, usePrayerSettings } from '@/lib/store';

export default function WaqtGameScreen() {
  const { id, day } = useLocalSearchParams<{ id: WaqtId; day: string }>();
  const { t, l, n, lang } = useT();
  const game = WAQT_GAMES[id];
  const total = totalCount(game);
  const settings = usePrayerSettings()!;
  const completeWaqt = useApp((x) => x.completeWaqt);
  const [count, setCount] = useState(0);
  const [result, setResult] = useState<'on_time' | 'late' | null>(null);
  const lastTap = useRef(0);

  const slot = useMemo(() => slotsFor(fromKey(day), settings).find((x) => x.waqt === id)!, [day, id, settings]);
  // show the dhikr just said (count 1 = first tap); before the first tap, show the first one at 0
  const shown = count === 0 ? { seg: game.segments[0], inSeg: -1 } : segmentAt(game, count - 1);
  const seg = shown.seg;
  const d = dua(seg.dua);

  const tap = () => {
    if (result || count >= total) return;
    const nowMs = Date.now();
    if (nowMs - lastTap.current < 90) return; // ignore accidental double taps
    lastTap.current = nowMs;
    const next = count + 1;
    setCount(next);
    const boundary = count > 0 && segmentAt(game, next - 1).seg !== seg;
    Haptics.impactAsync(boundary ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (next >= total) {
      const st = slotState(slot, new Date());
      const c = st === 'open' ? 'on_time' : 'late';
      completeWaqt(day, id, c);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setTimeout(() => setResult(c), 1400);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <RunnerScene theme={game.theme} count={count} total={total} />

      <Pressable style={StyleSheet.absoluteFill} onPress={tap} accessibilityRole="button" accessibilityLabel={`${d.tr} ${count + 1}`}>
        <SafeAreaView style={{ flex: 1 }} pointerEvents="none">
          <View style={st.hud}>
            <Text style={st.waqt}>{l(WAQT_NAMES[id])} · {l(game.title)}</Text>
            <Text style={st.arabic}>{d.ar}</Text>
            <Text style={st.tr}>{d.tr}</Text>
            {lang !== 'ar' && <Text style={st.meaning}>{lang === 'bn' ? d.bn : d.en}</Text>}
            <Text style={st.counter}>{n(shown.inSeg + 1)}<Text style={st.of}> / {n(seg.count)}</Text></Text>
            <View style={st.bar}>
              <View style={[st.fill, { width: `${(count / total) * 100}%` }]} />
            </View>
          </View>
          <View style={{ flex: 1 }} />
          {count === 0 && <Text style={st.hint}>{t('tapToStep')}</Text>}
        </SafeAreaView>
      </Pressable>

      <SafeAreaView style={st.close} pointerEvents="box-none">
        <Pressable onPress={() => router.back()} hitSlop={14} accessibilityLabel={t('back')}>
          <Text style={{ color: '#fff', fontSize: 26, opacity: 0.8 }}>×</Text>
        </Pressable>
      </SafeAreaView>

      {result && (
        <View style={st.overlay}>
          <View style={st.panel}>
            <Text style={{ fontSize: 40, textAlign: 'center' }}>{result === 'on_time' ? '🌳' : '🌼'}</Text>
            <Text style={st.doneTitle}>{t('complete')}</Text>
            <Text style={st.doneText}>{result === 'on_time' ? t('plantedTree') : t('plantedFlower')}</Text>
            <Button label={t('finish')} onPress={() => router.back()} />
          </View>
        </View>
      )}
    </View>
  );
}

const shadow = { textShadowColor: 'rgba(0,0,0,0.65)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } };
const st = StyleSheet.create({
  hud: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 18, gap: 4 },
  waqt: { color: '#fff', opacity: 0.75, fontSize: 13, ...shadow },
  arabic: { color: '#fff', fontSize: 40, lineHeight: 70, textAlign: 'center', writingDirection: 'rtl', ...shadow },
  tr: { color: '#fff', fontSize: 18, fontWeight: '600', ...shadow },
  meaning: { color: '#fff', fontSize: 14, opacity: 0.9, textAlign: 'center', ...shadow },
  counter: { color: '#fff', fontSize: 34, fontWeight: '700', marginTop: 14, ...shadow },
  of: { fontSize: 18, opacity: 0.7, fontWeight: '400' },
  bar: { width: '70%', height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.25)', marginTop: 6 },
  fill: { height: 5, borderRadius: 3, backgroundColor: '#f3dfb0' },
  hint: { color: '#fff', textAlign: 'center', marginBottom: 40, opacity: 0.85, fontSize: 15, ...shadow },
  close: { position: 'absolute', top: 0, right: 0, padding: 18 },
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  panel: { backgroundColor: C.card, margin: 16, marginBottom: 40, borderRadius: 22, padding: 22, gap: 12 },
  doneTitle: { color: C.gold, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  doneText: { color: C.text, fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
