import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { LangPicker, LocationPicker } from '@/components/LocationPicker';
import { MoonIntro } from '@/components/MoonIntro';
import { MoonView } from '@/components/MoonView';
import { Tour, type Measurable, type TourStep } from '@/components/Tour';
import { JarNudge, jarNudgeDue } from '@/components/JarNudge';
import { EventPopup, nextAlert } from '@/components/Upcoming';
import { UpdateCard } from '@/components/UpdateCard';
import { Button, C, Screen, Txt, s } from '@/components/ui';
import { EVENT_GUIDE, upcomingEvents } from '@/content/events';
import { buildDayStory, MAJOR, OCCASION_NAMES } from '@/content/occasions';
import { SCENES } from '@/content/scenes';
import { addDays, dateKey, fromKey, HIJRI_MONTHS, startOfDay } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { moonAt } from '@/lib/moon';
import { clock12, currentPrayerDay, fmtTime, slotsFor, slotState, WAQT_NAMES } from '@/lib/prayer';
import { dayId } from '@/content/today';
import { PLACE_NAMES, weekFrom } from '@/content/routine';
import { useTodaysDuas } from '@/lib/todayDuas';
import { dua, translit } from '@/content/duas';
import { dayStreak, useApp, usePrayerCall, usePrayerSettings } from '@/lib/store';

const NO_ACTIVE = { last: '', run: 0, total: 0 };
const duaOk = (id: string) => {
  try {
    return !!dua(id);
  } catch {
    return false;
  }
};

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
  const counts = useApp((x) => x.counts);
  const countBy = counts?.day === dayId() ? counts.by : null;
  const countTotal = countBy ? Object.values(countBy).reduce((a, b) => a + b, 0) : 0;
  const topId = countBy ? Object.entries(countBy).sort((a, b) => b[1] - a[1])[0] : undefined;
  const countTop = topId && duaOk(topId[0]) ? ([translit(dua(topId[0]), lang), topId[1]] as const) : null;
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
            art="salah"
            colors={['#1b2a6b', '#4a74c9']}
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
            art="story"
            colors={['#5e2d58', '#e0866a']}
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
            art="coming"
            colors={['#36195c', '#9a5cc6']}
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
            art="routine"
            colors={['#0c3a4a', '#25a0b4']}
            icon={<Text style={hs.cellEmoji}>🕗</Text>}
            title={t('routine')}
            sub={!routine ? t('routineSub') : todayPlan ? `${t('today')} · ${l(PLACE_NAMES[todayPlan.place])}` : t('routineTodayOff')}
            onPress={() => router.push('/routine')}
          >
            {todayPlan && <Text style={hs.cellFoot}>{`${n(clock12(todayPlan.wake, lang))} – ${n(clock12(todayPlan.sleep, lang))}`}</Text>}
          </Cell>
          <Cell
            art="duas"
            colors={['#0d4434', '#34b07f']}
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
            art="more"
            colors={['#5a3208', '#e0a23a']}
            icon={<MoonView size={30} fraction={moon.fraction} litRotation={moon.litRotation} faceRotation={moon.faceRotation} id="seg" glow={false} />}
            title={t('segMore')}
            sub={t('moreSub')}
            onPress={() => router.push('/more')}
          />
          <Cell
            anchor={mark('settings')}
            art="settings"
            wide
            colors={['#20263a', '#56608a']}
            icon={<Text style={hs.cellEmoji}>⚙️</Text>}
            title={t('settings')}
            sub={t('settingsSub')}
            onPress={() => router.push('/settings')}
          />
          <Cell
            art="count"
            wide
            colors={['#4a1030', '#d0507a']}
            icon={<Text style={hs.cellEmoji}>📿</Text>}
            title={t('countTitle')}
            sub={countTotal ? t('countSub', { n: n(countTotal) }) : t('countNone')}
            onPress={() => router.push('/counts')}
          >
            {countTop && (
              <Text style={hs.cellFoot} numberOfLines={1}>
                {`${countTop[0]} · ${n(countTop[1])}`}
              </Text>
            )}
          </Cell>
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

