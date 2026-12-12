import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { C, Card, DuaBlock, Rise, Screen, Springy, Txt, s } from '@/components/ui';
import { dayId, todaysFeelings } from '@/content/today';
import { useTodaysDuas } from '@/lib/todayDuas';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

/** Today's five duas with a tick for each one read; tomorrow brings five new ones. */
export default function TodayScreen() {
  const { t, n } = useT();
  const recited = useApp((x) => x.recited);
  const recite = useApp((x) => x.recite);
  const today = dayId();
  const read = recited?.day === today ? recited.ids : [];
  const list = useTodaysDuas();
  const felt = useApp((x) => x.felt);
  const checkins = useApp((x) => x.checkins);
  const feelings = todaysFeelings(felt, checkins);
  const done = list.filter((id) => read.includes(id)).length;
  const others = read.filter((id) => !list.includes(id));

  return (
    <Screen title={t('todayDuas')}>
      <CheckInCard />
      <Txt style={ts.hello}>{done === list.length ? t('todayAllDone') : t('todayProgress', { a: n(done), b: n(list.length) })}</Txt>
      <Progress value={done / list.length} />
      <Txt style={[s.muted, { marginTop: -4 }]}>{t('todayHint')}</Txt>
      {feelings.length > 0 && <Txt style={[s.muted, { marginTop: -4 }]}>{t('todayFromFeelings')}</Txt>}

      {list.map((id, i) => {
        const on = read.includes(id);
        return (
          <Rise key={id} i={i + 1}>
            <Card style={on ? { gap: 8, borderColor: C.gold } : { gap: 8 }}>
              <Text style={ts.num}>{t('todayNum', { n: n(i + 1) })}</Text>
              <DuaBlock id={id} links />
              <View style={{ alignSelf: 'flex-start' }}>
                <Springy onPress={() => recite(id, !on)} selected={on} style={[ts.btn, on && ts.btnOn]} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                  <View style={[ts.box, on && ts.boxOn]}>{on && <Text style={ts.tick}>✓</Text>}</View>
                  <Text style={[ts.btnTxt, on && { color: '#1b1408' }]}>{on ? t('todayRead') : t('todayMark')}</Text>
                </Springy>
              </View>
            </Card>
          </Rise>
        );
      })}

      {others.length > 0 && (
        <>
          <Txt style={ts.section}>{t('todayAlso')}</Txt>
          {others.map((id) => (
            <Card key={id} style={{ gap: 6 }}>
              <DuaBlock id={id} compact />
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}

function Progress({ value }: { value: number }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: value, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [v, value]);
  return (
    <View style={ts.bar}>
      <Animated.View style={[ts.fill, { width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
    </View>
  );
}

const ts = StyleSheet.create({
  hello: { fontSize: 20, fontWeight: '800', color: C.gold },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: '#5b4a22', backgroundColor: '#1a1710' },
  checkTxt: { color: C.text, fontSize: 14, lineHeight: 20, flex: 1 },
  bar: { height: 8, borderRadius: 4, backgroundColor: C.line, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: C.gold },
  num: { color: C.muted, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    alignSelf: 'flex-start',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.gold,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginTop: 4,
  },
  btnOn: { backgroundColor: C.gold },
  btnTxt: { color: C.gold, fontWeight: '700', fontSize: 14 },
  box: { width: 18, height: 18, borderRadius: 5, borderWidth: 2, borderColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  boxOn: { borderColor: '#1b1408' },
  tick: { color: '#1b1408', fontSize: 12, fontWeight: '900', lineHeight: 14 },
  section: { fontSize: 13, fontWeight: '700', color: C.muted, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 10 },
});

/** the evening check-in, from the duas list */
function CheckInCard() {
  const { t } = useT();
  const today = dayId();
  const done = useApp((x) => x.checkins?.[today]);
  return (
    <Pressable onPress={() => router.push('/checkin')} style={({ pressed }) => [ts.check, pressed && { opacity: 0.85 }]} accessibilityRole="button">
      <Text style={ts.checkTxt}>{done ? t('checkinDone') : t('checkinCard')}</Text>
      <Text style={{ color: C.gold, fontSize: 20 }}>›</Text>
    </Pressable>
  );
}
