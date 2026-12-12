import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { LangPicker, LocationPicker } from '@/components/LocationPicker';
import { MoonIntro } from '@/components/MoonIntro';
import { MoonView } from '@/components/MoonView';
import { Tour, type Measurable, type TourStep } from '@/components/Tour';
import { JarNudge, jarNudgeDue } from '@/components/JarNudge';
import { EventPopup, nextAlert } from '@/components/Upcoming';
import { UpdateCard } from '@/components/UpdateCard';
import { Button, C, Screen, Txt, s } from '@/components/ui';
import { gameFor } from '@/content/gameDays';
import { EVENT_GUIDE, upcomingEvents } from '@/content/events';
import { buildDayStory, MAJOR, OCCASION_NAMES } from '@/content/occasions';
import { SCENES, type TimeOfDay } from '@/content/scenes';
import { addDays, dateKey, fromKey, HIJRI_MONTHS, startOfDay } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { moonAt } from '@/lib/moon';
import { clock12, computeStreak, currentPrayerDay, fmtTime, slotsFor, slotState, WAQT_NAMES } from '@/lib/prayer';
import { dayId } from '@/content/today';
import { PLACE_NAMES, weekFrom } from '@/content/routine';
import { useTodaysDuas } from '@/lib/todayDuas';
import { dayStreak, useApp, usePrayerCall, usePrayerSettings } from '@/lib/store';

const NO_ACTIVE = { last: '', run: 0, total: 0 };

function useNow(ms = 30_000) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** the very first screen: a crescent rises and asks the user's name */
function NameStep() {
  const { t } = useT();
  const setApp = useApp((x) => x.set);
  const [name, setName] = useState('');
  const moon = useState(() => new Animated.Value(0))[0];
  const words = useState(() => new Animated.Value(0))[0];
  const field = useState(() => new Animated.Value(0))[0];
  const glow = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.sequence([
      Animated.timing(moon, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(words, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(field, { toValue: 1, friction: 8, tension: 50, useNativeDriver: true }),
    ]).start();
    const g = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 2400, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 2400, useNativeDriver: true }),
      ]),
    );
    g.start();
    return () => g.stop();
  }, [moon, words, field, glow]);
  const rise = (v: Animated.Value, d = 24) => ({ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [d, 0] }) }] });
  return (
    <Screen back={false}>
      <View style={{ alignItems: 'center', marginTop: 40, height: 160, justifyContent: 'center' }}>
        <Animated.View
          style={{
            position: 'absolute',
            width: 170,
            height: 170,
            borderRadius: 85,
            backgroundColor: C.gold,
            opacity: Animated.multiply(moon, glow.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.2] })),
          }}
        />
        <Animated.View style={rise(moon, 60)}>
          <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: C.gold }} />
          <View style={{ position: 'absolute', left: 26, top: -10, width: 96, height: 96, borderRadius: 48, backgroundColor: C.bg }} />
        </Animated.View>
      </View>
      <Animated.View style={[{ gap: 10 }, rise(words)]}>
        <Txt style={[s.h1, { color: C.gold, textAlign: 'center' }]}>{t('salam')}</Txt>
        <Txt style={{ fontSize: 18, textAlign: 'center', fontWeight: '600' }}>{t('nameAsk')}</Txt>
      </Animated.View>
      <Animated.View style={[{ gap: 12, marginTop: 8 }, rise(field, 40)]}>
        <TextInput
          onChangeText={setName}
          placeholder={t('nameHint')}
          placeholderTextColor={C.muted}
          style={hs.nameInput}
          maxLength={30}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={() => name.trim() && setApp({ name: name.trim() })}
        />
        <Txt style={[s.muted, { textAlign: 'center', fontSize: 13 }]}>{t('nameWhy')}</Txt>
        <Button label={t('nameGo')} disabled={!name.trim()} onPress={() => setApp({ name: name.trim() })} />
      </Animated.View>
    </Screen>
  );
}

