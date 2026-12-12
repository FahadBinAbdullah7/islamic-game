import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Rect, Stop } from 'react-native-svg';
import { LangPicker, LocationPicker } from '@/components/LocationPicker';
import { MoonIntro } from '@/components/MoonIntro';
import { MoonView } from '@/components/MoonView';
import { Motif } from '@/components/SceneArt';
import { Tour, type Measurable, type TourStep } from '@/components/Tour';
import { JarNudge, jarNudgeDue } from '@/components/JarNudge';
import { EventPopup, nextAlert, UpcomingCard } from '@/components/Upcoming';
import { UpdateCard } from '@/components/UpdateCard';
import { Button, C, Screen, Txt, s } from '@/components/ui';
import { dua, translit } from '@/content/duas';
import { gameFor, type DayGame } from '@/content/gameDays';
import { upcomingEvents } from '@/content/events';
import { buildDayStory, MAJOR, OCCASION_NAMES } from '@/content/occasions';
import { SCENES, type TimeOfDay } from '@/content/scenes';
import { addDays, dateKey, fromKey, HIJRI_MONTHS, startOfDay } from '@/lib/hijri';
import { useT, type StrKey } from '@/lib/i18n';
import { moonAt } from '@/lib/moon';
import { clock12, computeStreak, currentPrayerDay, fmtDuration, fmtTime, slotsFor, slotState, WAQT_NAMES, type SlotState, type WaqtId } from '@/lib/prayer';
import { dayId } from '@/content/today';
import { useTodaysDuas } from '@/lib/todayDuas';
import { useApp, usePrayerCall, usePrayerSettings } from '@/lib/store';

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

/**
 * The moon greets you at most three times a day: on the first open in the morning
 * (before noon), at midday (until 6 pm) and at night. Opening again in the same part
 * of the day goes straight home.
 */
