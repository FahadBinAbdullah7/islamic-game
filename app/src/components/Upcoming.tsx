import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SourceLinks, C, DuaBlock, Txt } from './ui';
import { EVENT_GUIDE, REMIND_AT, type UpcomingEvent } from '@/content/events';
import { OCCASION_NAMES } from '@/content/occasions';
import { dateKey } from '@/lib/hijri';
import { useT, type Lang } from '@/lib/i18n';
import { useApp } from '@/lib/store';

export const fmtDay = (d: Date, lang: Lang, year = true) =>
  d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) });

export const openDay = (d: Date) => router.push({ pathname: '/calendar', params: { date: dateKey(d) } });

/** a slow bob and a breathing glow behind the event's icon */
export function LiveIcon({ icon, size = 34 }: { icon: string; size?: number }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [v]);
  const box = size * 1.9;
  return (
    <View style={{ width: box, height: box, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: box,
          height: box,
          borderRadius: box / 2,
          backgroundColor: C.gold,
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.28] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1.05] }) }],
        }}
      />
      <Animated.Text style={{ fontSize: size, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [2, -3] }) }] }}>{icon}</Animated.Text>
    </View>
  );
}

function useEntrance(delay: number) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 600, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, delay]);
  return { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] };
}

/** Home: the next big days, the nearest one featured with a countdown and what to do. */
export function UpcomingCard({ events }: { events: UpcomingEvent[] }) {
  const { t, l, n, lang } = useT();
  const shown = events.filter((e, i) => i === 0 || e.days <= 120).slice(0, 3);
  const enterA = useEntrance(150);
  const enterB = useEntrance(380);
  if (!shown.length) return null;
  const [first, ...rest] = shown;
  const g = EVENT_GUIDE[first.id];
  return (
    <View style={{ gap: 8 }}>
      <Animated.View style={enterA}>
        <Pressable onPress={() => openDay(first.start)} style={({ pressed }) => [u.feature, pressed && { opacity: 0.9 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <LiveIcon icon={g?.icon ?? '✦'} />
            <View style={{ flex: 1 }}>
              <Txt style={u.name}>{l(OCCASION_NAMES[first.id])}</Txt>
              <Txt style={u.date}>{first.days < 0 ? t('underWay', { n: n(1 - first.days) }) : t('aroundDate', { d: fmtDay(first.start, lang) })}</Txt>
            </View>
            {first.days >= 0 && (
              <View style={u.count}>
                <Text style={u.countNum}>{first.days === 0 ? '✦' : n(first.days)}</Text>
                <Text style={u.countLbl}>{first.days === 0 ? t('isToday') : t('daysLeft')}</Text>
              </View>
            )}
          </View>
          {g && (
            <Txt style={u.todo} numberOfLines={3}>
              {l(g.todo)}
            </Txt>
          )}
          <Txt style={u.link}>{t('openInCalendar')} ›</Txt>
        </Pressable>
      </Animated.View>
      {rest.length > 0 && (
        <Animated.View style={[{ flexDirection: 'row', gap: 8 }, enterB]}>
          {rest.map((e) => (
            <Pressable key={e.id} onPress={() => openDay(e.start)} style={({ pressed }) => [u.small, pressed && { opacity: 0.85 }]}>
              <Text style={{ fontSize: 20 }}>{EVENT_GUIDE[e.id]?.icon ?? '✦'}</Text>
              <View style={{ flex: 1 }}>
                <Txt style={{ fontWeight: '700', fontSize: 13 }} numberOfLines={1}>
                  {l(OCCASION_NAMES[e.id])}
                </Txt>
                <Txt style={{ color: C.muted, fontSize: 12 }} numberOfLines={1}>
                  {e.days <= 0 ? t('isToday') : t('inDays', { n: n(e.days) })} · {fmtDay(e.start, lang, false)}
                </Txt>
              </View>
            </Pressable>
          ))}
        </Animated.View>
      )}
    </View>
  );
}

/** The reminder that pops up a week before, two days before and on the day. */
export function nextAlert(events: UpcomingEvent[], shown: Record<string, true>) {
  for (const e of events) {
    if (!REMIND_AT.includes(e.days)) continue;
    const key = `${e.id}:${dateKey(e.start)}:${e.days}`;
    if (!shown[key]) return { event: e, key };
  }
  return null;
}

export function EventPopup({ event, alertKey }: { event: UpcomingEvent; alertKey: string }) {
  const { t, l, n, lang } = useT();
  const markAlert = useApp((x) => x.markAlert);
  const g = EVENT_GUIDE[event.id];
  const name = l(OCCASION_NAMES[event.id]);
  const title = event.days === 0 ? t('eventToday', { e: name }) : event.days === 1 ? t('eventTomorrow', { e: name }) : t('eventIn', { e: name, n: n(event.days) });
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.spring(v, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }).start();
  }, [v]);
  const close = (thenOpen: boolean) => {
    Animated.timing(v, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => {
      markAlert(alertKey);
      if (thenOpen) openDay(event.start);
    });
  };
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.65] }) }]} />
      <View style={u.popWrap} pointerEvents="box-none">
        <Animated.View
          style={[
            u.pop,
            {
              opacity: v,
              transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }],
            },
          ]}
        >
          <ScrollView contentContainerStyle={{ gap: 12, alignItems: 'stretch' }} style={{ maxHeight: 560 }}>
            <View style={{ alignItems: 'center' }}>
              <LiveIcon icon={g?.icon ?? '✦'} size={46} />
              <Text style={u.popTitle}>{title}</Text>
              <Text style={u.popDate}>
                {fmtDay(event.start, lang)} · {t('approxNote')}
              </Text>
            </View>
            {g && (
              <>
                <Txt style={u.popHead}>{t('whatToDo')}</Txt>
                <Txt style={u.popTxt}>{l(g.todo)}</Txt>
                <SourceLinks source={g.todo.en} />
                {g.duas.length > 0 && <Txt style={u.popHead}>{t('duasToRead')}</Txt>}
                {g.duas.slice(0, 1).map((d) => (
                  <View key={d} style={u.duaBox}>
                    <DuaBlock id={d} compact />
                  </View>
                ))}
              </>
            )}
          </ScrollView>
          <Pressable onPress={() => close(true)} style={u.btn}>
            <Text style={u.btnTxt}>{t('openInCalendar')}</Text>
          </Pressable>
          <Pressable onPress={() => close(false)} style={{ alignItems: 'center', paddingVertical: 8 }}>
            <Text style={{ color: C.muted, fontSize: 15 }}>{t('later')}</Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const u = StyleSheet.create({
  feature: { backgroundColor: '#1d1a2e', borderRadius: 22, borderWidth: 1, borderColor: '#e8c27a55', padding: 16, gap: 10 },
  name: { fontSize: 20, fontWeight: '800', color: '#fff' },
  date: { color: '#c9c2e6', fontSize: 13, marginTop: 2 },
  count: { alignItems: 'center', backgroundColor: '#e8c27a22', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, minWidth: 64 },
  countNum: { color: C.gold, fontSize: 26, fontWeight: '800' },
  countLbl: { color: C.gold, fontSize: 11 },
  todo: { color: '#e4e0f2', fontSize: 14, lineHeight: 20 },
  link: { color: C.gold, fontWeight: '700', fontSize: 14 },
  small: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 10 },
  popWrap: { flex: 1, justifyContent: 'center', padding: 18 },
  pop: { backgroundColor: '#161a2c', borderRadius: 26, borderWidth: 1, borderColor: '#e8c27a66', padding: 18, gap: 6 },
  popTitle: { color: '#fff', fontSize: 24, fontWeight: '800', textAlign: 'center', marginTop: 4 },
  popDate: { color: '#a9b0d0', fontSize: 12.5, textAlign: 'center', marginTop: 4 },
  popHead: { color: C.gold, fontSize: 13, fontWeight: '700', letterSpacing: 0.6 },
  popTxt: { fontSize: 15, lineHeight: 22 },
  duaBox: { backgroundColor: '#0e1322', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#ffffff14' },
  btn: { backgroundColor: C.gold, borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  btnTxt: { color: '#1b1408', fontWeight: '800', fontSize: 16 },
});
