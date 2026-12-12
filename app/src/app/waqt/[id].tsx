import * as Haptics from 'expo-haptics';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SourceLinks, Button, C } from '@/components/ui';
import { dua, translit } from '@/content/duas';
import { gameFor } from '@/content/gameDays';
import { segmentAt, totalCount } from '@/content/waqtGames';
import { RunnerScene } from '@/game/RunnerScene';
import { Scene2DView } from '@/game/Scene2DView';
import { useGameAudio } from '@/game/useGameAudio';
import { fromKey } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { slotsFor, slotState, WAQT_NAMES, type WaqtId } from '@/lib/prayer';
import { useTally } from '@/lib/tally';
import { useApp, usePrayerSettings } from '@/lib/store';

/** Deep links can arrive before setup (no location yet): send those to home/onboarding. */
export default function WaqtGameRoute() {
  const settings = usePrayerSettings();
  return settings ? <WaqtGameScreen /> : <Redirect href="/" />;
}

function WaqtGameScreen() {
  const { id, day } = useLocalSearchParams<{ id: WaqtId; day: string }>();
  const { t, l, n, lang } = useT();
  const hijriOffset = useApp((x) => x.hijriOffset);
  // a different world every day of the Hijri month
  const game = useMemo(() => gameFor(id, fromKey(day), hijriOffset), [id, day, hijriOffset]);
  const total = totalCount(game);
  const segCounts = useMemo(() => game.segments.map((g) => g.count), [game]);
  const settings = usePrayerSettings()!;
  const completeWaqt = useApp((x) => x.completeWaqt);
  // played already today? then this is a replay: more dhikr, no second tree
  const [wasDone] = useState(() => !!useApp.getState().history[day]?.[id]);
  const sound = useApp((x) => x.sound);
  const setApp = useApp((x) => x.set);
  const audio = useGameAudio(game.theme, sound);
  const [count, setCount] = useState(0);
  const countTap = useTally();
  const [result, setResult] = useState<'on_time' | 'late' | null>(null);
  const lastTap = useRef(0);
  const bump = useState(() => new Animated.Value(1))[0];
  const burst = useState(() => new Animated.Value(0))[0];
  const hint = useState(() => new Animated.Value(0))[0];
  const panel = useState(() => new Animated.Value(0))[0];
  const { bottom: navBar } = useSafeAreaInsets();
  const [burstText, setBurstText] = useState('');

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(hint, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(hint, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [hint]);

  useEffect(() => {
    if (result) Animated.spring(panel, { toValue: 1, friction: 7, tension: 60, useNativeDriver: true }).start();
  }, [result, panel]);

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
    countTap(segmentAt(game, next - 1).seg.dua);
    const boundary = count > 0 && segmentAt(game, next - 1).seg !== seg;
    audio.step();
    audio.progress(next / total);
    if (boundary) audio.chime();
    const milestone = next % 10 === 0 && next < total;
    bump.setValue(milestone || boundary ? 1.45 : 1.22);
    Animated.spring(bump, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
    if (milestone || boundary) {
      setBurstText(boundary ? '✦' : `+10 ✨`);
      burst.setValue(0);
      Animated.timing(burst, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }
    Haptics.impactAsync(boundary ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (next >= total) {
      const st = slotState(slot, new Date());
      const c = st === 'open' ? 'on_time' : 'late';
      completeWaqt(day, id, c);
      setTimeout(() => audio.complete(), 500);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setTimeout(() => setResult(c), 3600);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {game.scene ? <Scene2DView id={game.scene} count={count} total={total} segments={segCounts} /> : <RunnerScene theme={game.theme} count={count} total={total} />}

      <Pressable style={StyleSheet.absoluteFill} onPress={tap} accessibilityRole="button" accessibilityLabel={`${d.tr} ${count + 1}`}>
        <SafeAreaView style={{ flex: 1 }} pointerEvents="none">
          <Text style={st.waqt}>
            {l(WAQT_NAMES[id]).toUpperCase()} · {l(game.world)}
          </Text>
          <View style={st.card}>
            <Text style={st.arabic}>{d.ar}</Text>
            <Text style={st.tr}>{translit(d, lang)}</Text>
            {lang !== 'ar' && <Text style={st.meaning}>{lang === 'bn' ? d.bn : d.en}</Text>}
            <Text style={st.src}>{d.source}</Text>
          </View>
          <View style={st.scoreRow}>
            <Animated.View style={[st.badge, { transform: [{ scale: bump }] }]}>
              <Text style={st.badgeNum}>{n(shown.inSeg + 1)}</Text>
              <Text style={st.badgeOf}>/ {n(seg.count)}</Text>
            </Animated.View>
            <Animated.Text
              style={[
                st.burst,
                { opacity: burst.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }) },
                {
                  transform: [
                    { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, -46] }) },
                    { scale: burst.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.6, 1.15, 1] }) },
                  ],
                },
              ]}
            >
              {burstText}
            </Animated.Text>
          </View>
          <View style={st.bar}>
            <View style={[st.fill, { width: `${(count / total) * 100}%` }]} />
            {Array.from({ length: 9 }, (_, k) => (
              <View key={k} style={[st.tick, { left: `${(k + 1) * 10}%` }, count >= ((k + 1) * total) / 10 && st.tickOn]} />
            ))}
          </View>
          <View style={{ flex: 1 }} />
          {count === 0 && (
            <Animated.View
              style={[
                st.hintWrap,
                {
                  opacity: hint.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
                  transform: [{ translateY: hint.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }],
                },
              ]}
            >
              <Text style={st.hintHand}>👆</Text>
              <Text style={st.hint}>{t('tapToStep')}</Text>
            </Animated.View>
          )}
        </SafeAreaView>
      </Pressable>

      <SafeAreaView style={st.mute} pointerEvents="box-none">
        <Pressable onPress={() => setApp({ sound: !sound })} hitSlop={14} accessibilityLabel={t(sound ? 'soundOff' : 'soundOn')}>
          <Text style={st.icon}>{sound ? '🔊' : '🔇'}</Text>
        </Pressable>
      </SafeAreaView>

      <SafeAreaView style={st.close} pointerEvents="box-none">
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={14} accessibilityLabel={t('back')}>
          <Text style={[st.icon, { fontSize: 24 }]}>×</Text>
        </Pressable>
      </SafeAreaView>

      {result && (
        <View style={st.overlay}>
          <Animated.View
            style={[st.panel, { marginBottom: 40 + navBar, opacity: panel, transform: [{ translateY: panel.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }) }] }]}
          >
            <Text style={{ fontSize: 40, textAlign: 'center' }}>{wasDone ? '📿' : result === 'on_time' ? '🌳' : '🌼'}</Text>
            <Text style={st.doneTitle}>{t('complete')}</Text>
            <Text style={st.doneText}>{wasDone ? t('replayDone') : result === 'on_time' ? t('plantedTree') : t('plantedFlower')}</Text>
            {/* where today's dhikr comes from, to read at the source */}
            {game.segments.map((g) => (
              <SourceLinks key={g.dua} source={dua(g.dua).source} arabic={dua(g.dua).ar} />
            ))}
            <Button label={t('finish')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const shadow = { textShadowColor: 'rgba(0,0,0,0.65)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } };
const st = StyleSheet.create({
  // a dark pill behind text drawn over the picture, so it reads on bright skies and dark nights alike
  waqt: {
    color: C.gold,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
    textAlign: 'center',
    marginTop: 14,
    maxWidth: '78%',
    backgroundColor: 'rgba(12,14,20,0.62)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  card: {
    marginHorizontal: 22,
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: 'rgba(8,10,14,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(243,223,176,0.35)',
    alignItems: 'center',
    gap: 2,
  },
  arabic: { color: '#fff', fontSize: 38, lineHeight: 66, textAlign: 'center', writingDirection: 'rtl', ...shadow },
  tr: { color: '#fff', fontSize: 17, fontWeight: '700', ...shadow },
  meaning: { color: '#fff', fontSize: 13, opacity: 0.88, textAlign: 'center', ...shadow },
  src: { color: '#f3dfb0', fontSize: 10.5, opacity: 0.85, marginTop: 2, ...shadow },
  scoreRow: { alignItems: 'center', marginTop: -14 },
  badge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    paddingHorizontal: 18,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#f3dfb0',
    borderWidth: 2,
    borderColor: '#fff6dc',
    shadowColor: '#f3c56b',
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
  },
  badgeNum: { color: '#2a1c08', fontSize: 30, fontWeight: '800' },
  badgeOf: { color: '#5a4320', fontSize: 15, fontWeight: '700' },
  burst: { position: 'absolute', top: -6, color: '#ffe9a8', fontSize: 22, fontWeight: '800', ...shadow },
  bar: { alignSelf: 'center', width: '68%', height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.22)', marginTop: 10, overflow: 'hidden' },
  fill: { height: 7, borderRadius: 4, backgroundColor: '#f3dfb0' },
  tick: { position: 'absolute', top: 1, width: 2, height: 5, marginLeft: -1, backgroundColor: 'rgba(255,255,255,0.35)' },
  tickOn: { backgroundColor: 'rgba(90,60,20,0.55)' },
  hintWrap: { alignItems: 'center', marginBottom: 36, gap: 2 },
  hintHand: { fontSize: 28 },
  hint: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    backgroundColor: 'rgba(12,14,20,0.62)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  icon: { color: '#fff', fontSize: 18, width: 38, height: 38, lineHeight: 38, textAlign: 'center', borderRadius: 19, overflow: 'hidden', backgroundColor: 'rgba(12,14,20,0.55)' },
  close: { position: 'absolute', top: 0, right: 0, padding: 14 },
  mute: { position: 'absolute', top: 0, left: 0, padding: 14 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  panel: { backgroundColor: C.card, margin: 16, marginBottom: 40, borderRadius: 22, padding: 22, gap: 12, borderWidth: 1, borderColor: 'rgba(243,223,176,0.3)' },
  doneTitle: { color: C.gold, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  doneText: { color: C.text, fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