type Art = 'salah' | 'story' | 'coming' | 'routine' | 'duas' | 'count' | 'more' | 'settings';

/** a faint drawing in the corner of each card: what the card is about, at a glance */
function CardArt({ art }: { art: Art }) {
  const c = '#ffffff';
  switch (art) {
    case 'salah':
      return (
        <G fill={c}>
          <Path d="M48 100 V70 Q48 52 70 44 Q92 52 92 70 V100 Z" />
          <Rect x={34} y={58} width={7} height={42} />
          <Path d="M33 58 L37.5 46 L42 58 Z" />
          <Rect x={99} y={58} width={7} height={42} />
          <Path d="M98 58 L102.5 46 L107 58 Z" />
          <Path d="M70 30 a7 7 0 1 0 5 12 a5.5 5.5 0 1 1 -5 -12 Z" />
        </G>
      );
    case 'story':
      return (
        <G fill="none" stroke={c} strokeWidth={2.4} strokeLinejoin="round">
          <Path d="M30 88 Q50 80 68 88 V52 Q50 44 30 52 Z" />
          <Path d="M68 88 Q86 80 104 88 V52 Q86 44 68 52 Z" />
          <Path d="M36 62 Q50 57 62 62 M36 70 Q50 65 62 70 M74 62 Q88 57 98 62 M74 70 Q88 65 98 70" strokeWidth={1.6} />
          <Path d="M88 26 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z" fill={c} stroke="none" />
        </G>
      );
    case 'coming':
      return (
        <G fill={c}>
          <Path d="M74 28 a30 30 0 1 0 22 52 a24 24 0 1 1 -22 -52 Z" />
          <Path d="M40 40 l1.6 4.6 4.6 1.6 -4.6 1.6 -1.6 4.6 -1.6 -4.6 -4.6 -1.6 4.6 -1.6 Z" />
          <Circle cx={52} cy={22} r={1.8} />
          <Circle cx={34} cy={70} r={1.4} />
        </G>
      );
    case 'routine':
      return (
        <G fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round">
          <Circle cx={74} cy={68} r={30} />
          <Circle cx={74} cy={68} r={22} strokeWidth={1.2} />
          <Line x1={74} y1={68} x2={74} y2={50} />
          <Line x1={74} y1={68} x2={88} y2={74} />
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2;
            return <Line key={k} x1={74 + Math.cos(a) * 26} y1={68 + Math.sin(a) * 26} x2={74 + Math.cos(a) * 29} y2={68 + Math.sin(a) * 29} strokeWidth={1.6} />;
          })}
        </G>
      );
    case 'duas':
      return (
        <G fill={c}>
          {Array.from({ length: 21 }, (_, k) => {
            const a = (k / 21) * Math.PI * 2 - Math.PI / 2;
            return <Circle key={k} cx={72 + Math.cos(a) * 26} cy={62 + Math.sin(a) * 26} r={3.2} />;
          })}
          <Path d="M70 88 h4 v10 l-2 4 -2 -4 Z" />
        </G>
      );
    case 'count':
      return (
        <G stroke={c} strokeWidth={3} strokeLinecap="round">
          {[0, 1, 2, 3].map((k) => (
            <Line key={k} x1={48 + k * 11} y1={44} x2={48 + k * 11} y2={84} />
          ))}
          <Line x1={42} y1={78} x2={92} y2={50} />
          <Line x1={98} y1={44} x2={98} y2={84} />
        </G>
      );
    case 'more':
      return (
        <G stroke={c} strokeWidth={1.4} fill={c}>
          <Path d="M40 70 L58 52 L78 60 L96 36 M78 60 L86 86" fill="none" />
          {[
            [40, 70],
            [58, 52],
            [78, 60],
            [96, 36],
            [86, 86],
          ].map(([x, y], k) => (
            <Circle key={k} cx={x} cy={y} r={k === 3 ? 3.6 : 2.6} stroke="none" />
          ))}
        </G>
      );
    case 'settings':
      return (
        <G fill={c}>
          {Array.from({ length: 8 }, (_, k) => (
            <Rect key={k} x={70} y={30} width={10} height={16} rx={2} transform={`rotate(${k * 45} 75 64)`} />
          ))}
          <Circle cx={75} cy={64} r={24} />
          <Circle cx={75} cy={64} r={9} fill="#000" opacity={0.5} />
        </G>
      );
  }
}

