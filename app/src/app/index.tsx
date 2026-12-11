import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Rect, Stop } from 'react-native-svg';
import { LangPicker, LocationPicker } from '@/components/LocationPicker';
import { MoonIntro } from '@/components/MoonIntro';
import { MoonView } from '@/components/MoonView';
import { Motif } from '@/components/SceneArt';
import { EventPopup, nextAlert, UpcomingCard } from '@/components/Upcoming';
import { UpdateCard } from '@/components/UpdateCard';
import { Button, C, Screen, Txt, s } from '@/components/ui';
import { dua, translit } from '@/content/duas';
import { gameFor, type DayGame } from '@/content/gameDays';
import { upcomingEvents } from '@/content/events';
import { buildDayStory, MAJOR, OCCASION_NAMES } from '@/content/occasions';
import { SCENES, type TimeOfDay } from '@/content/scenes';
import { dateKey, fromKey, HIJRI_MONTHS, startOfDay } from '@/lib/hijri';
import { useT, type StrKey } from '@/lib/i18n';
import { moonAt } from '@/lib/moon';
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

// the moon greets you once per launch
let moonShownThisLaunch = false;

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
  const garden = useApp((x) => x.garden);
  const location = useApp((x) => x.location);
  const moonView = useApp((x) => x.moonView);
  const moonOnOpen = useApp((x) => x.moonOnOpen);
  const eventAlerts = useApp((x) => x.eventAlerts);
  const now = useNow();
  const [showMoon, setShowMoon] = useState(() => moonOnOpen && !moonShownThisLaunch);
  const closeMoon = () => {
    moonShownThisLaunch = true;
    setShowMoon(false);
  };

  const pDay = currentPrayerDay(now, settings);
  const pKey = dateKey(pDay);
  const slots = useMemo(() => slotsFor(fromKey(pKey), settings), [pKey, settings]);
  const streak = useMemo(() => computeStreak(history, now, settings), [history, now, settings]);

  const todayKey = dateKey(startOfDay(now));
  const story = useMemo(() => buildDayStory(fromKey(todayKey), hijriOffset), [todayKey, hijriOffset]);
  const read = storyRead[todayKey] ?? [];
  const readCount = read.filter((x) => story.scenes.includes(x)).length;
  const nextScene = SCENES[story.scenes.find((x) => !read.includes(x)) ?? story.scenes[story.scenes.length - 1]];
  const event = SCENES[story.scenes.find((x) => x.startsWith('ev_')) ?? ''];
  const events = useMemo(() => upcomingEvents(fromKey(todayKey), hijriOffset), [todayKey, hijriOffset]);
  const alert = nextAlert(events, eventAlerts);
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
      <Screen back={false}>
        {/* greeting, dates, the moon */}
        <View style={hs.header}>
          <View style={{ flex: 1 }}>
            <Txt style={hs.salam}>{t('salam')}</Txt>
            <Txt style={hs.hijri}>
              {n(h.day)} {HIJRI_MONTHS[lang][h.month - 1]} {n(h.year)}
            </Txt>
            <Txt style={s.muted}>{now.toLocaleDateString(lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</Txt>
          </View>
          <Pressable onPress={() => setShowMoon(true)} hitSlop={8} accessibilityLabel={t('tonightsMoon')} style={{ alignItems: 'center' }}>
            <MoonView size={50} fraction={moon.fraction} litRotation={moon.litRotation} faceRotation={moon.faceRotation} id="mini" glow={false} />
          </Pressable>
          <Pressable onPress={() => router.push('/settings')} hitSlop={12} accessibilityLabel={t('settings')} style={hs.gear}>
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
          </View>
        )}

        {/* all five at a glance */}
        <SectionTitle>{t('todayPrayers')}</SectionTitle>
        <View style={hs.tiles}>
          {states.map(({ slot, st, done }) => {
            const playable = !done && st !== 'locked';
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
                <Text style={hs.tileTime}>{n(fmtTime(slot.start))}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* the big days ahead */}
        <SectionTitle>{t('comingUp')}</SectionTitle>
        <UpcomingCard events={events} />

        {/* the story of the day */}
        <SectionTitle>{t('storyMode')}</SectionTitle>
        <Pressable onPress={() => router.push('/story')} style={({ pressed }) => [hs.story, pressed && { opacity: 0.9 }]}>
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
              {t('continue')} · {l(nextScene.title)} ›
            </Txt>
          </View>
        </Pressable>

        {/* everything else */}
        <SectionTitle>{t('explore')}</SectionTitle>
        <View style={hs.grid}>
          <Tile
            icon={<MoonView size={30} fraction={moon.fraction} litRotation={moon.litRotation} faceRotation={moon.faceRotation} id="tile" glow={false} />}
            title={t('tonightsMoon')}
            sub={`${t(`moon_${moon.id}` as StrKey)} · ${t('moonLit', { p: n(Math.round(moon.fraction * 100)) })}`}
            onPress={() => setShowMoon(true)}
          />
          <Tile icon={<Text style={hs.emoji}>🗓</Text>} title={t('calendar')} sub={t('calendarSub')} onPress={() => router.push('/calendar')} />
          <Tile icon={<Text style={hs.emoji}>📿</Text>} title={t('journal')} sub={t('journalSub', { n: n(Object.keys(journal).length) })} onPress={() => router.push('/journal')} />
          <Tile icon={<Text style={hs.emoji}>🌳</Text>} title={t('garden')} sub={t('gardenSub', { n: n(garden.length) })} onPress={() => router.push('/garden')} />
        </View>
      </Screen>
      {showMoon && <MoonIntro onClose={closeMoon} />}
      {!showMoon && alert && <EventPopup key={alert.key} event={alert.event} alertKey={alert.key} />}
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
        {label.toUpperCase()} · {l(WAQT_NAMES[waqt])} {n(fmtTime(start))}
      </Text>
      <Txt style={hs.heroTitle}>{l(game.world)}</Txt>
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

function Tile({ icon, title, sub, onPress }: { icon: React.ReactNode; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [hs.gridTile, pressed && { backgroundColor: C.cardHi }]}>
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
  return onboarded && location ? <Home /> : <Onboarding />;
}