function Onboarding() {
  const { t } = useT();
  const setApp = useApp((x) => x.set);
  const location = useApp((x) => x.location);
  return (
    <Screen back={false}>
      <View style={{ height: 30 }} />
      <Txt style={[s.h1, { color: C.gold }]}>{t('welcome')}</Txt>
      <Txt style={{ fontSize: 16, lineHeight: 24 }}>{t('welcomeText')}</Txt>
      <Txt style={{ fontWeight: '600', marginTop: 10 }}>{t('language')}</Txt>
      <LangPicker />
      <Txt style={{ fontWeight: '600', marginTop: 10 }}>{t('location')}</Txt>
      <LocationPicker />
      {location && (
        <>
          <Txt style={{ color: C.green }}>✓ {location.label}</Txt>
          <Button label={t('start')} onPress={() => setApp({ onboarded: true })} />
        </>
      )}
    </Screen>
  );
}

const dayPart = (d: Date) => (d.getHours() < 12 ? 'morning' : d.getHours() < 18 ? 'midday' : 'night');
/** the moon greets you once, the very first time the app opens; after that it opens from the moon at the top */
function moonDue(): boolean {
  return !useApp.getState().moonSeen?.day;
}
function markMoonSeen() {
  const d = new Date();
  const day = dayId(d);
  const seen = useApp.getState().moonSeen;
  const parts = seen?.day === day ? seen.parts : [];
  if (!parts.includes(dayPart(d))) useApp.getState().set({ moonSeen: { day, parts: [...parts, dayPart(d)] } });
}

// the features the guided tour points at (one home screen, so a module registry is enough)
const anchors: Record<string, Measurable | null> = {};
const mark = (name: string) => (v: Measurable | null) => {
  anchors[name] = v;
};
const anchor = (name: string) => anchors[name] ?? null;

const TOUR: TourStep[] = [
  { icon: '✨', title: 't_welcome', body: 't_welcome_b' },
  { target: 'salah', icon: '🕌', title: 't_hero', body: 't_salah_b' },
  { target: 'story', icon: '📖', title: 't_story', body: 't_story_b' },
  { target: 'coming', icon: '🗓', title: 't_coming', body: 't_coming_b' },
  { target: 'routine', icon: '🕗', title: 't_routine', body: 't_routine_b' },
  { target: 'more', icon: '✨', title: 't_more', body: 't_more_b' },
  { target: 'moon', icon: '🌙', title: 't_moon', body: 't_moon_b' },
  { target: 'settings', icon: '⚙️', title: 't_settings', body: 't_settings_b' },
  { icon: '🤲', title: 't_done', body: 't_done_b' },
];

const STORY_SKY: Record<TimeOfDay, [string, string]> = {
  dawn: ['#2a2f5a', '#f0a77a'],
  morning: ['#6fa9d8', '#fbe7c4'],
  day: ['#3f93d4', '#d8eef8'],
  sunset: ['#3a2050', '#f4a35c'],
  night: ['#060a1c', '#1d2a55'],
};