const dayPart = (d: Date) => (d.getHours() < 12 ? 'morning' : d.getHours() < 18 ? 'midday' : 'night');
function moonDue(): boolean {
  const d = new Date();
  const seen = useApp.getState().moonSeen;
  return !(seen?.day === dayId(d) && seen.parts.includes(dayPart(d)));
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
  { target: 'hero', icon: '🎮', title: 't_hero', body: 't_hero_b' },
  { target: 'tiles', icon: '🕌', title: 't_tiles', body: 't_tiles_b' },
  { target: 'story', icon: '📖', title: 't_story', body: 't_story_b' },
  { target: 'coming', icon: '🗓', title: 't_coming', body: 't_coming_b' },
  { target: 'moon', icon: '🌙', title: 't_moon', body: 't_moon_b' },
  { target: 'journal', icon: '📿', title: 't_journal', body: 't_journal_b' },
  { target: 'calendar', icon: '📅', title: 't_calendar', body: 't_calendar_b' },
  { target: 'garden', icon: '🌳', title: 't_garden', body: 't_garden_b' },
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

function SectionTitle({ children }: { children: string }) {
  return <Txt style={hs.section}>{children}</Txt>;
}

function Home() {
  const { t, l, n, lang } = useT();
  const settings = usePrayerSettings()!;
  const history = useApp((x) => x.history);
  const hijriOffset = useApp((x) => x.hijriOffset);
  const storyRead = useApp((x) => x.storyRead);
  const journal = useApp((x) => x.journal);
  const userName = useApp((x) => x.name);
  const recited = useApp((x) => x.recited);
  const jarCount = useApp((x) => x.jar?.duas.length ?? 0);
  const routine = useApp((x) => x.routine);
  const jarDuas = useApp((x) => x.jar?.duas);
  const jarNudgeAt = useApp((x) => x.jarNudgeAt);
  const todayList = useTodaysDuas();
  const todayRead = recited?.day === dayId() ? todayList.filter((id) => recited.ids.includes(id)).length : 0;
  const garden = useApp((x) => x.garden);
  const location = useApp((x) => x.location);
  const moonView = useApp((x) => x.moonView);
  const moonOnOpen = useApp((x) => x.moonOnOpen);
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
  // not when a prayer alarm opened the app: the prayer screen comes first
  const [showMoon, setShowMoon] = useState(() => moonOnOpen && moonDue() && !usePrayerCall.getState().call);
  useEffect(() => {
    if (showMoon) markMoonSeen();
  }, [showMoon]);
  const closeMoon = () => setShowMoon(false);

  const pDay = currentPrayerDay(now, settings);
  const pKey = dateKey(pDay);
  const slots = useMemo(() => slotsFor(fromKey(pKey), settings), [pKey, settings]);
  const streak = useMemo(() => computeStreak(history, now, settings), [history, now, settings]);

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
  const open = (w: WaqtId) => router.push({ pathname: '/waqt/[id]', params: { id: w, day: pKey } });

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
          <Pressable ref={mark('settings')} onPress={() => router.push('/settings')} hitSlop={12} accessibilityLabel={t('settings')} style={hs.gear}>
            <Text style={{ fontSize: 20, color: C.muted }}>⚙︎</Text>
          </Pressable>
        </View>

        <View style={hs.chips}>
          <View style={hs.chip}>
            <Text style={hs.chipTxt}>🔥 {t('streakShort', { n: n(streak) })}</Text>
          </View>
          {major.map((o) => (
            <View key={o} style={[hs.chip, { borderColor: C.gold }]}>
              <Text style={[hs.chipTxt, { color: C.gold }]}>✦ {l(OCCASION_NAMES[o])}</Text>
            </View>
          ))}
        </View>

        <UpdateCard />

        {/* the prayer that matters now */}
        <View ref={mark('hero')} collapsable={false}>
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
            <View style={[hs.hero, { backgroundColor: '#17301f', borderColor: C.green }]}>
              <Txt style={[hs.heroTitle, { color: C.green }]}>✓ {t('allDone')}</Txt>
              <Txt style={hs.heroHow}>{t('allDoneSub')}</Txt>
              <Txt style={hs.heroHow}>{t('replayHint')}</Txt>
            </View>
          )}
        </View>

        {/* all five at a glance */}
        <SectionTitle>{t('todayPrayers')}</SectionTitle>
        <View style={hs.tiles} ref={mark('tiles')} collapsable={false}>
          {states.map(({ slot, st, done }) => {
            const playable = st !== 'locked';
            const color = done === 'on_time' ? C.green : done === 'late' ? C.amber : st === 'open' ? C.gold : st === 'missed' ? C.amber : C.muted;
            const icon = done ? '✓' : st === 'locked' ? '🔒' : st === 'open' ? '▶' : '!';
            return (
              <Pressable
                key={slot.waqt}
                onPress={playable ? () => open(slot.waqt) : undefined}
                style={({ pressed }) => [
                  hs.tile,
                  st === 'open' &&
                    !done && {
                      borderColor: C.gold,
                      backgroundColor: '#241f14',
                    },
                  done && { borderColor: '#2f4a33' },
                  pressed && playable && { opacity: 0.8 },
                ]}
              >
                <Text style={[hs.tileIcon, { color }]}>{icon}</Text>
                <Text style={hs.tileName} numberOfLines={1}>
                  {l(WAQT_NAMES[slot.waqt])}
                </Text>
                <Text style={hs.tileTime}>{n(fmtTime(slot.start, lang))}</Text>
                <Text style={[hs.tileAct, { color: done ? C.muted : st === 'locked' ? C.muted : C.gold }]} numberOfLines={1}>
                  {done ? `↻ ${t('playAgain')}` : st === 'locked' ? '—' : `▶ ${t('startShort')}`}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* the story of the day */}
        {/* after Isha: tell the app about your day, tomorrow's story is built from it */}
        {!checkedToday && now >= slots[4].start && (
          <Pressable onPress={() => router.push('/checkin')} style={({ pressed }) => [hs.checkin, pressed && { opacity: 0.85 }]} accessibilityRole="button">
            <Text style={hs.checkinMoon}>☾</Text>
            <Text style={hs.checkinTxt}>{t('checkinCard')}</Text>
            <Text style={{ color: C.gold, fontSize: 22 }}>›</Text>
          </Pressable>
        )}
        <SectionTitle>{t('storyMode')}</SectionTitle>
        <Pressable ref={mark('story')} onPress={() => router.push('/story')} style={({ pressed }) => [hs.story, pressed && { opacity: 0.9 }]}>
          <Svg width="100%" height={150} viewBox="0 0 380 150" preserveAspectRatio="xMidYMid slice">
            <Defs>
              <LinearGradient id="ssky" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={STORY_SKY[nextScene.time][0]} />
                <Stop offset="1" stopColor={STORY_SKY[nextScene.time][1]} />
              </LinearGradient>
            </Defs>
            <Rect width={380} height={150} fill="url(#ssky)" />
            <G transform="translate(60 -8) scale(0.72)">
              <Motif kind={nextScene.art} />
            </G>
          </Svg>
          <View style={hs.storyBody}>
            <Txt style={hs.storyTitle} numberOfLines={1}>
              {event ? t('storyToday', { t: l(event.title) }) : t('storyStart')}
            </Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={hs.bar}>
                <View style={[hs.barFill, { width: `${(readCount / story.scenes.length) * 100}%` }]} />
              </View>
              <Text style={hs.barTxt}>
                {t('storyProgress', {
                  a: n(readCount),
                  b: n(story.scenes.length),
                })}
              </Text>
            </View>
            <Txt style={{ color: C.gold, fontWeight: '700' }}>
              ▶ {readCount === 0 ? t('storyPlay') : t('continue')} · {l(nextScene.title)} ›
            </Txt>
          </View>
        </Pressable>

        {/* the big days ahead */}
        <SectionTitle>{t('comingUp')}</SectionTitle>
        <View ref={mark('coming')} collapsable={false}>
          <UpcomingCard events={events} />
        </View>

        {/* everything else */}
        <SectionTitle>{t('explore')}</SectionTitle>
        <View style={hs.grid}>
          <Tile
            icon={<MoonView size={30} fraction={moon.fraction} litRotation={moon.litRotation} faceRotation={moon.faceRotation} id="tile" glow={false} />}
            title={t('tonightsMoon')}
            sub={`${t(`moon_${moon.id}` as StrKey)} · ${t('moonLit', { p: n(Math.round(moon.fraction * 100)) })}`}
            onPress={() => setShowMoon(true)}
          />
          <Tile anchor={mark('calendar')} icon={<Text style={hs.emoji}>🗓</Text>} title={t('calendar')} sub={t('calendarSub')} onPress={() => router.push('/calendar')} />
          <Tile
            anchor={mark('journal')}
            icon={<Text style={hs.emoji}>📿</Text>}
            title={t('journal')}
            sub={t('journalSub', { n: n(Object.keys(journal).length) })}
            onPress={() => router.push('/journal')}
          />
          <Tile icon={<Text style={hs.emoji}>✓</Text>} title={t('todayDuas')} sub={t('todaySub', { a: n(todayRead), b: n(5) })} onPress={() => router.push('/today')} />
          <Tile icon={<Text style={hs.emoji}>🫙</Text>} title={t('jarTitle')} sub={t('jarSub', { n: n(jarCount) })} onPress={() => router.push('/jar')} />
          <Tile
            icon={<Text style={hs.emoji}>🕗</Text>}
            title={t('routine')}
            sub={routine ? `${n(clock12(routine.wake, lang))} – ${n(clock12(routine.sleep, lang))}` : t('routineSub')}
            onPress={() => router.push('/routine')}
          />
          <Tile
            anchor={mark('garden')}
            icon={<Text style={hs.emoji}>🌳</Text>}
            title={t('garden')}
            sub={t('gardenSub', { n: n(garden.length) })}
            onPress={() => router.push('/garden')}
          />
        </View>
      </Screen>
      {showMoon && <MoonIntro onClose={closeMoon} />}
      {!showMoon && !tourDone && <Tour steps={TOUR} anchor={anchor} scrollTo={scrollTo} onDone={endTour} />}
      {!showMoon && tourDone && alert && <EventPopup key={alert.key} event={alert.event} alertKey={alert.key} />}
      {!showMoon && tourDone && !alert && nudgeCat && <JarNudge cat={nudgeCat} today={todayKey} />}
    </View>
  );
}

function HeroPrayer({ waqt, st, start, now, game, onPlay }: { waqt: WaqtId; st: SlotState; start: Date; now: Date; game: DayGame; onPlay: () => void }) {
  const { t, l, n, lang } = useT();
  const total = game.segments.reduce((a, x) => a + x.count, 0);
  const names = game.segments.map((x) => translit(dua(x.dua), lang)).join(' · ');
  const label = st === 'open' ? t('nowPrayer') : st === 'locked' ? `${t('nextPrayer')} · ${t('opensIn', { t: fmtDuration(start.getTime() - now.getTime()) })}` : t('missedPrayer');
  return (
    <Pressable onPress={st === 'locked' ? undefined : onPlay} style={({ pressed }) => [hs.hero, pressed && st !== 'locked' && { opacity: 0.92 }]}>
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
      <Text style={hs.heroLabel}>
        {label.toUpperCase()} · {l(WAQT_NAMES[waqt])} {n(fmtTime(start, lang))}
      </Text>
      <Txt style={hs.heroTitle}>🎮 {l(game.world)}</Txt>
      <Txt style={[hs.heroHow, { fontWeight: '700' }]}>{t('heroGame', { w: l(WAQT_NAMES[waqt]) })}</Txt>
      <Txt style={hs.heroHow}>{t('howToPlay', { d: names, n: n(total) })}</Txt>
      {st !== 'locked' ? (
        <View style={hs.playBtn}>
          <Text style={hs.playTxt}>▶ {st === 'open' ? t('playNow') : t('playLate')}</Text>
        </View>
      ) : (
        <View style={[hs.playBtn, { backgroundColor: '#ffffff22' }]}>
          <Text style={[hs.playTxt, { color: '#fff' }]}>🔒 {t('opensIn', { t: fmtDuration(start.getTime() - now.getTime()) })}</Text>
        </View>
      )}
    </Pressable>
  );
}

function Tile({ icon, title, sub, onPress, anchor }: { icon: React.ReactNode; title: string; sub: string; onPress: () => void; anchor?: (v: Measurable | null) => void }) {
  return (
    <Pressable ref={anchor} onPress={onPress} style={({ pressed }) => [hs.gridTile, pressed && { backgroundColor: C.cardHi }]}>
      <View style={hs.iconWrap}>{icon}</View>
      <Txt style={hs.gridTitle} numberOfLines={1}>
        {title}
      </Txt>
      <Txt style={hs.gridSub} numberOfLines={2}>
        {sub}
      </Txt>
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
  story: {
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
  },
  storyBody: { padding: 14, gap: 8 },
  storyTitle: { fontSize: 17, fontWeight: '700' },
  bar: {
    flex: 1,
    height: 6,
    backgroundColor: C.line,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: { height: 6, backgroundColor: C.gold, borderRadius: 3 },
  barTxt: { color: C.muted, fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridTile: {
    width: '48.5%',
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: C.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.line,
    padding: 14,
    gap: 4,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#ffffff0d',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emoji: { fontSize: 22 },
  gridTitle: { fontSize: 15, fontWeight: '700' },
  gridSub: { color: C.muted, fontSize: 12, lineHeight: 16 },
});

export default function Index() {
  const onboarded = useApp((x) => x.onboarded);
  const location = useApp((x) => x.location);
  const name = useApp((x) => x.name);
  if (!name) return <NameStep />;
  return onboarded && location ? <Home /> : <Onboarding />;
}
