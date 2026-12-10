import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LangPicker, LocationPicker } from '@/components/LocationPicker';
import { UpdateCard } from '@/components/UpdateCard';
import { Button, C, Card, Screen, Txt, s } from '@/components/ui';
import { buildDayStory, MAJOR, OCCASION_NAMES } from '@/content/occasions';
import { WAQT_GAMES } from '@/content/waqtGames';
import { dateKey, fromKey, HIJRI_MONTHS, startOfDay } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { computeStreak, currentPrayerDay, fmtDuration, fmtTime, slotsFor, slotState, WAQT_NAMES } from '@/lib/prayer';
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

function Home() {
  const { t, l, n, lang } = useT();
  const settings = usePrayerSettings()!;
  const history = useApp((x) => x.history);
  const hijriOffset = useApp((x) => x.hijriOffset);
  const storyRead = useApp((x) => x.storyRead);
  const now = useNow();

  const pDay = currentPrayerDay(now, settings);
  const pKey = dateKey(pDay);
  const slots = useMemo(() => slotsFor(fromKey(pKey), settings), [pKey, settings]);
  const streak = useMemo(() => computeStreak(history, now, settings), [history, now, settings]);

  const todayKey = dateKey(startOfDay(now));
  const story = useMemo(() => buildDayStory(fromKey(todayKey), hijriOffset), [todayKey, hijriOffset]);
  const readCount = (storyRead[todayKey] ?? []).filter((x) => story.scenes.includes(x)).length;
  const major = story.occasions.filter((o) => MAJOR.includes(o));
  const h = story.hijri;

  return (
    <Screen back={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Txt style={s.muted}>
            {now.toLocaleDateString(lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          </Txt>
          <Txt style={[s.h1, { color: C.gold }]}>
            {n(h.day)} {HIJRI_MONTHS[lang][h.month - 1]} {n(h.year)}
          </Txt>
        </View>
        <Pressable onPress={() => router.push('/settings')} hitSlop={12} accessibilityLabel={t('settings')}>
          <Text style={{ fontSize: 22, color: C.muted }}>⚙︎</Text>
        </Pressable>
      </View>

      <UpdateCard />

      {major.length > 0 && (
        <Card style={{ borderColor: C.gold, backgroundColor: '#221d12' }}>
          <Txt style={{ color: C.gold, fontWeight: '700', fontSize: 16 }}>✦ {major.map((o) => l(OCCASION_NAMES[o])).join(' · ')}</Txt>
        </Card>
      )}

      <Card style={{ gap: 2 }}>
        <Txt style={{ fontSize: 15 }}>🔥 {t('streak', { n: streak })}</Txt>
      </Card>

      <View style={{ gap: 10 }}>
        {slots.map((slot) => {
          const st = slotState(slot, now);
          const done = history[pKey]?.[slot.waqt];
          const game = WAQT_GAMES[slot.waqt];
          const playable = !done && st !== 'locked';
          const color = done === 'on_time' ? C.green : done === 'late' ? C.amber : st === 'open' ? C.gold : st === 'missed' ? C.amber : C.muted;
          let status = '';
          if (done) status = done === 'on_time' ? `✓ ${t('onTime')}` : `✓ ${t('late')}`;
          else if (st === 'locked') status = `🔒 ${t('opensIn', { t: fmtDuration(slot.start.getTime() - now.getTime()) })}`;
          else if (st === 'open') status = `▶ ${t('playNow')}`;
          else status = `▶ ${t('playLate')}`;
          return (
            <Card
              key={slot.waqt}
              onPress={playable ? () => router.push({ pathname: '/waqt/[id]', params: { id: slot.waqt, day: pKey } }) : undefined}
              style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, st === 'open' && !done ? { borderColor: C.gold } : {}]}
            >
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
              <View style={{ flex: 1 }}>
                <Txt style={{ fontSize: 17, fontWeight: '600' }}>
                  {l(WAQT_NAMES[slot.waqt])} <Text style={{ color: C.muted, fontSize: 13 }}>{n(fmtTime(slot.start))}</Text>
                </Txt>
                <Txt style={s.muted} numberOfLines={1}>{l(game.title)}</Txt>
              </View>
              <Text style={{ color, fontWeight: '600' }}>{status}</Text>
            </Card>
          );
        })}
      </View>

      <Card onPress={() => router.push('/story')} style={{ gap: 6 }}>
        <Txt style={{ fontSize: 17, fontWeight: '600' }}>📖 {t('storyMode')}</Txt>
        <Txt style={s.muted}>{t('storyProgress', { a: readCount, b: story.scenes.length })}</Txt>
        <View style={{ height: 6, backgroundColor: C.line, borderRadius: 3 }}>
          <View style={{ height: 6, width: `${(readCount / story.scenes.length) * 100}%`, backgroundColor: C.gold, borderRadius: 3 }} />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card onPress={() => router.push('/calendar')} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 22 }}>🗓</Text>
          <Txt style={{ fontSize: 13, textAlign: 'center' }}>{t('calendar')}</Txt>
        </Card>
        <Card onPress={() => router.push('/journal')} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 22 }}>📿</Text>
          <Txt style={{ fontSize: 13, textAlign: 'center' }}>{t('journal')}</Txt>
        </Card>
        <Card onPress={() => router.push('/garden')} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 22 }}>🌳</Text>
          <Txt style={{ fontSize: 13, textAlign: 'center' }}>{t('garden')}</Txt>
        </Card>
      </View>
    </Screen>
  );
}

export default function Index() {
  const onboarded = useApp((x) => x.onboarded);
  const location = useApp((x) => x.location);
  return onboarded && location ? <Home /> : <Onboarding />;
}