function Home() {
  const { t, l, n, lang } = useT();
  const settings = usePrayerSettings()!;
  const history = useApp((x) => x.history);
  const hijriOffset = useApp((x) => x.hijriOffset);
  const storyRead = useApp((x) => x.storyRead);
  const userName = useApp((x) => x.name);
  const routine = useApp((x) => x.routine);
  const recited = useApp((x) => x.recited);
  const todayList = useTodaysDuas();
  const todayRead = recited?.day === dayId() ? todayList.filter((id) => recited.ids.includes(id)).length : 0;
  const jarDuas = useApp((x) => x.jar?.duas);
  const jarNudgeAt = useApp((x) => x.jarNudgeAt);
  const location = useApp((x) => x.location);
  const moonView = useApp((x) => x.moonView);
  const eventAlerts = useApp((x) => x.eventAlerts);
  const tourDone = useApp((x) => x.tourDone);
  const setApp = useApp((x) => x.set);
  // the scroll that brings each toured feature into view
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const scrollTo = useCallback(
    (dy: number) =>
      new Promise<number>((res) => {
        const from = offset.current;
        scroll.current?.scrollTo({ y: Math.max(0, from + dy), animated: true });
        // wait until the scroll settles, then report how far it really moved
        let last = NaN;
        let n = 0;
        const tick = () => {
          const now = offset.current;
          if (now === last || ++n > 15) return res(now - from);
          last = now;
          setTimeout(tick, 120);
        };
        setTimeout(tick, 350);
      }),
    [],
  );
  const endTour = useCallback(() => {
    scroll.current?.scrollTo({ y: 0, animated: true });
    setApp({ tourDone: true });
  }, [setApp]);
  const now = useNow();
  const todayPlan = weekFrom(routine)?.[now.getDay()] ?? null;
  // not when a prayer alarm opened the app: the prayer screen comes first
  const [showMoon, setShowMoon] = useState(() => moonDue() && !usePrayerCall.getState().call);
  useEffect(() => {
    if (showMoon) markMoonSeen();
  }, [showMoon]);
  const closeMoon = () => setShowMoon(false);

  const pDay = currentPrayerDay(now, settings);
  const pKey = dateKey(pDay);
  const slots = useMemo(() => slotsFor(fromKey(pKey), settings), [pKey, settings]);
  const streak = useMemo(() => computeStreak(history, now, settings), [history, now, settings]);
  const active = useApp((x) => x.active) ?? NO_ACTIVE;
  const days = dayStreak(active, dayId(now));

  const todayKey = dateKey(startOfDay(now));
  // the day as the player is living it: their own choices decide which scenes it has
  const picksToday = useApp((x) => x.storyPicks?.[todayKey]);
  const yesterdayMoments = useApp((x) => x.checkins?.[dateKey(addDays(fromKey(todayKey), -1))]);
  const checkedToday = useApp((x) => x.checkins?.[todayKey]);
  const story = useMemo(() => buildDayStory(fromKey(todayKey), hijriOffset, picksToday ?? {}, yesterdayMoments ?? []), [todayKey, hijriOffset, picksToday, yesterdayMoments]);
  const read = storyRead[todayKey] ?? [];
  const readCount = read.filter((x) => story.scenes.includes(x)).length;
  const nextScene = SCENES[story.scenes.find((x) => !read.includes(x)) ?? story.scenes[story.scenes.length - 1]];
  const event = SCENES[story.scenes.find((x) => x.startsWith('ev_')) ?? ''];
  const events = useMemo(() => upcomingEvents(fromKey(todayKey), hijriOffset), [todayKey, hijriOffset]);
  const alert = nextAlert(events, eventAlerts);
  // the Dua Jar reminder waits until no occasion pop-up is showing
  const nudgeCat = jarDuas ? jarNudgeDue(jarDuas, jarNudgeAt ?? '', todayKey) : null;
  const major = story.occasions.filter((o) => MAJOR.includes(o));
  const h = story.hijri;
  const moon = useMemo(() => moonAt(now, moonView, moonView === 'location' ? location : null), [now, moonView, location]);

  // the prayer to focus on: the open one, else the next, else one still to make up
  const states = slots.map((slot) => ({
    slot,
    st: slotState(slot, now),
    done: history[pKey]?.[slot.waqt],
  }));
  const focus = states.find((x) => !x.done && x.st === 'open') ?? states.find((x) => !x.done && x.st === 'locked') ?? states.find((x) => !x.done);
  const focusGame = focus ? gameFor(focus.slot.waqt, fromKey(pKey), hijriOffset) : null;
  const nextEvent = events[0];

  return (
    <View style={{ flex: 1 }}>
      <Screen back={false} scrollRef={scroll} onScroll={(y) => (offset.current = y)}>
        {/* greeting, dates, the moon */}
        <View style={hs.header}>
          <View style={{ flex: 1 }}>
            <Txt style={hs.salam}>{userName ? t('salamName', { name: userName }) : t('salam')}</Txt>
            <Txt style={hs.hijri}>
              {n(h.day)} {HIJRI_MONTHS[lang][h.month - 1]} {n(h.year)}
            </Txt>
            <Txt style={s.muted}>
              {now.toLocaleDateString(lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </Txt>
          </View>
          <Pressable ref={mark('moon')} onPress={() => setShowMoon(true)} hitSlop={8} accessibilityLabel={t('tonightsMoon')} style={{ alignItems: 'center' }}>
            <MoonView size={50} fraction={moon.fraction} litRotation={moon.litRotation} faceRotation={moon.faceRotation} id="mini" glow={false} />
          </Pressable>
          <Pressable onPress={() => setApp({ tourDone: false })} hitSlop={8} style={({ pressed }) => [hs.tutorial, pressed && { opacity: 0.8 }]} accessibilityRole="button">
            <Text style={hs.tutorialTxt}>🧭 {t('tutorial')}</Text>
          </Pressable>
        </View>

        <View style={hs.chips}>
          <View style={[hs.chip, days > 0 && { borderColor: '#e8853a' }]}>
            <Text style={hs.chipTxt}>🔥 {days > 0 ? t('dayStreak', { n: n(days) }) : t('dayStreakNone')}</Text>
          </View>
          {active.total > 0 && (
            <View style={hs.chip}>
              <Text style={hs.chipTxt}>📅 {t('daysTotal', { n: n(active.total) })}</Text>
            </View>
          )}
          {streak > 0 && (
            <View style={hs.chip}>
              <Text style={hs.chipTxt}>🕌 {t('waqtStreak', { n: n(streak) })}</Text>
            </View>
          )}
          {major.map((o) => (
            <View key={o} style={[hs.chip, { borderColor: C.gold }]}>
              <Text style={[hs.chipTxt, { color: C.gold }]}>✦ {l(OCCASION_NAMES[o])}</Text>
            </View>
          ))}
        </View>

        <UpdateCard />

        {/* the app in six cards, two to a row */}
        <View style={hs.grid}>
          <Cell
            anchor={mark('salah')}
            colors={focus ? [focusGame!.theme.skyFrom, focusGame!.theme.skyTo] : ['#17301f', '#2c5a37']}
            icon={<Text style={hs.cellEmoji}>🕌</Text>}
            title={t('segSalah')}
            sub={
              focus
                ? `${focus.st === 'open' ? t('nowPrayer') : focus.st === 'locked' ? t('nextPrayer') : t('missedPrayer')} · ${l(WAQT_NAMES[focus.slot.waqt])} ${n(fmtTime(focus.slot.start, lang))}`
                : `✓ ${t('allDone')}`
            }
            onPress={() => router.push('/salah')}
          >
            <View style={hs.dots}>
              {states.map(({ slot, st, done }) => (
                <View key={slot.waqt} style={[hs.dot, done ? hs.dotDone : st === 'open' ? hs.dotOpen : st === 'missed' ? hs.dotMissed : null]} />
              ))}
            </View>
          </Cell>
          <Cell
            anchor={mark('story')}
            colors={STORY_SKY[nextScene.time]}
            icon={<Text style={hs.cellEmoji}>📖</Text>}
            title={t('storyMode')}
            sub={event ? l(event.title) : t('storyStart')}
            onPress={() => router.push('/story')}
          >
            <View style={hs.cellBar}>
              <View style={[hs.cellBarFill, { width: `${(readCount / story.scenes.length) * 100}%` }]} />
            </View>
          </Cell>
          <Cell
            anchor={mark('coming')}
            colors={['#2a1f3a', '#553562']}
            icon={<Text style={hs.cellEmoji}>{nextEvent ? (EVENT_GUIDE[nextEvent.id]?.icon ?? '✦') : '✦'}</Text>}
            title={t('comingUp')}
            sub={nextEvent ? l(OCCASION_NAMES[nextEvent.id]) : t('comingSub')}
            onPress={() => router.push('/coming')}
          >
            {nextEvent && (
              <Text style={hs.cellFoot}>
                {nextEvent.days < 0 ? t('underWay', { n: n(1 - nextEvent.days) }) : nextEvent.days === 0 ? t('isToday') : t('inDays', { n: n(nextEvent.days) })}
              </Text>
            )}
          </Cell>
          <Cell
            anchor={mark('routine')}
            colors={['#14283a', '#21506a']}
            icon={<Text style={hs.cellEmoji}>🕗</Text>}
            title={t('routine')}
            sub={!routine ? t('routineSub') : todayPlan ? `${t('today')} · ${l(PLACE_NAMES[todayPlan.place])}` : t('routineTodayOff')}
            onPress={() => router.push('/routine')}
          >
            {todayPlan && <Text style={hs.cellFoot}>{`${n(clock12(todayPlan.wake, lang))} – ${n(clock12(todayPlan.sleep, lang))}`}</Text>}
          </Cell>
          <Cell
            colors={['#16302c', '#2a5a50']}
            icon={<Text style={hs.cellEmoji}>🤲</Text>}
            title={t('todayDuas')}
            sub={t('todaySub', { a: n(todayRead), b: n(5) })}
            onPress={() => router.push('/today')}
          >
            <View style={hs.dots}>
              {[0, 1, 2, 3, 4].map((k) => (
                <View key={k} style={[hs.dot, k < todayRead && hs.dotDone]} />
              ))}
            </View>
          </Cell>
          <Cell
            anchor={mark('more')}
            colors={['#2a2414', '#5a4620']}
            icon={<MoonView size={30} fraction={moon.fraction} litRotation={moon.litRotation} faceRotation={moon.faceRotation} id="seg" glow={false} />}
            title={t('segMore')}
            sub={t('moreSub')}
            onPress={() => router.push('/more')}
          />
          <Cell
            anchor={mark('settings')}
            colors={['#1e2230', '#3a4058']}
            icon={<Text style={hs.cellEmoji}>⚙️</Text>}
            title={t('settings')}
            sub={t('settingsSub')}
            onPress={() => router.push('/settings')}
          />
        </View>

        {/* after Isha: tell the app about your day, tomorrow's story is built from it */}
        {!checkedToday && now >= slots[4].start && (
          <Pressable onPress={() => router.push('/checkin')} style={({ pressed }) => [hs.checkin, pressed && { opacity: 0.85 }]} accessibilityRole="button">
            <Text style={hs.checkinMoon}>☾</Text>
            <Text style={hs.checkinTxt}>{t('checkinCard')}</Text>
            <Text style={{ color: C.gold, fontSize: 22 }}>›</Text>
          </Pressable>
        )}
      </Screen>
      {showMoon && <MoonIntro onClose={closeMoon} />}
      {!showMoon && !tourDone && <Tour steps={TOUR} anchor={anchor} scrollTo={scrollTo} onDone={endTour} />}
      {!showMoon && tourDone && alert && <EventPopup key={alert.key} event={alert.event} alertKey={alert.key} />}
      {!showMoon && tourDone && !alert && nudgeCat && <JarNudge cat={nudgeCat} today={todayKey} />}
    </View>
  );
}

/** one card of the home page: all the same size, two to a row */
function Cell({
  icon,
  title,
  sub,
  colors,
  onPress,
  anchor,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  colors: [string, string];
  onPress: () => void;
  anchor?: (v: Measurable | null) => void;
  children?: React.ReactNode;
}) {
  const id = `cell${title.length}${sub.length}${colors[0].slice(1)}`;
  return (
    <Pressable
      ref={anchor}
      onPress={onPress}
      style={({ pressed }) => [hs.cell, pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] }]}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors[0]} />
              <Stop offset="1" stopColor={colors[1]} />
            </LinearGradient>
            <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#000" stopOpacity={0.05} />
              <Stop offset="1" stopColor="#000" stopOpacity={0.5} />
            </LinearGradient>
          </Defs>
          <Rect width={100} height={100} fill={`url(#${id})`} />
          <Rect width={100} height={100} fill={`url(#${id}s)`} />
        </Svg>
      </View>
      <View style={hs.cellTop}>
        <View style={hs.cellIcon}>{icon}</View>
        <Text style={hs.cellArrow}>›</Text>
      </View>
      <Text style={hs.cellTitle} numberOfLines={1}>
        {title}
      </Text>
      <Text style={hs.cellSub} numberOfLines={2}>
        {sub}
      </Text>
      <View style={{ flex: 1 }} />
      {children}
    </Pressable>
  );
}

