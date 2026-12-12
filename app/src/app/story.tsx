import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SceneArt } from '@/components/SceneArt';
import { StoryFilm } from '@/components/StoryFilm';
import { Button, C, DuaBlock, Txt } from '@/components/ui';
import type { Choice } from '@/content/choices';
import { buildDayStory, OCCASION_NAMES, type DayTimes, type Step } from '@/content/occasions';
import { SCENES, type TimeOfDay } from '@/content/scenes';
import { addDays, dateKey, fromKey, HIJRI_MONTHS, startOfDay } from '@/lib/hijri';
import { named, useT } from '@/lib/i18n';
import { clock12, minutesOf, slotsFor, type WaqtId } from '@/lib/prayer';
import { sceneSuits } from '@/content/gameDays';
import { SCENES_2D } from '@/game/scenes2d';
import { useApp, usePrayerSettings } from '@/lib/store';

const NO_PICKS: Record<string, string> = {};
const NO_READS: string[] = [];

const NO_MOMENTS: string[] = [];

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

  // what the player told us about the day before: it comes back in today's story
  const yesterday = useApp((x) => x.checkins?.[dateKey(addDays(fromKey(key), -1))]) ?? NO_MOMENTS;
  const routine = useApp((x) => x.routine);
  // the day's prayer times, so the routine asks about each prayer when it really comes
  const prayer = usePrayerSettings();
  const dayTimes = useMemo((): DayTimes | undefined => {
    if (!prayer) return undefined;
    const sl = slotsFor(fromKey(key), prayer);
    return Object.fromEntries(sl.map((x) => [x.waqt, minutesOf(x.start)])) as DayTimes;
  }, [prayer, key]);
  const story = useMemo(() => buildDayStory(fromKey(key), hijriOffset, picks, yesterday, routine, dayTimes), [key, hijriOffset, picks, yesterday, routine, dayTimes]);
  // on a routine day every step shows its time: "🕗 8:30 AM"
  // ...and the picture's light matches that time: dawn, morning, day, sunset or night
  const lightAt = (kind: 'scene' | 'choice', id: string): TimeOfDay | undefined => {
    const m = story.clock[`${kind}:${id}`];
    return m === undefined ? undefined : lightOf(m, dayTimes);
  };
  const timeLine = (kind: 'scene' | 'choice', id: string) => {
    const m = story.clock[`${kind}:${id}`];
    return m === undefined ? undefined : `🕗 ${n(clock12(m, lang))}`;
  };
  const plays = useMemo(() => planPlays(story.scenes, story.clock, dayTimes, key), [story, dayTimes, key]);
  const isDone = (x: Step) => (x.kind === 'scene' ? readList.includes(x.id) : !!x.picked);
  const [i, setI] = useState(() => {
    if (!isToday) return 0;
    const k = story.steps.findIndex((x) => !isDone(x));
    return k === -1 ? 0 : k;
  });
  // the end of the day: shown after the last scene, and straight away if today is already lived
  const [ended, setEnded] = useState(() => isToday && story.steps.length > 0 && story.steps.every(isDone));
  const [finished, setFinished] = useState(false);
  const step = story.steps[Math.min(i, story.steps.length - 1)];
  const h = story.hijri;

  const readCount = story.scenes.filter((x) => readList.includes(x)).length;
  const progress = story.scenes.length ? (isToday ? readCount : i) / story.scenes.length : 0;

  const next = () => {
    if (i < story.steps.length - 1) setI(i + 1);
    else setEnded(true);
  };
  const prev = i > 0 ? () => setI(i - 1) : undefined;

  const savedOrPreview = (choiceId: string) => !!(isToday ? savedPicks : previewPicks)[choiceId];
  const onPick = (choiceId: string, optionId: string) => {
    if (isToday) pickChoice(key, choiceId, optionId);
    else setPreviewPicks((p) => ({ ...p, [choiceId]: optionId }));
    setI(i + 1);
  };

  // one film for the whole story: the set changes scene by scene, the 3D figure stays loaded
  const [actedKey, setActedKey] = useState('');
  const sceneKey = step.kind === 'scene' ? `s:${step.id}` : `c:${step.id}`;
  const sc = step.kind === 'scene' ? SCENES[step.id] : null;

  return (
    <View style={{ flex: 1, backgroundColor: '#000', direction: rtl ? 'rtl' : 'ltr' }}>
      {sc ? (
        <StoryFilm
          sceneKey={sceneKey}
          art={sc.art}
          time={lightAt('scene', step.id) ?? sc.time}
          act={sc.act}
          at={sc.at}
          fx={sc.fx}
          lifted={actedKey === sceneKey}
          onDone={() => setActedKey(sceneKey)}
        />
      ) : (
        step.kind === 'choice' && <StoryFilm sceneKey={sceneKey} art={step.choice.art} time={lightAt('choice', step.id) ?? step.choice.time} act="walk" at={0.5} idle lifted />
      )}
      {step.kind === 'scene' ? (
        <SceneStep
          key={`s:${step.id}`}
          sceneId={step.id}
          play={plays[step.id]}
          occasionLine={
            step.mine
              ? t('fromYourDay')
              : timeLine('scene', step.id)
                ? timeLine('scene', step.id)
                : SCENES[step.id].occasion
                  ? story.occasions.map((o) => l(OCCASION_NAMES[o])).join(' · ')
                  : undefined
          }
          acted={actedKey === sceneKey}
          onPrev={prev}
          onEnd={() => setEnded(true)}
          isRead={readList.includes(step.id)}
          isToday={isToday}
          last={i === story.steps.length - 1}
          finished={finished}
          onAmeen={() => {
            const sc = SCENES[step.id];
            if (isToday && !readList.includes(sc.id)) {
              // the last scene of the day completes it, whichever path was taken
              const done = readScene(key, sc.id, sc.duas, sc.occasion, i === story.steps.length - 1 ? 0 : story.scenes.length);
              if (done) return setFinished(true);
            }
            next();
          }}
        />
      ) : (
        <ChoiceStep
          key={`c:${step.id}`}
          choice={step.choice}
          picked={step.picked}
          time={timeLine('choice', step.id)}
          // a pick made by the routine (not by you) can still be changed
          onPick={(o) => (savedOrPreview(step.id) ? next() : onPick(step.id, o))}
        />
      )}

      {ended && (
        <DayEnd
          isToday={isToday}
          duas={story.scenes.reduce((n, id) => n + (readList.includes(id) ? SCENES[id].duas.length : 0), 0)}
          onReplay={() => {
            setEnded(false);
            setActedKey('');
            setI(0);
          }}
        />
      )}

      {/* top bar: back, date, progress */}
      <SafeAreaView edges={['top']} style={st.top} pointerEvents="box-none">
        <View style={st.topRow}>
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={14} accessibilityRole="button" accessibilityLabel={t('back')}>
            <Text style={st.back}>{rtl ? '→' : '←'}</Text>
          </Pressable>
          <Text style={st.date}>
            {n(h.day)} {HIJRI_MONTHS[lang][h.month - 1]} ·{' '}
            {fromKey(key).toLocaleDateString(lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB', { day: 'numeric', month: 'short' })}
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

/**
 * Where the day asks for a decision, the scene you chose can be played: a dhikr counted while
 * the picture grows (trips are a walk to the place). Small moments (waking, washroom…) keep
 * only their dua.
 */
/** the light of a minute of the day, from that day's prayer times (sunrise ≈ Fajr + 80 min) */
function lightOf(m: number, T: DayTimes | undefined): TimeOfDay {
  const fajr = T?.fajr ?? 300;
  const maghrib = T?.maghrib ?? 1080;
  if (m < fajr || m >= maghrib + 45) return 'night';
  if (m < fajr + 80) return 'dawn';
  if (m < 11 * 60) return 'morning';
  if (m < maghrib - 40) return 'day';
  return 'sunset';
}

/**
 * The game a scene offers: its dhikr (the one that fits the moment) and the picture to play it
 * in. 'tasbih' after a prayer is SubhanAllah, Alhamdulillah, Allahu Akbar ten times each
 * (Abu Dawud 5065, Tirmidhi 3410). Story games are short: ten taps, not a hundred.
 */
const SHORT = 10;
const TASBIH = `subhanallah:${SHORT},alhamdulillah:${SHORT},allahuakbar:${SHORT}`;
const POOL = ['subhanallah', 'alhamdulillah', 'allahuakbar', 'tahlil', 'astaghfirullah', 'subhanallahi_wabihamdihi', 'salawat_short'];
const PLAY_OF: Record<string, { dhikr: string; road?: string }> = {
  leave: { dhikr: 'tahlil', road: 'go_stop' },
  dhikr_break: { dhikr: 'subhanallahi_wabihamdihi' },
  salah_now_dhuhr: { dhikr: 'tasbih' },
  jumuah_prayer: { dhikr: 'tasbih', road: 'go_masjid' },
  salah_now_asr: { dhikr: 'tasbih' },
  salah_now_maghrib: { dhikr: 'tasbih' },
  salah_now_isha: { dhikr: 'tasbih' },
  ride: { dhikr: 'allahuakbar', road: 'go_trip' },
  journey: { dhikr: 'allahuakbar', road: 'go_trip' },
  arrive: { dhikr: 'subhanallah', road: 'go_trip' },
  work: { dhikr: 'subhanallahi_wabihamdihi', road: 'go_work' },
  school: { dhikr: 'subhanallah', road: 'go_school' },
  study_home: { dhikr: 'subhanallah' },
  help_home: { dhikr: 'alhamdulillah' },
  market: { dhikr: 'tahlil', road: 'go_market' },
  eid_visit: { dhikr: 'allahuakbar', road: 'go_market' },
  masjid: { dhikr: 'tasbih', road: 'go_masjid' },
  eat: { dhikr: 'alhamdulillah' },
  nap: { dhikr: 'subhanallah' },
  call_parents: { dhikr: 'alhamdulillah' },
  visit_sick: { dhikr: 'astaghfirullah', road: 'go_hospital' },
  park: { dhikr: 'subhanallah', road: 'go_park' },
  friends: { dhikr: 'subhanallahi_wabihamdihi' },
  windstorm: { dhikr: 'astaghfirullah' },
  relatives: { dhikr: 'salawat_short', road: 'go_relatives' },
  evening_walk: { dhikr: 'tasbih', road: 'go_park' },
  protect_evening: { dhikr: 'astaghfirullah' },
  family_time: { dhikr: 'salawat_short' },
  work_end: { dhikr: 'astaghfirullah', road: 'go_home' },
  school_end: { dhikr: 'astaghfirullah', road: 'go_home' },
};
type Play = { ids: string; scene: string };

/** the prayer time a minute of the day falls in (before Fajr is still last night's Isha) */
function waqtAt(m: number, T: DayTimes): WaqtId {
  let w: WaqtId = 'isha';
  for (const x of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as WaqtId[]) if (m >= T[x]) w = x;
  return m < T.fajr ? 'isha' : w;
}
const WAQT_OF_LIGHT: Record<TimeOfDay, WaqtId> = { dawn: 'fajr', morning: 'dhuhr', day: 'asr', sunset: 'maghrib', night: 'isha' };

/**
 * The day's games, planned together so none repeats: each dhikr is played once a day (the
 * prayers' tasbih aside), and each picture once, chosen to fit the time it happens.
 */
function planPlays(sceneIds: string[], clock: Record<string, number>, T: DayTimes | undefined, seedKey: string): Record<string, Play> {
  const seed = [...seedKey].reduce((a, c) => a + c.charCodeAt(0), 0);
  const usedDhikr = new Set<string>();
  const usedArt = new Set<string>();
  const out: Record<string, Play> = {};
  for (const id of sceneIds) {
    const pref = PLAY_OF[id];
    if (!pref) continue;
    let ids = TASBIH;
    if (pref.dhikr !== 'tasbih') {
      const rot = POOL.map((_, k) => POOL[(k + seed) % POOL.length]);
      const d = usedDhikr.has(pref.dhikr) ? rot.find((x) => !usedDhikr.has(x)) : pref.dhikr;
      if (!d) continue; // every dhikr already played today
      usedDhikr.add(d);
      ids = `${d}:${SHORT}`;
    }
    const m = clock[`scene:${id}`];
    const w = m !== undefined && T ? waqtAt(m, T) : WAQT_OF_LIGHT[SCENES[id]?.time ?? 'day'];
    let art = pref.road && !usedArt.has(pref.road) ? pref.road : undefined;
    if (!art) {
      const fit = SCENES_2D.filter((x) => sceneSuits(x.id, w) && !usedArt.has(x.id));
      const any = SCENES_2D.filter((x) => !usedArt.has(x.id));
      const list = fit.length ? fit : any;
      art = list.length ? list[(seed + Object.keys(out).length * 7) % list.length].id : undefined;
    }
    if (!art) continue;
    usedArt.add(art);
    out[id] = { ids, scene: art };
  }
  return out;
}

/** on a routine day, when each moment happens (minutes after midnight) */
// ───────────── a scene: the film, then the dua rises ─────────────
function SceneStep({
  sceneId,
  occasionLine,
  acted,
  onPrev,
  onEnd,
  isRead,
  isToday,
  last,
  finished,
  play,
  onAmeen,
}: {
  sceneId: string;
  occasionLine?: string;
  acted: boolean;
  onPrev?: () => void;
  onEnd: () => void;
  isRead: boolean;
  isToday: boolean;
  last: boolean;
  finished: boolean;
  /** the game this scene offers today, if any */
  play?: Play;
  onAmeen: () => void;
}) {
  const { t, l } = useT();
  const { height: H } = useWindowDimensions();
  // keep clear of the phone's own navigation bar (buttons or gesture line)
  const { bottom: navBar } = useSafeAreaInsets();
  const scene = SCENES[sceneId];
  const title = useState(() => new Animated.Value(0))[0];
  const sheet = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    Animated.sequence([Animated.delay(300), Animated.timing(title, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true })]).start();
  }, [title]);
  useEffect(() => {
    if (acted) Animated.spring(sheet, { toValue: 1, friction: 9, tension: 45, useNativeDriver: true }).start();
  }, [acted, sheet]);

  const label = isRead || !isToday ? (last ? t('finish') : t('next')) : t('ameen');

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* chapter title */}
      <Animated.View pointerEvents="none" style={[st.chapter, { opacity: title, transform: [{ translateY: title.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>
        {occasionLine && <Text style={st.occasion}>✦ {occasionLine}</Text>}
        <Text style={st.chapterTitle}>{l(scene.title)}</Text>
      </Animated.View>

      {!acted && (
        <Animated.View style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center', opacity: title, bottom: 46 + navBar }} pointerEvents="none">
          <Text style={st.skip}>{t('tapToSkip')}</Text>
        </Animated.View>
      )}

      {/* the dua sheet */}
      {acted && (
        <Animated.View style={[st.sheet, { maxHeight: H * 0.62, transform: [{ translateY: sheet.interpolate({ inputRange: [0, 1], outputRange: [H * 0.7, 0] }) }] }]}>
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
                <Button kind="ghost" label={t('next')} onPress={onEnd} />
              </View>
            ) : (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {onPrev && (
                  <View style={{ flex: 1 }}>
                    <Button kind="ghost" label={`‹ ${t('prevScene')}`} onPress={onPrev} />
                  </View>
                )}
                <View style={{ flex: 2 }}>
                  <Button label={label} onPress={onAmeen} />
                </View>
              </View>
            )}
            {!finished && play && (
              <Button
                kind="ghost"
                label={`▶ ${t('scenePlay')}`}
                onPress={() =>
                  router.push({
                    pathname: '/play',
                    params: { ids: play.ids, title: l(scene.title), key: `story:${scene.id}`, scene: play.scene },
                  })
                }
              />
            )}
            <Txt style={{ color: C.muted, textAlign: 'center', fontSize: 11 }}>{t('reviewNote')}</Txt>
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
}

// ───────────── a choice: the scene waits while you decide ─────────────
function ChoiceStep({ choice, picked, time, onPick }: { choice: Choice; picked?: string; time?: string; onPick: (optionId: string) => void }) {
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
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View style={[st.choiceWrap, { bottom: 36 + navBar }]} pointerEvents="box-none">
        <Animated.View style={[st.promptBox, { opacity: prompt, transform: [{ translateY: prompt.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}>
          <Text style={st.yourChoice}>{time ? `${time} · ${t('yourChoice')}` : t('yourChoice')}</Text>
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
                <Pressable onPress={() => press(o.id)} accessibilityRole="button" accessibilityLabel={l(o.label)} style={[st.card, isSel && st.cardSel, dim && { opacity: 0.45 }]}>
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
  endWrap: { backgroundColor: '#03060fe6', justifyContent: 'center', padding: 22 },
  endCard: { backgroundColor: '#0d1328', borderRadius: 24, padding: 22, gap: 14, borderWidth: 1, borderColor: '#5b4a22' },
  endMoon: { color: C.gold, fontSize: 40, textAlign: 'center' },
  endTitle: { color: C.gold, fontSize: 22, fontWeight: '800', textAlign: 'center' },
  endBody: { color: C.text, fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: 6 },
  top: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: 18, gap: 10 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6 },
  back: { color: C.gold, fontSize: 26 },
  date: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
    backgroundColor: 'rgba(10,12,18,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  bar: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.18)', overflow: 'hidden' },
  barFill: { height: 4, borderRadius: 2, backgroundColor: C.gold },
  preview: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
    backgroundColor: 'rgba(10,12,18,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  // text over the film sits on a soft dark panel, so it reads on any sky
  chapter: {
    position: 'absolute',
    left: 24,
    right: 24,
    top: 118,
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10,12,18,0.5)',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  occasion: { color: C.gold, fontWeight: '600', fontSize: 13 },
  chapterTitle: {
    color: '#fff',
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.55)',
    textShadowRadius: 12,
    textShadowOffset: { width: 0, height: 2 },
  },
  skip: {
    color: '#fff',
    fontSize: 13,
    backgroundColor: 'rgba(10,12,18,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(12,16,18,0.94)',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    borderColor: 'rgba(232,194,122,0.35)',
  },
  grip: { alignSelf: 'center', width: 42, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)', marginBottom: 2 },
  duaCard: { backgroundColor: 'rgba(31,43,48,0.9)', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: 'rgba(232,194,122,0.25)' },
  choiceWrap: { position: 'absolute', left: 18, right: 18, bottom: 36, gap: 18 },
  promptBox: { backgroundColor: 'rgba(10,12,18,0.55)', borderRadius: 20, paddingVertical: 12, paddingHorizontal: 14 },
  yourChoice: { color: C.gold, fontSize: 12, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', textAlign: 'center', marginBottom: 6 },
  prompt: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 32,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 2 },
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    paddingEnd: 16,
    backgroundColor: 'rgba(14,19,21,0.82)',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  cardSel: { borderColor: C.gold, backgroundColor: 'rgba(40,32,18,0.86)' },
  thumb: { width: 92, height: 66, borderRadius: 14, overflow: 'hidden' },
  cardTitle: { color: '#fff', fontSize: 17, fontWeight: '700' },
  cardHint: { color: '#cfd8d4', fontSize: 13 },
  chev: { color: '#fff', fontSize: 24, opacity: 0.8 },
});

/** the end of the day: a closing card, with a way to live the day again */
function DayEnd({ isToday, duas, onReplay }: { isToday: boolean; duas: number; onReplay: () => void }) {
  const { t, n, lang } = useT();
  const userName = useApp((x) => x.name);
  const { bottom: navBar } = useSafeAreaInsets();
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, st.endWrap, { paddingBottom: 30 + navBar, opacity: v }]}>
      <Animated.View style={[st.endCard, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }]}>
        <Text style={st.endMoon}>☾</Text>
        <Text style={st.endTitle}>{isToday ? named(t('dayEndStory'), userName, lang) : t('previewEnd')}</Text>
        <Text style={st.endBody}>{isToday ? t('dayEndStoryBody', { n: n(duas) }) : t('previewEndBody')}</Text>
        {isToday && <Button label={t('checkinAsk')} onPress={() => router.push('/checkin')} />}
        <Button kind="ghost" label={t('replayDay')} onPress={onReplay} />
        <Button kind="ghost" label={t('backHome')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </Animated.View>
    </Animated.View>
  );
}
