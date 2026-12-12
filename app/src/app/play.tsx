import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, C, SourceLinks } from '@/components/ui';
import { dua, translit } from '@/content/duas';
import { ROADS, SCENES_2D, type Dest } from '@/game/scenes2d';
import { sceneSuits, waqtByHour } from '@/content/gameDays';
import { Scene2DView } from '@/game/Scene2DView';
import { useGameAudio } from '@/game/useGameAudio';
import { useT, type L10n } from '@/lib/i18n';
import { useTally } from '@/lib/tally';
import { useApp } from '@/lib/store';

/** say each dua three times: the Prophet ﷺ, when he made dua, made it three times (Muslim 1794) */
const TIMES = 3;

/** what you hear on arriving, after a story walk */
const ARRIVE: Record<Dest, L10n> = {
  work: {
    en: 'You reached work. May Allah put barakah in every hour of it and make your earning halal and good.',
    bn: 'কাজে পৌঁছে গেলেন। আল্লাহ এর প্রতিটি ঘণ্টায় বরকত দিন, আপনার উপার্জন হালাল ও উত্তম করুন।',
    ar: 'وصلتَ إلى العمل. بارك الله في كل ساعة منه وجعل كسبك حلالًا طيبًا.',
  },
  school: {
    en: 'You reached school. May Allah increase you in knowledge that benefits you and others.',
    bn: 'স্কুলে পৌঁছে গেলেন। আল্লাহ আপনাকে এমন জ্ঞান বাড়িয়ে দিন যা আপনার ও অন্যদের উপকারে আসে।',
    ar: 'وصلتَ إلى المدرسة. زادك الله علمًا ينفعك وينفع غيرك.',
  },
  masjid: {
    en: 'You reached the masjid. Step in with your right foot — you are a guest in the house of Allah.',
    bn: 'মসজিদে পৌঁছে গেলেন। ডান পা দিয়ে প্রবেশ করুন — আপনি আল্লাহর ঘরের মেহমান।',
    ar: 'وصلتَ إلى المسجد. ادخل برجلك اليمنى — أنت ضيف في بيت الله.',
  },
  market: {
    en: 'You reached the market. Buy and sell honestly, and keep Allah in mind where people forget Him.',
    bn: 'বাজারে পৌঁছে গেলেন। সততার সাথে কেনাবেচা করুন, আর যেখানে মানুষ ভুলে যায় সেখানে আল্লাহকে স্মরণ রাখুন।',
    ar: 'وصلتَ إلى السوق. بِع واشترِ بصدق، واذكر الله حيث يغفل الناس.',
  },
  home: {
    en: 'You are home. Say salam as you step in — to your family, or to the house if it is empty.',
    bn: 'ঘরে ফিরলেন। প্রবেশের সময় সালাম দিন — পরিবারকে, আর ঘর খালি থাকলে ঘরকেই।',
    ar: 'وصلتَ إلى البيت. سلّم إذا دخلت — على أهلك، أو على البيت إن كان خاليًا.',
  },
  hospital: {
    en: 'You reached your friend. Sit with them a while, make dua for them, and leave them hopeful.',
    bn: 'বন্ধুর কাছে পৌঁছে গেলেন। কিছুক্ষণ পাশে বসুন, তার জন্য দোয়া করুন, আর আশা দিয়ে আসুন।',
    ar: 'وصلتَ إلى صاحبك. اجلس معه قليلًا وادعُ له واتركه متفائلًا.',
  },
  relatives: {
    en: 'You reached your relatives. Keeping these ties is worship — enjoy the evening together.',
    bn: 'আত্মীয়ের বাড়ি পৌঁছে গেলেন। এই সম্পর্ক রক্ষা করাও ইবাদত — একসাথে সন্ধ্যাটা উপভোগ করুন।',
    ar: 'وصلتَ إلى أقاربك. صلة الرحم عبادة — استمتعوا بالمساء معًا.',
  },
  park: {
    en: 'You reached the park. Look around slowly — everything here is a sign of its Maker.',
    bn: 'পার্কে পৌঁছে গেলেন। ধীরে চারপাশে দেখুন — এখানের সবকিছুই তার স্রষ্টার নিদর্শন।',
    ar: 'وصلتَ إلى الحديقة. تأمّل ما حولك — كل شيء هنا آية لخالقه.',
  },
  stop: {
    en: 'You are out the door, in the care of Allah. The day is ahead of you.',
    bn: 'ঘর থেকে বের হলেন, আল্লাহর হেফাজতে। দিনটা আপনার সামনে।',
    ar: 'خرجتَ في حفظ الله. اليوم أمامك.',
  },
  trip: {
    en: 'You arrived safely. Alhamdulillah for the road and for reaching its end.',
    bn: 'নিরাপদে পৌঁছে গেলেন। পথের জন্য ও গন্তব্যে পৌঁছানোর জন্য আলহামদুলিল্লাহ।',
    ar: 'وصلتَ بسلام. الحمد لله على الطريق وعلى بلوغ نهايته.',
  },
};