const hs = StyleSheet.create({
  nameInput: { color: C.text, fontSize: 20, textAlign: 'center', borderWidth: 1, borderColor: '#5b4a22', borderRadius: 16, paddingVertical: 14, backgroundColor: '#141a2a' },
  checkin: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, borderWidth: 1, borderColor: '#5b4a22', backgroundColor: '#141a33' },
  checkinMoon: { color: C.gold, fontSize: 26 },
  checkinTxt: { color: C.text, fontSize: 14.5, lineHeight: 21, flex: 1, fontWeight: '600' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  salam: { color: C.muted, fontSize: 14 },
  hijri: { color: C.gold, fontSize: 26, fontWeight: '700', marginVertical: 2 },
  gear: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.card,
  },
  chipTxt: { color: C.text, fontSize: 13 },
  hero: {
    borderRadius: 22,
    padding: 18,
    gap: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ffffff22',
    minHeight: 170,
  },
  heroLabel: {
    color: '#ffffffcc',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heroTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  heroHow: { color: '#ffffffdd', fontSize: 14, lineHeight: 20 },
  playBtn: {
    alignSelf: 'flex-start',
    backgroundColor: C.gold,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 8,
  },
  playTxt: { color: '#1b1408', fontWeight: '800', fontSize: 15 },
  section: {
    fontSize: 13,
    fontWeight: '700',
    color: C.muted,
    letterSpacing: 1,
    marginBottom: -4,
    marginTop: 4,
  },
  tiles: { flexDirection: 'row', gap: 8 },
  tile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.card,
    gap: 3,
  },
  tileIcon: { fontSize: 16, fontWeight: '800' },
  tileName: { color: C.text, fontSize: 13, fontWeight: '600' },
  tileTime: { color: C.muted, fontSize: 11 },
  tileAct: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tutorial: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: '#5b4a22', backgroundColor: '#2a2414' },
  tutorialTxt: { color: C.gold, fontSize: 13, fontWeight: '700' },
  cell: { width: '47.5%', flexGrow: 1, height: 176, borderRadius: 24, padding: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#ffffff1f' },
  cellTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 },
  cellIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#ffffff1f', alignItems: 'center', justifyContent: 'center' },
  cellEmoji: { fontSize: 24 },
  cellArrow: { color: '#ffffff99', fontSize: 24, fontWeight: '300', marginTop: -4 },
  cellTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  cellSub: { color: '#ffffffcc', fontSize: 12.5, lineHeight: 17, marginTop: 3 },
  cellFoot: { color: C.gold, fontSize: 12.5, fontWeight: '700' },
  cellBar: { height: 5, borderRadius: 3, backgroundColor: '#ffffff2a', overflow: 'hidden' },
  cellBarFill: { height: 5, borderRadius: 3, backgroundColor: C.gold },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#ffffff2a', borderWidth: 1, borderColor: '#ffffff40' },
  dotDone: { backgroundColor: '#5fbf7a', borderColor: '#5fbf7a' },
  dotOpen: { backgroundColor: C.gold, borderColor: C.gold },
  dotMissed: { borderColor: '#e0a050', backgroundColor: '#e0a05040' },
});

export default function Index() {
  const onboarded = useApp((x) => x.onboarded);
  const location = useApp((x) => x.location);
  const name = useApp((x) => x.name);
  if (!name) return <NameStep />;
  return onboarded && location ? <Home /> : <Onboarding />;
}
