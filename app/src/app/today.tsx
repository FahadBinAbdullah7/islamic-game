import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { C, Card, DuaBlock, Screen, Txt, s } from '@/components/ui';
import { dayId, todaysDuas } from '@/content/today';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

/** Today's five duas with a tick for each one read; tomorrow brings five new ones. */
export default function TodayScreen() {
  const { t, n } = useT();
  const recited = useApp((x) => x.recited);
  const recite = useApp((x) => x.recite);
  const today = dayId();
  const read = recited?.day === today ? recited.ids : [];
  const list = todaysDuas();
  const done = list.filter((id) => read.includes(id)).length;
  const others = read.filter((id) => !list.includes(id));

  return (
    <Screen title={t('todayDuas')}>
      <Txt style={ts.hello}>{done === list.length ? t('todayAllDone') : t('todayProgress', { a: n(done), b: n(list.length) })}</Txt>
      <Progress value={done / list.length} />
      <Txt style={[s.muted, { marginTop: -4 }]}>{t('todayHint')}</Txt>

      {list.map((id, i) => {
        const on = read.includes(id);
        return (
          <Card key={id} style={on ? { gap: 8, borderColor: C.gold } : { gap: 8 }}>
            <Text style={ts.num}>{t('todayNum', { n: n(i + 1) })}</Text>
            <DuaBlock id={id} links />
            <Pressable
              onPress={() => recite(id, !on)}
              style={({ pressed }) => [ts.btn, on && ts.btnOn, pressed && { opacity: 0.8 }]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
            >
              <View style={[ts.box, on && ts.boxOn]}>{on && <Text style={ts.tick}>✓</Text>}</View>
              <Text style={[ts.btnTxt, on && { color: '#1b1408' }]}>{on ? t('todayRead') : t('todayMark')}</Text>
            </Pressable>
          </Card>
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