const hash = (s: string) => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003;
  return h;
};

/**
 * Play a set of duas (a feeling's duas, or today's): one of the flat scenes grows with every
 * time you say one. `ids` is a comma list, `key` keeps the scene the same for the day, and
 * `today=1` ticks them off in Today's duas when finished.
 */
export default function PlayScreen() {
  const { ids, title, key, today, scene: only } = useLocalSearchParams<{ ids: string; title?: string; key?: string; today?: string; scene?: string }>();
  const { t, l, n, lang } = useT();
  // "id" is a dua said three times; "id:33" is a dhikr counted that many times
  const items = useMemo(
    () =>
      (ids ?? '')
        .split(',')
        .filter(Boolean)
        .map((x) => {
          const [id, c] = x.split(':');
          return { id, count: Math.max(1, Number(c) || TIMES) };
        }),
    [ids],
  );
  const list = useMemo(() => items.map((x) => x.id), [items]);
  const dhikrMode = items.some((x) => x.count !== TIMES);
  const [round, setRound] = useState(0);
  // a story walk keeps its own scene (and its arrival); otherwise a scene for the day, new on replay
  const road = round === 0 ? ROADS.find((x) => x.id === only) : undefined;
  const scene = useMemo(() => {
    if (road) return road;
    const pinned = SCENES_2D.find((x) => x.id === only && round === 0);
    if (pinned) return pinned;
    // a picture that fits the hour: dawn in the morning, daylight by day, the night sky at night
    const fit = SCENES_2D.filter((x) => sceneSuits(x.id, waqtByHour(new Date())));
    const list = fit.length ? fit : SCENES_2D;
    return list[(hash(`${key ?? ids}:${new Date().toDateString()}`) + round * 7) % list.length];
  }, [road, only, key, ids, round]);
  const arrival = road ? ARRIVE[road.id.slice(3) as Dest] : undefined;
  const segments = useMemo(() => items.map((x) => x.count), [items]);
  const total = segments.reduce((a, b) => a + b, 0);
  const sound = useApp((x) => x.sound);
  const setApp = useApp((x) => x.set);
  const recite = useApp((x) => x.recite);
  const audio = useGameAudio(scene.audio, sound);
  const [count, setCount] = useState(0);
  const countTap = useTally();
  const [done, setDone] = useState(false);
  const lastTap = useRef(0);
  const bump = useState(() => new Animated.Value(1))[0];
  const panel = useState(() => new Animated.Value(0))[0];
  const swap = useState(() => new Animated.Value(1))[0];
  const { bottom: navBar } = useSafeAreaInsets();

  // which dua is on the card: the one just said, or the next one once its three are done
  let k = 0;
  let start = 0;
  while (k < segments.length - 1 && count >= start + segments[k]) start += segments[k++];
  const said = count - start;
  const segCount = segments[k] ?? TIMES;
  const d = list.length ? dua(list[k]) : null;

  useEffect(() => {
    if (done) Animated.spring(panel, { toValue: 1, friction: 7, tension: 60, useNativeDriver: true }).start();
  }, [done, panel]);

  // a new dua slides in
  useEffect(() => {
    swap.setValue(0);
    Animated.timing(swap, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [k, swap]);

  if (!d) return null;

  const tap = () => {
    if (done || count >= total) return;
    const now = Date.now();
    if (now - lastTap.current < 120) return;
    lastTap.current = now;
    const next = count + 1;
    setCount(next);
    if (dhikrMode) countTap(list[k]); // dhikr only, not duas read three times
    const boundary = segments.slice(0, k + 1).reduce((a, b) => a + b, 0) === next && next < total;
    audio.step();
    audio.progress(next / total);
    if (boundary) audio.chime();
    bump.setValue(boundary ? 1.4 : 1.2);
    Animated.spring(bump, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
    Haptics.impactAsync(boundary ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (next >= total) {
      if (today === '1') list.forEach((id) => recite(id, true));
      setTimeout(() => audio.complete(), 400);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setTimeout(() => setDone(true), 2200);
    }
  };

  const again = () => {
    panel.setValue(0);
    setDone(false);
    setCount(0);
    setRound((r) => r + 1);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Scene2DView key={scene.id + round} id={scene.id} count={count} total={total} segments={segments} />

      <Pressable style={StyleSheet.absoluteFill} onPress={tap} accessibilityRole="button" accessibilityLabel={`${d.tr} ${said + 1}`}>
        <SafeAreaView style={{ flex: 1 }} pointerEvents="none">
          <Text style={st.top}>{(title ? `${title} · ` : '') + l(scene.name)}</Text>
          <Animated.View style={[st.card, { opacity: swap, transform: [{ translateY: swap.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>
            {list.length > 1 && <Text style={st.which}>{t(dhikrMode ? 'playDhikrOf' : 'playDuaOf', { a: n(k + 1), b: n(list.length) })}</Text>}
            <Text style={[st.arabic, d.ar.length > 90 && { fontSize: 22, lineHeight: 40 }]}>{d.ar}</Text>
            <Text style={[st.tr, d.ar.length > 90 && { fontSize: 13 }]}>{translit(d, lang)}</Text>
            {lang !== 'ar' && <Text style={[st.meaning, d.ar.length > 90 && { fontSize: 12 }]}>{lang === 'bn' ? d.bn : d.en}</Text>}
            <Text style={st.src}>{d.source}</Text>
          </Animated.View>
          <View style={{ alignItems: 'center', marginTop: -14 }}>
            <Animated.View style={[st.badge, { transform: [{ scale: bump }] }]}>
              <Text style={st.badgeNum}>{n(Math.min(said, segCount))}</Text>
              <Text style={st.badgeOf}>/ {n(segCount)}</Text>
            </Animated.View>
          </View>
          <View style={st.bar}>
            <View style={[st.fill, { width: `${(count / total) * 100}%` }]} />
          </View>
          <View style={{ flex: 1 }} />
          {count === 0 && <Text style={st.hint}>{t(dhikrMode ? 'tapToStep' : 'playHint')}</Text>}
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

      {done && (
        <View style={st.overlay}>
          <Animated.View
            style={[st.panel, { marginBottom: 40 + navBar, opacity: panel, transform: [{ translateY: panel.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }) }] }]}
          >
            <ScrollView contentContainerStyle={{ gap: 12 }} style={{ maxHeight: 560 }}>
              <Text style={{ fontSize: 40, textAlign: 'center' }}>{arrival ? '✨' : '🤲'}</Text>
              <Text style={st.doneTitle}>{arrival ? l(road!.name) : t('playDone')}</Text>
              {arrival && <Text style={[st.doneText, { color: '#f3dfb0' }]}>{l(arrival)}</Text>}
              {!dhikrMode && <Text style={st.doneText}>{t(today === '1' ? 'playDoneToday' : list.length === 1 ? 'playDoneOne' : 'playDoneText', { n: n(list.length) })}</Text>}
              {dhikrMode && !arrival && <Text style={st.doneText}>{t('playDhikrDone', { n: n(total) })}</Text>}
              {list.map((id) => (
                <SourceLinks key={id} source={dua(id).source} arabic={dua(id).ar} />
              ))}
              {!dhikrMode && (
                <>
                  <Text style={[st.doneText, { fontSize: 12, opacity: 0.7 }]}>{t('playWhy3')}</Text>
                  <SourceLinks source="Sahih Muslim 1794" />
                </>
              )}
              <Button label={t('playNewScene')} onPress={again} />
              <Button label={t('finish')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
            </ScrollView>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const shadow = { textShadowColor: 'rgba(0,0,0,0.65)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } };
const st = StyleSheet.create({
  // a dark pill behind text drawn over the picture, so it reads on bright skies and dark nights alike
  top: {
    color: C.gold,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
    textAlign: 'center',
    marginTop: 14,
    maxWidth: '74%',
    backgroundColor: 'rgba(12,14,20,0.62)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  card: {
    marginHorizontal: 18,
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: 'rgba(8,10,14,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(243,223,176,0.35)',
    alignItems: 'center',
    gap: 3,
  },
  which: { color: '#f3dfb0', fontSize: 11, fontWeight: '700', letterSpacing: 1, opacity: 0.9 },
  arabic: { color: '#fff', fontSize: 28, lineHeight: 50, textAlign: 'center', writingDirection: 'rtl', ...shadow },
  tr: { color: '#fff', fontSize: 15, fontWeight: '700', textAlign: 'center', ...shadow },
  meaning: { color: '#fff', fontSize: 13, opacity: 0.9, textAlign: 'center', ...shadow },
  src: { color: '#f3dfb0', fontSize: 10.5, opacity: 0.85, marginTop: 2, marginBottom: 10, ...shadow },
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
    elevation: 8,
  },
  badgeNum: { color: '#2a1c08', fontSize: 28, fontWeight: '800' },
  badgeOf: { color: '#5a4320', fontSize: 15, fontWeight: '700' },
  bar: { alignSelf: 'center', width: '68%', height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.22)', marginTop: 10, overflow: 'hidden' },
  fill: { height: 7, borderRadius: 4, backgroundColor: '#f3dfb0' },
  hint: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 40,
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
  panel: { backgroundColor: C.card, margin: 16, borderRadius: 22, padding: 22, borderWidth: 1, borderColor: 'rgba(243,223,176,0.3)' },
  doneTitle: { color: C.gold, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  doneText: { color: C.text, fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