/** one card of the home page: all the same size, two to a row (settings runs the full width) */
function Cell({
  icon,
  title,
  sub,
  colors,
  art,
  wide,
  onPress,
  anchor,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  colors: [string, string];
  art: Art;
  wide?: boolean;
  onPress: () => void;
  anchor?: (v: Measurable | null) => void;
  children?: React.ReactNode;
}) {
  const id = `cell${art}`;
  return (
    <Pressable
      ref={anchor}
      onPress={onPress}
      style={({ pressed }) => [hs.cell, wide && hs.cellWide, pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] }]}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors[0]} />
              <Stop offset="0.55" stopColor={colors[0]} stopOpacity={0.85} />
              <Stop offset="1" stopColor={colors[1]} />
            </LinearGradient>
            <RadialGradient id={`${id}b`} cx="0.95" cy="0.95" r="0.8">
              <Stop offset="0" stopColor={colors[1]} stopOpacity={0.75} />
              <Stop offset="1" stopColor={colors[1]} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id={`${id}g`} cx="0.15" cy="0.1" r="0.75">
              <Stop offset="0" stopColor="#ffffff" stopOpacity={0.22} />
              <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
            </RadialGradient>
            <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.45" stopColor="#000" stopOpacity={0} />
              <Stop offset="1" stopColor="#000" stopOpacity={0.3} />
            </LinearGradient>
          </Defs>
          <Rect width={100} height={100} fill="#0b0e18" />
          <Rect width={100} height={100} fill={`url(#${id})`} />
          <Rect width={100} height={100} fill={`url(#${id}b)`} />
          <Rect width={100} height={100} fill={`url(#${id}g)`} />
          <Rect width={100} height={100} fill={`url(#${id}s)`} />
        </Svg>
        {/* the card's own drawing, kept in proportion, in the corner */}
        <Svg width="100%" height="100%" viewBox="0 0 110 110" preserveAspectRatio="xMaxYMax meet" style={StyleSheet.absoluteFill}>
          <G opacity={0.06}>
            <CardArt art={art} />
          </G>
        </Svg>
      </View>
      <View style={hs.cellShine} pointerEvents="none" />
      {wide ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 }}>
          <View style={hs.cellIcon}>{icon}</View>
          <View style={{ flex: 1 }}>
            <Text style={hs.cellTitle}>{title}</Text>
            <Text style={hs.cellSub} numberOfLines={1}>
              {sub}
            </Text>
          </View>
          <View style={hs.cellGo}>
            <Text style={hs.cellGoTxt}>›</Text>
          </View>
        </View>
      ) : (
        <>
          <View style={hs.cellTop}>
            <View style={hs.cellIcon}>{icon}</View>
            <View style={hs.cellGo}>
              <Text style={hs.cellGoTxt}>›</Text>
            </View>
          </View>
          <Text style={hs.cellTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={hs.cellSub} numberOfLines={2}>
            {sub}
          </Text>
          <View style={{ flex: 1 }} />
          {children}
        </>
      )}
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
  cell: {
    width: '47.5%',
    flexGrow: 1,
    height: 180,
    borderRadius: 26,
    padding: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ffffff26',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  cellWide: { width: '100%', height: 86, paddingVertical: 12 },
  cellShine: { position: 'absolute', top: 0, left: 18, right: 18, height: 1, backgroundColor: '#ffffff55' },
  cellTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
  cellIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#ffffff22',
    borderWidth: 1,
    borderColor: '#ffffff30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellEmoji: { fontSize: 24 },
  cellGo: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#00000033', alignItems: 'center', justifyContent: 'center' },
  cellGoTxt: { color: '#ffffffd0', fontSize: 18, fontWeight: '600', marginTop: -2 },
  cellTitle: { color: '#fff', fontSize: 16.5, fontWeight: '800', letterSpacing: 0.2 },
  cellSub: { color: '#ffffffc8', fontSize: 12.5, lineHeight: 17, marginTop: 3 },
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
