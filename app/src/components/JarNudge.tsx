import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { C, DuaBlock, Txt } from './ui';
import { JAR_CATS, weekDua, type JarCat } from '@/content/jar';
import { fromKey } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { useApp, type JarDua } from '@/lib/store';

/** days between reminders: about twice a week */
const EVERY = 3;
const dayNo = (key: string) => Math.round(fromKey(key).getTime() / 86_400_000);

/**
 * Which sealed kind to remind about today, if a reminder is due: every few days while any dua is
 * still waiting. Only the kind is named, never the dua's own words.
 */
export function jarNudgeDue(duas: JarDua[], nudgeAt: string, today: string): JarCat | null {
  const waiting = duas.filter((d) => d.status === 'waiting');
  if (!waiting.length) return null;
  // the first reminder comes a few days after the newest dua was sealed
  const from = nudgeAt || waiting.reduce((a, d) => (d.at > a ? d.at : a), '');
  if (dayNo(today) - dayNo(from) < EVERY) return null;
  const cats = [...new Set(waiting.map((d) => d.cat))].sort();
  return cats[dayNo(today) % cats.length];
}

export function JarNudge({ cat, today }: { cat: JarCat; today: string }) {
  const { t, l } = useT();
  const setApp = useApp((x) => x.set);
  const recite = useApp((x) => x.recite);
  const c = JAR_CATS.find((x) => x.id === cat);
  const dua = weekDua(cat, Math.floor(dayNo(today) / 7));
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.spring(v, { toValue: 1, friction: 7, tension: 50, useNativeDriver: true }).start();
  }, [v]);
  const close = (then?: () => void) =>
    Animated.timing(v, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => {
      setApp({ jarNudgeAt: today });
      then?.();
    });
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.65] }) }]} />
      <View style={j.wrap} pointerEvents="box-none">
        <Animated.View
          style={[
            j.pop,
            {
              opacity: v,
              transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }],
            },
          ]}
        >
          <ScrollView contentContainerStyle={{ gap: 12 }} style={{ maxHeight: 560 }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 44 }}>{c?.icon ?? '🫙'}</Text>
              <Text style={j.title}>{t('jarNudgeTitle')}</Text>
            </View>
            <Txt style={j.txt}>{t('jarNudgeText', { k: c ? l(c.label) : '' })}</Txt>
            <View style={j.duaBox}>
              <DuaBlock id={dua} compact />
            </View>
          </ScrollView>
          <Pressable
            onPress={() => {
              recite(dua, true);
              close();
            }}
            style={j.btn}
          >
            <Text style={j.btnTxt}>{t('jarNudgeRead')}</Text>
          </Pressable>
          <Pressable onPress={() => close(() => router.push('/jar'))} style={{ alignItems: 'center', paddingVertical: 8 }}>
            <Text style={{ color: C.muted, fontSize: 15 }}>{t('jarNudgeOpen')}</Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const j = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: 18 },
  pop: { backgroundColor: '#161a2c', borderRadius: 26, borderWidth: 1, borderColor: '#e8c27a66', padding: 18, gap: 6 },
  title: { color: '#fff', fontSize: 24, fontWeight: '800', textAlign: 'center', marginTop: 4 },
  txt: { fontSize: 15, lineHeight: 22 },
  duaBox: { backgroundColor: '#0e1322', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#ffffff14' },
  btn: { backgroundColor: C.gold, borderRadius: 16, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  btnTxt: { color: '#1b1408', fontWeight: '800', fontSize: 16 },
});
