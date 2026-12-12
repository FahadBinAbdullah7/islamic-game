import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MoonIntro } from '@/components/MoonIntro';
import { MoonView } from '@/components/MoonView';
import { C, Rise, Screen, Txt, s } from '@/components/ui';
import { dayId } from '@/content/today';
import { useT, type StrKey } from '@/lib/i18n';
import { moonAt } from '@/lib/moon';
import { useApp } from '@/lib/store';
import { useTodaysDuas } from '@/lib/todayDuas';

/** everything beyond the prayers, the story and the routine: one tap each */
export default function MoreScreen() {
  const { t, n } = useT();
  const journal = useApp((x) => x.journal);
  const recited = useApp((x) => x.recited);
  const jarCount = useApp((x) => x.jar?.duas.length ?? 0);
  const garden = useApp((x) => x.garden);
  const location = useApp((x) => x.location);
  const moonView = useApp((x) => x.moonView);
  const todayList = useTodaysDuas();
  const todayRead = recited?.day === dayId() ? todayList.filter((id) => recited.ids.includes(id)).length : 0;
  const [showMoon, setShowMoon] = useState(false);
  const [now] = useState(() => new Date());
  const moon = useMemo(() => moonAt(now, moonView, moonView === 'location' ? location : null), [now, moonView, location]);

  const items: { icon: React.ReactNode; title: string; sub: string; tint: string; onPress: () => void }[] = [
    {
      icon: <MoonView size={34} fraction={moon.fraction} litRotation={moon.litRotation} faceRotation={moon.faceRotation} id="more" glow={false} />,
      title: t('tonightsMoon'),
      sub: `${t(`moon_${moon.id}` as StrKey)} · ${t('moonLit', { p: n(Math.round(moon.fraction * 100)) })}`,
      tint: '#1b2340',
      onPress: () => setShowMoon(true),
    },
    { icon: <Text style={ms.emoji}>🗓</Text>, title: t('calendar'), sub: t('calendarSub'), tint: '#1d2a24', onPress: () => router.push('/calendar') },
    {
      icon: <Text style={ms.emoji}>📿</Text>,
      title: t('journal'),
      sub: t('journalSub', { n: n(Object.keys(journal).length) }),
      tint: '#2a2014',
      onPress: () => router.push('/journal'),
    },
    { icon: <Text style={ms.emoji}>✓</Text>, title: t('todayDuas'), sub: t('todaySub', { a: n(todayRead), b: n(5) }), tint: '#16262c', onPress: () => router.push('/today') },
    { icon: <Text style={ms.emoji}>🫙</Text>, title: t('jarTitle'), sub: t('jarSub', { n: n(jarCount) }), tint: '#2a1a24', onPress: () => router.push('/jar') },
    { icon: <Text style={ms.emoji}>🌳</Text>, title: t('garden'), sub: t('gardenSub', { n: n(garden.length) }), tint: '#182a18', onPress: () => router.push('/garden') },
  ];

  return (
    <View style={{ flex: 1 }}>
      <Screen title={t('segMore')}>
        <Txt style={[s.muted, { lineHeight: 20 }]}>{t('moreIntro')}</Txt>
        <View style={ms.grid}>
          {items.map((x, i) => (
            <Rise key={x.title} i={i} style={ms.cell}>
              <Pressable onPress={x.onPress} style={({ pressed }) => [ms.tile, { backgroundColor: x.tint }, pressed && { opacity: 0.85 }]} accessibilityRole="button">
                <View style={ms.iconWrap}>{x.icon}</View>
                <Txt style={ms.title} numberOfLines={1}>
                  {x.title}
                </Txt>
                <Txt style={ms.sub} numberOfLines={2}>
                  {x.sub}
                </Txt>
              </Pressable>
            </Rise>
          ))}
        </View>
      </Screen>
      {showMoon && <MoonIntro onClose={() => setShowMoon(false)} />}
    </View>
  );
}

const ms = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: '48%', flexGrow: 1 },
  tile: { borderRadius: 20, borderWidth: 1, borderColor: C.line, padding: 16, gap: 4, minHeight: 140 },
  iconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#ffffff12', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  emoji: { fontSize: 24 },
  title: { fontSize: 15.5, fontWeight: '700' },
  sub: { color: C.muted, fontSize: 12, lineHeight: 16 },
});
