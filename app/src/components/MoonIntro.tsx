import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import SunCalc from 'suncalc';
import { C } from './ui';
import { MoonView } from './MoonView';
import { addDays, HIJRI_MONTHS, startOfDay, toHijri } from '@/lib/hijri';
import { useT, type StrKey } from '@/lib/i18n';
import { moonAt } from '@/lib/moon';
import { useApp, type MoonView as MoonViewMode } from '@/lib/store';

const rnd = (k: number) => {
  const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** the evening of a day: 40 minutes after sunset there, or 7 pm without a location */
function eveningOf(day: Date, loc: { lat: number; lng: number } | null) {
  const noon = new Date(day);
  noon.setHours(12, 0, 0, 0);
  if (loc) {
    const sunset = SunCalc.getTimes(noon, loc.lat, loc.lng).sunset;
    if (!Number.isNaN(sunset.getTime())) return new Date(sunset.getTime() + 40 * 60_000);
  }
  noon.setHours(19);
  return noon;
}

function Stars({ W, H }: { W: number; H: number }) {
  const tw = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.loop(Animated.timing(tw, { toValue: 1, duration: 5200, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [tw]);
  return (
    <>
      {Array.from({ length: 70 }, (_, k) => {
        const r = 0.6 + rnd(k + 3) * 1.3;
        const ph = rnd(k + 9);
        const op = tw.interpolate({
          inputRange: [0, ph * 0.5, ph * 0.5 + 0.25, 1],
          outputRange: [0.25 + rnd(k) * 0.5, 0.9, 0.2, 0.25 + rnd(k) * 0.5],
        });
        return (
          <Animated.View
            key={k}
            style={{ position: 'absolute', left: rnd(k + 1) * W, top: rnd(k + 2) * H * 0.7, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: '#f6f1ff', opacity: op }}
          />
        );
      })}
    </>
  );
}

function ShootingStar({ W }: { W: number }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([Animated.delay(3800), Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }), Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true })]),
    );
    a.start();
    return () => a.stop();
  }, [v]);
  return (
    <Animated.View
      style={{
        position: 'absolute', top: 90, left: W * 0.15, width: 90, height: 1.6, borderRadius: 1, backgroundColor: '#fff',
        opacity: v.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 0.9, 0.5, 0] }),
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, W * 0.5] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 110] }) }, { rotate: '24deg' }],
      }}
    />
  );
}

/** a quiet skyline: hills and a masjid with a minaret */
function Skyline({ W }: { W: number }) {
  const h = 150;
  return (
    <Svg width={W} height={h} viewBox={`0 0 400 150`} preserveAspectRatio="none" style={{ position: 'absolute', bottom: 0, left: 0 }}>
      <Path d="M0 90 Q80 60 160 84 T320 76 T400 82 V150 H0Z" fill="#0f1630" />
      <Path d="M0 112 Q100 92 200 108 T400 100 V150 H0Z" fill="#0a0f22" />
      {/* masjid */}
      <Path d="M262 112 h70 v-22 q-35 -38 -70 0z" fill="#070b18" />
      <Path d="M297 70 l2 -8 l2 8z" fill="#070b18" />
      <Path d="M342 112 v-62 h8 v62z M340 50 h12 l-6 -12z" fill="#070b18" />
      <Path d="M0 150 H400 V128 Q200 118 0 128Z" fill="#05070f" />
    </Svg>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[ms.chip, active && ms.chipOn]}>
      <Text style={[ms.chipTxt, active && { color: C.gold }]}>{label}</Text>
    </Pressable>
  );
}

