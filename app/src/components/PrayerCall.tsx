import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Button, C, DuaBlock } from '@/components/ui';
import { dateKey } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { currentPrayerDay, WAQT_NAMES } from '@/lib/prayer';
import { usePrayerCall, usePrayerSettings } from '@/lib/store';

/** a masjid under a glowing lantern: the picture at the top of the reminder card */
function Lantern({ glow }: { glow: Animated.Value }) {
  return (
    <View style={{ width: 160, height: 120, alignItems: 'center', justifyContent: 'flex-end' }}>
      {[0, 1, 2].map((k) => (
        <Animated.View
          key={k}
          style={[
            pc.ring,
            {
              opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.55 - k * 0.15, 0] }),
              transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.6 + k * 0.25, 1.6 + k * 0.3] }) }],
            },
          ]}
        />
      ))}
      <Svg width={160} height={110} viewBox="0 0 160 110">
        <Defs>
          <RadialGradient id="lamp" cx="50%" cy="40%" r="60%">
            <Stop offset="0" stopColor="#fff6d6" />
            <Stop offset="0.5" stopColor="#f3c75f" />
            <Stop offset="1" stopColor="#c0841f" />
          </RadialGradient>
        </Defs>
        {/* masjid */}
        <Path d="M40 110 V72 Q40 50 80 40 Q120 50 120 72 V110 Z" fill="#1a2140" />
        <Rect x={22} y={56} width={8} height={54} fill="#1a2140" />
        <Path d="M20 58 L26 44 L32 58 Z" fill="#1a2140" />
        <Rect x={130} y={56} width={8} height={54} fill="#1a2140" />
        <Path d="M128 58 L134 44 L140 58 Z" fill="#1a2140" />
        <Path d="M70 110 V88 Q80 76 90 88 V110 Z" fill="#f3c75f" opacity={0.85} />
        {/* crescent on the dome */}
        <Path d="M83 22 A8 8 0 1 0 83 36 A6 6 0 1 1 83 22 Z" fill="#f3c75f" />
        <Circle cx={80} cy={40} r={2} fill="#f3c75f" />
      </Svg>
    </View>
  );
}

/** the animated card shown when a prayer reminder arrives or is tapped */
export function PrayerCall() {
  const { t, l } = useT();
  const call = usePrayerCall((x) => x.call);
  const close = usePrayerCall((x) => x.show);
  const settings = usePrayerSettings();
  const enter = useState(() => new Animated.Value(0))[0];
  const glow = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!call) return;
    enter.setValue(0);
    Animated.spring(enter, { toValue: 1, friction: 7, tension: 55, useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.timing(glow, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [call, enter, glow]);

  if (!call) return null;
  const w = l(WAQT_NAMES[call.waqt]);
  const dismiss = () => {
    Animated.timing(enter, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => close(null));
  };
  const play = () => {
    close(null);
    if (settings) router.push({ pathname: '/waqt/[id]', params: { id: call.waqt, day: dateKey(currentPrayerDay(new Date(), settings)) } });
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000000c0', opacity: enter }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} />
      </Animated.View>
      <View style={pc.center} pointerEvents="box-none">
        <Animated.View
          style={[
            pc.card,
            {
              opacity: enter,
              transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [120, 0] }) }, { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
            },
          ]}
        >
          <ScrollView contentContainerStyle={{ alignItems: 'stretch', gap: 10 }} showsVerticalScrollIndicator={false}>
            <View style={{ alignItems: 'center' }}>
              <Lantern glow={glow} />
            </View>
            <Text style={pc.title}>{t('remindTitle', { w })}</Text>
            <View style={pc.duaBox}>
              <DuaBlock id={call.dua} compact links />
            </View>
            <Text style={pc.play}>🎮 {t('remindPlay', { w })}</Text>
            <Button label={`🕌 ${t('prayNow')}`} onPress={dismiss} />
            <Button kind="ghost" label={`▶ ${t('playNow')}`} onPress={play} />
          </ScrollView>
        </Animated.View>
      </View>
    </View>
  );
}

const pc = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', padding: 20 },
  card: { maxHeight: '88%', backgroundColor: '#0d1328', borderRadius: 26, padding: 18, borderWidth: 1, borderColor: '#5b4a22' },
  ring: { position: 'absolute', top: 6, width: 90, height: 90, borderRadius: 45, borderWidth: 2, borderColor: '#f3c75f' },
  title: { color: C.gold, fontSize: 21, fontWeight: '800', textAlign: 'center' },
  duaBox: { backgroundColor: '#ffffff08', borderRadius: 16, padding: 12 },
  play: { color: C.text, fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
