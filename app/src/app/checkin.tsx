import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Button, C, Rise, Screen, Springy, Txt, s } from '@/components/ui';
import { MAX_MOMENTS, MOMENTS } from '@/content/moments';
import { dateKey, startOfDay } from '@/lib/hijri';
import { named, useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

/** The evening check-in: tap what really happened today; tomorrow's story is built from it. */
export default function CheckInScreen() {
  const { t, l, n, lang } = useT();
  const userName = useApp((x) => x.name);
  const today = dateKey(startOfDay(new Date()));
  const saved = useApp((x) => x.checkins?.[today]);
  const checkIn = useApp((x) => x.checkIn);
  const [picked, setPicked] = useState<string[]>(saved ?? []);
  const [done, setDone] = useState(false);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  if (done)
    return (
      <Screen title={t('checkinTitle')}>
        <Saved count={picked.length} />
      </Screen>
    );

  return (
    <Screen title={t('checkinTitle')}>
      <Txt style={cs.hello}>{named(t('checkinAsk'), userName, lang)}</Txt>
      <Txt style={[s.muted, { marginTop: -6, lineHeight: 20 }]}>{t('checkinHint', { n: n(MAX_MOMENTS) })}</Txt>
      <View style={cs.grid}>
        {MOMENTS.map((m, k) => {
          const on = picked.includes(m.id);
          return (
            <Rise key={m.id} i={k} style={{ width: '48%', flexGrow: 1 }}>
              <Springy onPress={() => toggle(m.id)} selected={on} style={[cs.tile, on && cs.tileOn]} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                <View style={[cs.box, on && cs.boxOn]}>{on && <Text style={cs.tick}>✓</Text>}</View>
                <Text style={[cs.tileTxt, on && { color: C.gold }]}>{l(m.label)}</Text>
              </Springy>
            </Rise>
          );
        })}
      </View>
      <Txt style={[s.muted, { fontSize: 12, textAlign: 'center' }]}>{t('checkinPrivate')}</Txt>
      <Button
        label={picked.length ? t('checkinSave') : t('checkinNothing')}
        onPress={() => {
          checkIn(today, picked);
          setDone(true);
        }}
      />
    </Screen>
  );
}

function Saved({ count }: { count: number }) {
  const { t } = useT();
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v]);
  return (
    <Animated.View style={{ gap: 14, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
      <Text style={cs.moon}>☾</Text>
      <Txt style={[cs.hello, { textAlign: 'center' }]}>{count ? t('checkinSaved') : t('checkinRest')}</Txt>
      <Txt style={[s.muted, { textAlign: 'center', lineHeight: 21 }]}>{count ? t('checkinSavedBody') : t('checkinRestBody')}</Txt>
      <Button label={t('backHome')} onPress={() => router.dismissTo('/')} />
    </Animated.View>
  );
}

const cs = StyleSheet.create({
  hello: { fontSize: 22, fontWeight: '800', color: C.gold },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  tileOn: { borderColor: C.gold, backgroundColor: '#2a2414' },
  tileTxt: { color: C.text, fontSize: 14.5, fontWeight: '600', flex: 1 },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: C.muted, alignItems: 'center', justifyContent: 'center' },
  boxOn: { borderColor: C.gold, backgroundColor: C.gold },
  tick: { color: '#1b1408', fontSize: 12, fontWeight: '900', lineHeight: 14 },
  moon: { color: C.gold, fontSize: 44, textAlign: 'center', marginTop: 30 },
});
