import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SceneArt } from '@/components/SceneArt';
import { StoryFilm } from '@/components/StoryFilm';
import { Button, C, DuaBlock, Txt } from '@/components/ui';
import type { Choice } from '@/content/choices';
import { buildDayStory, OCCASION_NAMES, type Step } from '@/content/occasions';
import { SCENES } from '@/content/scenes';
import { dateKey, fromKey, HIJRI_MONTHS, startOfDay } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

const NO_PICKS: Record<string, string> = {};
const NO_READS: string[] = [];

export default function StoryScreen() {
  const params = useLocalSearchParams<{ date?: string }>();
  const { t, l, n, lang, rtl } = useT();
  const todayKey = dateKey(startOfDay(new Date()));
  const key = params.date ?? todayKey;
  const isToday = key === todayKey;
  const hijriOffset = useApp((x) => x.hijriOffset);
  const readScene = useApp((x) => x.readScene);
  const pickChoice = useApp((x) => x.pickChoice);
  const readList = useApp((x) => x.storyRead[key]) ?? NO_READS;
  const savedPicks = useApp((x) => x.storyPicks?.[key]) ?? NO_PICKS;
  // previews (other days) can be explored, but nothing is saved
  const [previewPicks, setPreviewPicks] = useState<Record<string, string>>({});
  const picks = isToday ? savedPicks : previewPicks;

  const story = useMemo(() => buildDayStory(fromKey(key), hijriOffset, picks), [key, hijriOffset, picks]);
  const isDone = (x: Step) => (x.kind === 'scene' ? readList.includes(x.id) : !!x.picked);
  const [i, setI] = useState(() => {
    if (!isToday) return 0;
    const k = story.steps.findIndex((x) => !isDone(x));
    return k === -1 ? Math.max(0, story.steps.length - 1) : k;
  });
  const [finished, setFinished] = useState(false);
  const step = story.steps[Math.min(i, story.steps.length - 1)];
  const h = story.hijri;

  const readCount = story.scenes.filter((x) => readList.includes(x)).length;
  const progress = story.scenes.length ? (isToday ? readCount : i) / story.scenes.length : 0;

  const next = () => {
    if (i < story.steps.length - 1) setI(i + 1);
    else router.back();
  };

  const onPick = (choiceId: string, optionId: string) => {
    if (isToday) pickChoice(key, choiceId, optionId);
    else setPreviewPicks((p) => ({ ...p, [choiceId]: optionId }));
    setI(i + 1);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000', direction: rtl ? 'rtl' : 'ltr' }}>
      {step.kind === 'scene' ? (
        <SceneStep
          key={`s:${step.id}`}
          sceneId={step.id}
          occasionLine={SCENES[step.id].occasion ? story.occasions.map((o) => l(OCCASION_NAMES[o])).join(' · ') : undefined}
          isRead={readList.includes(step.id)}
          isToday={isToday}
          last={i === story.steps.length - 1}
          finished={finished}
          onAmeen={() => {
            const sc = SCENES[step.id];
            if (isToday && !readList.includes(sc.id)) {
              const done = readScene(key, sc.id, sc.duas, sc.occasion, story.scenes.length);
              if (done) return setFinished(true);
            }
            next();
          }}
        />
      ) : (
        <ChoiceStep key={`c:${step.id}`} choice={step.choice} picked={step.picked} onPick={(o) => (step.picked ? next() : onPick(step.id, o))} />
      )}

      {/* top bar: back, date, progress */}
      <SafeAreaView edges={['top']} style={st.top} pointerEvents="box-none">
        <View style={st.topRow}>
          <Pressable onPress={() => router.back()} hitSlop={14} accessibilityRole="button" accessibilityLabel={t('back')}>
            <Text style={st.back}>{rtl ? '→' : '←'}</Text>
          </Pressable>
          <Text style={st.date}>
            {n(h.day)} {HIJRI_MONTHS[lang][h.month - 1]} · {fromKey(key).toLocaleDateString(lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB', { day: 'numeric', month: 'short' })}
          </Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={st.bar}>
          <View style={[st.barFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
        {!isToday && <Text style={st.preview}>{t('previewOnly')}</Text>}
      </SafeAreaView>
    </View>
  );
}

// ───────────── a scene: the film, then the dua rises ─────────────
function SceneStep({
  sceneId, occasionLine, isRead, isToday, last, finished, onAmeen,
}: { sceneId: string; occasionLine?: string; isRead: boolean; isToday: boolean; last: boolean; finished: boolean; onAmeen: () => void }) {
  const { t, l } = useT();
  const { height: H } = useWindowDimensions();
  // keep clear of the phone's own navigation bar (buttons or gesture line)
  const { bottom: navBar } = useSafeAreaInsets();
  const scene = SCENES[sceneId];
  const [acted, setActed] = useState(false);
  const title = useState(() => new Animated.Value(0))[0];
  const sheet = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    Animated.sequence([
      Animated.delay(300),
      Animated.timing(title, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [title]);
  useEffect(() => {
    if (acted) Animated.spring(sheet, { toValue: 1, friction: 9, tension: 45, useNativeDriver: true }).start();
  }, [acted, sheet]);

  const label = isRead || !isToday ? (last ? t('finish') : t('next')) : t('ameen');

  return (
    <View style={StyleSheet.absoluteFill}>
      <StoryFilm art={scene.art} time={scene.time} act={scene.act} at={scene.at} fx={scene.fx} lifted={acted} onDone={() => setActed(true)} />

      {/* chapter title */}
      <Animated.View
        pointerEvents="none"
        style={[st.chapter, { opacity: title, transform: [{ translateY: title.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}
      >
        {occasionLine && <Text style={st.occasion}>✦ {occasionLine}</Text>}
        <Text style={st.chapterTitle}>{l(scene.title)}</Text>
      </Animated.View>

      {!acted && (
        <Animated.Text style={[st.skip, { opacity: title, bottom: 46 + navBar }]} pointerEvents="none">
          {t('tapToSkip')}
        </Animated.Text>
      )}

      {/* the dua sheet */}
      {acted && (
        <Animated.View
          style={[st.sheet, { maxHeight: H * 0.62, transform: [{ translateY: sheet.interpolate({ inputRange: [0, 1], outputRange: [H * 0.7, 0] }) }] }]}
        >
          <ScrollView contentContainerStyle={{ gap: 14, padding: 20, paddingBottom: 34 + navBar }} showsVerticalScrollIndicator={false}>
            <View style={st.grip} />
            <Txt style={{ fontSize: 15.5, lineHeight: 24, opacity: 0.9 }}>{l(scene.text)}</Txt>
            {scene.duas.map((id) => (
              <View key={id} style={st.duaCard}>
                <DuaBlock id={id} />
              </View>
            ))}
            {finished ? (
              <View style={[st.duaCard, { borderColor: C.green, gap: 12 }]}>
                <Txt style={{ color: C.green, fontSize: 16, fontWeight: '600', textAlign: 'center' }}>🌿 {t('storyDone')}</Txt>
                <Button label={t('garden')} onPress={() => router.replace('/garden')} />
              </View>
            ) : (
              <Button label={label} onPress={onAmeen} />
            )}
            <Txt style={{ color: C.muted, textAlign: 'center', fontSize: 11 }}>{t('reviewNote')}</Txt>
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
}

// ───────────── a choice: the scene waits while you decide ─────────────
function ChoiceStep({ choice, picked, onPick }: { choice: Choice; picked?: string; onPick: (optionId: string) => void }) {
  const { bottom: navBar } = useSafeAreaInsets();
  const { t, l } = useT();
  const [sel, setSel] = useState<string | null>(null);
  const prompt = useState(() => new Animated.Value(0))[0];
  const cards = useState(() => choice.options.map(() => new Animated.Value(0)))[0];
  const chosen = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    Animated.sequence([
      Animated.delay(350),
      Animated.timing(prompt, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.stagger(
        130,
        cards.map((v) => Animated.spring(v, { toValue: 1, friction: 8, tension: 55, useNativeDriver: true })),
      ),
    ]).start();
  }, [prompt, cards]);

  const press = (id: string) => {
    if (sel) return;
    if (picked) return onPick(picked);
    setSel(id);
    Animated.timing(chosen, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => onPick(id));
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <StoryFilm art={choice.art} time={choice.time} act="walk" at={0.5} idle lifted />
      <View style={[st.choiceWrap, { bottom: 36 + navBar }]} pointerEvents="box-none">
        <Animated.View style={{ opacity: prompt, transform: [{ translateY: prompt.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
          <Text style={st.yourChoice}>{t('yourChoice')}</Text>
          <Text style={st.prompt}>{l(choice.prompt)}</Text>
        </Animated.View>
        <View style={{ gap: 12 }}>
          {choice.options.map((o, k) => {
            const isSel = sel === o.id || picked === o.id;
            const dim = !!picked && picked !== o.id;
            const fadeOthers = sel && sel !== o.id ? chosen.interpolate({ inputRange: [0, 1], outputRange: [1, 0.15] }) : 1;
            return (
              <Animated.View
                key={o.id}
                style={{
                  opacity: Animated.multiply(cards[k], fadeOthers),
                  transform: [
                    { translateY: cards[k].interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) },
                    { scale: sel === o.id ? chosen.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.05, 1.02] }) : 1 },
                  ],
                }}
              >
                <Pressable
                  onPress={() => press(o.id)}
                  accessibilityRole="button"
                  accessibilityLabel={l(o.label)}
                  style={[st.card, isSel && st.cardSel, dim && { opacity: 0.45 }]}
                >
                  <View style={st.thumb}>
                    <SceneArt kind={o.art} time={choice.time} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={st.cardTitle}>{l(o.label)}</Text>
                    <Text style={st.cardHint}>{l(o.hint)}</Text>
                  </View>
                  <Text style={[st.chev, isSel && { color: C.gold }]}>{isSel ? '✓' : '›'}</Text>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: 18, gap: 10 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6 },
  back: { color: C.gold, fontSize: 26 },
  date: { color: '#fff', fontSize: 15, fontWeight: '600', letterSpacing: 0.5, opacity: 0.9 },
  bar: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.18)', overflow: 'hidden' },
  barFill: { height: 4, borderRadius: 2, backgroundColor: C.gold },
  preview: { color: '#fff', opacity: 0.7, fontSize: 12, textAlign: 'center' },
  chapter: { position: 'absolute', left: 24, right: 24, top: 118, alignItems: 'center', gap: 6 },
  occasion: { color: C.gold, fontWeight: '600', fontSize: 13 },
  chapterTitle: {
    color: '#fff', fontSize: 30, fontWeight: '700', textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.55)', textShadowRadius: 12, textShadowOffset: { width: 0, height: 2 },
  },
  skip: { position: 'absolute', bottom: 46, left: 0, right: 0, textAlign: 'center', color: '#fff', opacity: 0.7, fontSize: 13 },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(12,16,18,0.94)', borderTopLeftRadius: 26, borderTopRightRadius: 26,
    borderTopWidth: 1, borderColor: 'rgba(232,194,122,0.35)',
  },
  grip: { alignSelf: 'center', width: 42, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)', marginBottom: 2 },
  duaCard: { backgroundColor: 'rgba(31,43,48,0.9)', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: 'rgba(232,194,122,0.25)' },
  choiceWrap: { position: 'absolute', left: 18, right: 18, bottom: 36, gap: 18 },
  yourChoice: { color: C.gold, fontSize: 12, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', textAlign: 'center', marginBottom: 6 },
  prompt: {
    color: '#fff', fontSize: 24, fontWeight: '700', textAlign: 'center', lineHeight: 32,
    textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 10, textShadowOffset: { width: 0, height: 2 },
  },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, paddingEnd: 16,
    backgroundColor: 'rgba(14,19,21,0.82)', borderRadius: 20, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  cardSel: { borderColor: C.gold, backgroundColor: 'rgba(40,32,18,0.86)' },
  thumb: { width: 92, height: 66, borderRadius: 14, overflow: 'hidden' },
  cardTitle: { color: '#fff', fontSize: 17, fontWeight: '700' },
  cardHint: { color: '#cfd8d4', fontSize: 13 },
  chev: { color: '#fff', fontSize: 24, opacity: 0.8 },
});