export function MoonIntro({ onClose }: { onClose: () => void }) {
  const { t, n, lang } = useT();
  const { width: W, height: H } = useWindowDimensions();
  const location = useApp((x) => x.location);
  const view = useApp((x) => x.moonView);
  const hijriOffset = useApp((x) => x.hijriOffset);
  const setApp = useApp((x) => x.set);
  const [dayShift, setDayShift] = useState(0);
  const [adjusting, setAdjusting] = useState(false);

  const day = useMemo(() => addDays(startOfDay(new Date()), dayShift), [dayShift]);
  const useLoc = view === 'location' && location ? location : null;
  const moon = useMemo(() => moonAt(eveningOf(day, useLoc), view, useLoc), [day, view, useLoc]);
  const hijri = toHijri(day, hijriOffset);

  // the drawn moon eases to its target: a sweep from dark on opening, a glide between days
  const [shown, setShown] = useState({ fraction: 0, lit: moon.litRotation, face: moon.faceRotation });
  const from = useRef(shown);
  useEffect(() => {
    const start = from.current;
    const dLit = ((((moon.litRotation - start.lit) % 360) + 540) % 360) - 180;
    const dFace = ((((moon.faceRotation - start.face) % 360) + 540) % 360) - 180;
    const t0 = Date.now();
    const dur = start.fraction === 0 ? 2600 : 700;
    let raf = 0;
    const step = () => {
      const p = Math.min(1, (Date.now() - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const next = { fraction: start.fraction + (moon.fraction - start.fraction) * e, lit: start.lit + dLit * e, face: start.face + dFace * e };
      from.current = next;
      setShown(next);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [moon]);

  // entrance: the sky fades in, the moon rises, then the words
  const enter = useState(() => new Animated.Value(0))[0];
  const words = useState(() => new Animated.Value(0))[0];
  const breathe = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.sequence([
      Animated.timing(enter, { toValue: 1, duration: 1400, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(words, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    b.start();
    return () => b.stop();
  }, [enter, words, breathe]);

  const size = Math.min(W * 0.62, 280);
  const dateLabel = day.toLocaleDateString(lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const pct = Math.round(moon.fraction * 100);
  let note: string;
  if (moon.id === 'full') note = t('fullTonight');
  else if (moon.id === 'new' || moon.daysToNew < 1.5) note = t('lookForCrescent');
  else if (moon.waxing) note = t('fullIn', { n: Math.max(1, Math.round(moon.daysToFull)) });
  else note = t('newIn', { n: Math.max(1, Math.round(moon.daysToNew)) });
  const place = useLoc ? t('seenFrom', { p: location!.label.split(',')[0] }) : `${t(view === 'south' ? 'moonSouth' : 'moonNorth')} · ${t('moonManualNote')}`;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: enter }]}>
        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="night" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#02040c" />
              <Stop offset="0.55" stopColor="#0b1433" />
              <Stop offset="1" stopColor="#1c2550" />
            </LinearGradient>
          </Defs>
          <Rect width={W} height={H} fill="url(#night)" />
        </Svg>
        <Stars W={W} H={H} />
        <ShootingStar W={W} />
        <Skyline W={W} />
      </Animated.View>

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <Animated.View style={{ alignItems: 'center', marginTop: 18, opacity: words }}>
          <Text style={ms.kicker}>{dayShift === 0 ? t('tonightsMoon') : t('moonOn', { d: dateLabel })}</Text>
          <Text style={ms.hijri}>
            {n(hijri.day)} {HIJRI_MONTHS[lang][hijri.month - 1]} {n(hijri.year)}
          </Text>
          <Text style={ms.greg}>{day.toLocaleDateString(lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Text>
        </Animated.View>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View
            style={{
              opacity: enter,
              transform: [
                { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [90, 0] }) },
                { scale: Animated.add(enter.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }), breathe.interpolate({ inputRange: [0, 1], outputRange: [0, 0.02] })) },
              ],
            }}
          >
            <MoonView size={size} fraction={shown.fraction} litRotation={shown.lit} faceRotation={shown.face} id="intro" />
          </Animated.View>
        </View>

        <Animated.View style={{ paddingHorizontal: 22, gap: 10, opacity: words, transform: [{ translateY: words.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>
          <View style={ms.row}>
            <Pressable onPress={() => setDayShift((d) => d - 1)} hitSlop={14} style={ms.arrow} accessibilityLabel="previous day">
              <Text style={ms.arrowTxt}>‹</Text>
            </Pressable>
            <View style={{ alignItems: 'center', flex: 1 }}>
              <Text style={ms.phase}>{t(`moon_${moon.id}` as StrKey)}</Text>
              <Text style={ms.sub}>
                {t('moonLit', { p: n(pct) })} · {note}
              </Text>
              <Text style={ms.easy}>{t(`moonEasy_${moon.id}` as StrKey)}</Text>
            </View>
            <Pressable onPress={() => setDayShift((d) => d + 1)} hitSlop={14} style={ms.arrow} accessibilityLabel="next day">
              <Text style={ms.arrowTxt}>›</Text>
            </Pressable>
          </View>
          <Pressable onPress={() => setAdjusting((a) => !a)}>
            <Text style={ms.place}>
              {place} · <Text style={{ color: C.gold }}>{t('adjust')} ⚙︎</Text>
            </Text>
          </Pressable>

          {adjusting && (
            <View style={ms.panel}>
              <Text style={ms.panelTitle}>{t('moonView')}</Text>
              <View style={ms.chips}>
                {location && <Chip label={`📍 ${t('moonMyLocation')}`} active={view === 'location'} onPress={() => setApp({ moonView: 'location' as MoonViewMode })} />}
                <Chip label={t('moonNorth')} active={view === 'north' || (view === 'location' && !location)} onPress={() => setApp({ moonView: 'north' })} />
                <Chip label={t('moonSouth')} active={view === 'south'} onPress={() => setApp({ moonView: 'south' })} />
              </View>
              <Text style={ms.panelTitle}>{t('hijriAdjust')}</Text>
              <View style={ms.chips}>
                {[-2, -1, 0, 1, 2].map((o) => (
                  <Chip key={o} label={o > 0 ? `+${n(o)}` : n(o)} active={hijriOffset === o} onPress={() => setApp({ hijriOffset: o })} />
                ))}
              </View>
            </View>
          )}

          <Pressable onPress={onClose} style={({ pressed }) => [ms.btn, pressed && { opacity: 0.85 }]}>
            <Text style={ms.btnTxt}>{t('continue')}</Text>
          </Pressable>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const ms = StyleSheet.create({
  kicker: { color: '#b9c3e6', fontSize: 14, letterSpacing: 1.2, textTransform: 'uppercase' },
  hijri: { color: C.gold, fontSize: 28, fontWeight: '700', marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  arrow: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: '#ffffff30', alignItems: 'center', justifyContent: 'center' },
  arrowTxt: { color: '#fff', fontSize: 26, lineHeight: 30 },
  phase: { color: '#fff', fontSize: 24, fontWeight: '700', textAlign: 'center' },
  greg: { color: '#c9d2ea', fontSize: 14, marginTop: 2 },
  easy: { color: '#dfe6f5', fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 6 },
  sub: { color: '#d6dcf2', fontSize: 14, marginTop: 4, textAlign: 'center' },
  place: { color: '#8f9ac2', fontSize: 12.5, textAlign: 'center' },
  panel: { backgroundColor: '#0c132bcc', borderRadius: 16, borderWidth: 1, borderColor: '#ffffff1f', padding: 12, gap: 8 },
  panelTitle: { color: '#d6dcf2', fontSize: 13, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 18, borderWidth: 1, borderColor: '#ffffff30' },
  chipOn: { borderColor: C.gold, backgroundColor: '#2a241455' },
  chipTxt: { color: '#e8ecf8', fontSize: 13 },
  btn: { backgroundColor: C.gold, paddingVertical: 15, borderRadius: 16, alignItems: 'center', marginTop: 4, marginBottom: 8 },
  btnTxt: { color: '#1b1408', fontWeight: '700', fontSize: 16 },
});
