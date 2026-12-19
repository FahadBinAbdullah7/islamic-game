import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Button, C, DuaBlock, SourceLinks } from '@/components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Actor3D } from '@/game/Actor3D';
import { dateKey } from '@/lib/hijri';
import { named, useT } from '@/lib/i18n';
import { currentPrayerDay, fmtTime, WAQT_NAMES } from '@/lib/prayer';
import { releaseLockScreen } from '@/lib/prayerAlarm';
import { REMINDER_LINES } from '@/content/reminders';
import { useApp, usePrayerCall, usePrayerSettings, type CallWaqt } from '@/lib/store';

/**
 * The prayer reminder as a short animated story: the sky of that prayer's hour, the call
 * rippling out from the minaret, a figure walking to the masjid and raising his hands —
 * then the dua for this moment rises up, with a way to the prayer's game afterwards.
 */

type Look = {
  birds: boolean;
  mist: boolean;
  sky: [string, string, string];
  hills: [string, string];
  body: 'sun' | 'moon';
  sunX: number;
  sunY: number;
  sun: string;
  stars: boolean;
  light: 'day' | 'warm' | 'night';
  glow: string;
};
const LOOK: Record<CallWaqt, Look> = {
  fajr: {
    birds: true,
    mist: true,
    sky: ['#141a3a', '#4a3a6a', '#f2a07a'],
    hills: ['#2a2a4a', '#1a1c34'],
    body: 'moon',
    sunX: 0.78,
    sunY: 0.16,
    sun: '#f6efd8',
    stars: true,
    light: 'warm',
    glow: '#ffd59a',
  },
  dhuhr: {
    birds: true,
    mist: false,
    sky: ['#2f7fc4', '#7fbbe6', '#d6ecf6'],
    hills: ['#6f9f7a', '#4f7f58'],
    body: 'sun',
    sunX: 0.5,
    sunY: 0.1,
    sun: '#fff4c4',
    stars: false,
    light: 'day',
    glow: '#fff3c0',
  },
  asr: {
    birds: true,
    mist: false,
    sky: ['#4f86b8', '#a9c9d8', '#f6d9a0'],
    hills: ['#8a8f5a', '#6a6a40'],
    body: 'sun',
    sunX: 0.74,
    sunY: 0.2,
    sun: '#ffe6a0',
    stars: false,
    light: 'day',
    glow: '#ffe3a0',
  },
  maghrib: {
    birds: true,
    mist: false,
    sky: ['#2a1a44', '#b0506a', '#f7a85a'],
    hills: ['#5a2a44', '#3a1a30'],
    body: 'sun',
    sunX: 0.24,
    sunY: 0.39,
    sun: '#ffb46a',
    stars: false,
    light: 'warm',
    glow: '#ffc27a',
  },
  isha: {
    birds: false,
    mist: false,
    sky: ['#03060f', '#0b1530', '#1d2a55'],
    hills: ['#121a36', '#0a1024'],
    body: 'moon',
    sunX: 0.2,
    sunY: 0.14,
    sun: '#f1ecd8',
    stars: true,
    light: 'night',
    glow: '#ffd98a',
  },
  tahajjud: {
    birds: false,
    mist: true,
    sky: ['#010208', '#060c22', '#121c44'],
    hills: ['#0c1228', '#060a18'],
    body: 'moon',
    sunX: 0.74,
    sunY: 0.1,
    sun: '#e8e4d0',
    stars: true,
    light: 'night',
    glow: '#ffd98a',
  },
};

/** birds crossing the sky (flying home at Maghrib) */
function Birds({ W, H, drift }: { W: number; H: number; drift: Animated.Value }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => (
        <Animated.Text
          key={k}
          style={{
            position: 'absolute',
            top: H * (0.2 + (k % 3) * 0.03),
            left: 0,
            color: '#1a1a2a',
            fontSize: 14 + (k % 2) * 4,
            opacity: 0.55,
            transform: [{ translateX: Animated.modulo(Animated.add(Animated.multiply(drift, 6), k * 0.17), 1).interpolate({ inputRange: [0, 1], outputRange: [-40, W + 40] }) }],
          }}
        >
          ︶
        </Animated.Text>
      ))}
    </>
  );
}

/** a band of morning mist over the ground */
function Mist({ W, FLOOR, drift }: { W: number; FLOOR: number; drift: Animated.Value }) {
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: -W * 0.2,
        top: FLOOR - 50,
        width: W * 1.4,
        height: 90,
        borderRadius: 45,
        backgroundColor: '#ffffff',
        opacity: 0.12,
        transform: [{ translateX: drift.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-20, 20, -20] }) }],
      }}
    />
  );
}

const rnd = (k: number) => {
  const x = Math.sin(k * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};

function Stars({ W, H, tw }: { W: number; H: number; tw: Animated.Value }) {
  return (
    <>
      {Array.from({ length: 40 }, (_, k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute',
            left: rnd(k) * W,
            top: rnd(k + 50) * H * 0.45,
            width: 2 + (k % 3),
            height: 2 + (k % 3),
            borderRadius: 2,
            backgroundColor: '#fff',
            opacity: tw.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.25 + rnd(k + 9) * 0.5, 1, 0.25 + rnd(k + 9) * 0.5] }),
          }}
        />
      ))}
    </>
  );
}

function Clouds({ W, H, drift }: { W: number; H: number; drift: Animated.Value }) {
  return (
    <>
      {[0, 1, 2].map((k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute',
            top: H * (0.22 + k * 0.06),
            left: 0,
            transform: [{ translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [-160 + k * 90, W + 60 - k * 40] }) }],
            opacity: 0.55 - k * 0.12,
          }}
        >
          <View style={{ width: 120, height: 30, borderRadius: 16, backgroundColor: '#ffffff' }} />
          <View style={{ position: 'absolute', left: 26, top: -14, width: 56, height: 36, borderRadius: 20, backgroundColor: '#ffffff' }} />
        </Animated.View>
      ))}
    </>
  );
}

/** the masjid on the right; its door glows and the call ripples out from the minaret */
function Masjid({ W, FLOOR, look, wave }: { W: number; FLOOR: number; look: Look; wave: Animated.Value }) {
  const w = W * 0.56;
  const h = w * 0.78;
  const left = W - w - 6;
  const top = FLOOR - h;
  const tipX = left + w * 0.86;
  const tipY = top + h * 0.02;
  return (
    <>
      {[0, 1, 2].map((k) => {
        const v = Animated.modulo(Animated.add(wave, k / 3), 1);
        return (
          <Animated.View
            key={k}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: tipX - 60,
              top: tipY - 60,
              width: 120,
              height: 120,
              borderRadius: 60,
              borderWidth: 2,
              borderColor: look.glow,
              opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
              transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.2, 2.6] }) }],
            }}
          />
        );
      })}
      <Svg width={w} height={h} viewBox="0 0 200 156" style={{ position: 'absolute', left, top }}>
        <Defs>
          <LinearGradient id="mw" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#f4ead6" />
            <Stop offset="1" stopColor="#cdbb9c" />
          </LinearGradient>
          <RadialGradient id="door" cx="50%" cy="60%" r="70%">
            <Stop offset="0" stopColor="#fff6d6" />
            <Stop offset="1" stopColor={look.glow} />
          </RadialGradient>
        </Defs>
        {/* minaret */}
        <Rect x={164} y={18} width={14} height={138} fill="url(#mw)" />
        <Rect x={160} y={52} width={22} height={6} rx={2} fill="#bfae8e" />
        <Path d="M162 18 L171 0 L180 18 Z" fill="#2f6f5a" />
        {/* hall and dome */}
        <Rect x={20} y={78} width={140} height={78} fill="url(#mw)" />
        <Path d="M46 80 Q46 30 90 24 Q134 30 134 80 Z" fill="#2f6f5a" />
        <Path d="M90 24 V12" stroke="#e3b04b" strokeWidth={2} />
        <Circle cx={90} cy={10} r={3} fill="#e3b04b" />
        {/* arched windows, lit from inside */}
        {[38, 62, 118, 142].map((x) => (
          <Path key={x} d={`M${x - 7} 120 V104 Q${x} 94 ${x + 7} 104 V120 Z`} fill={look.light === 'day' ? '#9c8a6a' : look.glow} opacity={look.light === 'day' ? 0.7 : 0.9} />
        ))}
        <Path d="M76 156 V118 Q90 100 104 118 V156 Z" fill="url(#door)" />
      </Svg>
    </>
  );
}

export function PrayerCall() {
  const { t, l, n, lang } = useT();
  const userName = useApp((x) => x.name);
  const call = usePrayerCall((x) => x.call);
  const close = usePrayerCall((x) => x.show);
  const settings = usePrayerSettings();
  const { width: W, height: H } = useWindowDimensions();
  const ins = useSafeAreaInsets();
  const FLOOR = H * 0.47;

  const enter = useState(() => new Animated.Value(0))[0];
  const walk = useState(() => new Animated.Value(0))[0];
  const sheet = useState(() => new Animated.Value(0))[0];
  const loop = useState(() => new Animated.Value(0))[0];
  const drift = useState(() => new Animated.Value(0))[0];
  const [arrived, setArrived] = useState(false);
  // the walk waits for the 3D figure (slow phones need a moment); after 6 s the dua comes anyway
  const [actorReady, setActorReady] = useState(false);
  const [gaveUp, setGaveUp] = useState(false);
  const go = actorReady || gaveUp;

  useEffect(() => {
    if (!call) return;
    enter.setValue(0);
    walk.setValue(0);
    sheet.setValue(0);
    const anims = [
      Animated.timing(enter, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.loop(Animated.timing(loop, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: true })),
      Animated.loop(Animated.timing(drift, { toValue: 1, duration: 40000, easing: Easing.linear, useNativeDriver: true })),
    ];
    anims.forEach((a) => a.start());
    const timer = setTimeout(() => setGaveUp(true), 6000);
    return () => {
      anims.forEach((a) => a.stop());
      clearTimeout(timer);
      setArrived(false);
      setActorReady(false);
      setGaveUp(false);
    };
  }, [call, enter, walk, sheet, loop, drift]);

  // walk to the masjid, stop, raise the hands; then the dua rises
  useEffect(() => {
    if (!call || !go) return;
    const story = Animated.timing(walk, { toValue: 1, duration: actorReady ? 4200 : 1, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    story.start(({ finished }) => {
      if (!finished) return;
      setArrived(true);
      Animated.spring(sheet, { toValue: 1, friction: 9, tension: 40, delay: actorReady ? 700 : 0, useNativeDriver: true }).start();
    });
    return () => story.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- start once, when the figure (or the timeout) is ready
  }, [call, go]);

  if (!call) return null;
  const look = LOOK[call.waqt];
  const night = call.waqt === 'tahajjud';
  const w = call.waqt === 'tahajjud' ? t('tahajjudName') : l(WAQT_NAMES[call.waqt]);
  const soon = call.phase === 'soon';
  const ending = call.phase === 'ending';
  // the waqt's own times, as the alarm (or the app) worked them out
  const range = call.start && call.end ? { start: new Date(call.start), end: new Date(call.end) } : null;
  const s0 = range ? n(fmtTime(range.start, lang)) : '';
  const e0 = range ? n(fmtTime(range.end, lang)) : '';
  const lead = call.lead ?? 10;
  const a0 = call.azan ? n(fmtTime(new Date(call.azan), lang)) : s0;
  const title = night
    ? t('tahajjudTitle')
    : soon
      ? call.est
        ? t('azanAboutTitle', { w, a: a0 })
        : t('azanSoonTitle', { w, m: n(lead) })
      : ending
        ? t('waqtEndingTitle', { w, m: n(lead) })
        : t('remindTitle', { w });
  const line = night
    ? t('tahajjudBody')
    : soon
      ? t(call.est ? 'azanAboutLine' : 'azanSoonLine', { w, a: a0 })
      : ending
        ? t('waqtEndingLine', { w, e: e0 })
        : range
          ? t('prayStartLine', { w, e: e0 })
          : t('remindLine', { w });
  // a short verse or hadith (older reminders may still carry a dua id)
  const line0 = REMINDER_LINES[call.dua] ?? (night ? REMINDER_LINES.r_night : undefined);
  const dismiss = () => {
    // back behind the lock screen, if an alarm brought the screen up over it
    releaseLockScreen(false);
    Animated.timing(enter, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => close(null));
  };
  const play = () => {
    releaseLockScreen(true);
    close(null);
    if (settings && call.waqt !== 'tahajjud') router.push({ pathname: '/waqt/[id]', params: { id: call.waqt, day: dateKey(currentPrayerDay(new Date(), settings)) } });
  };
  // tap the scene to skip straight to the dua
  const skip = () => {
    walk.stopAnimation();
    walk.setValue(1);
    setArrived(true);
    Animated.spring(sheet, { toValue: 1, friction: 9, tension: 40, useNativeDriver: true }).start();
  };

  const BOX = Math.min(220, W * 0.55);
  const sunSize = look.body === 'sun' ? 70 : 54;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: enter, backgroundColor: look.sky[0] }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={skip}>
        {/* sky */}
        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={look.sky[0]} />
              <Stop offset="0.35" stopColor={look.sky[1]} />
              <Stop offset="0.52" stopColor={look.sky[2]} />
            </LinearGradient>
            <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={look.sun} stopOpacity={0.55} />
              <Stop offset="1" stopColor={look.sun} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={W} height={H} fill="url(#sky)" />
          <Circle cx={look.sunX * W} cy={look.sunY * H + sunSize / 2} r={sunSize * 1.6} fill="url(#halo)" />
        </Svg>
        {look.stars && <Stars W={W} H={H} tw={loop} />}
        <Animated.View
          style={{
            position: 'absolute',
            left: look.sunX * W - sunSize / 2,
            top: look.sunY * H,
            width: sunSize,
            height: sunSize,
            borderRadius: sunSize / 2,
            backgroundColor: look.sun,
            transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }],
          }}
        />
        {look.body === 'moon' && (
          <View
            style={{
              position: 'absolute',
              left: look.sunX * W - sunSize / 2 + 14,
              top: look.sunY * H - 6,
              width: sunSize,
              height: sunSize,
              borderRadius: sunSize / 2,
              backgroundColor: look.sky[0],
            }}
          />
        )}
        {!look.stars && <Clouds W={W} H={H} drift={drift} />}
        {look.birds && <Birds W={W} H={H} drift={drift} />}

        {/* hills and ground */}
        <Svg width={W} height={H - FLOOR + 80} style={{ position: 'absolute', left: 0, top: FLOOR - 80 }} viewBox={`0 0 ${W} ${H - FLOOR + 80}`}>
          <Path d={`M0 60 Q${W * 0.25} 20 ${W * 0.5} 55 T${W} 40 V${H} H0 Z`} fill={look.hills[0]} opacity={0.8} />
          <Defs>
            <LinearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={look.hills[1]} />
              <Stop offset="1" stopColor="#05070d" />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={80} width={W} height={H} fill="url(#gr)" />
          {/* the path to the masjid door */}
          <Path d={`M${W * 0.62} 82 L${W * 0.7} 82 L${W * 0.42} ${H - FLOOR + 80} L${-W * 0.1} ${H - FLOOR + 80} Z`} fill="#ffffff" opacity={0.07} />
          <Rect x={0} y={80} width={W} height={2} fill="#ffffff" opacity={0.1} />
        </Svg>
        <Masjid W={W} FLOOR={FLOOR + 2} look={look} wave={loop} />
        {look.mist && <Mist W={W} FLOOR={FLOOR} drift={loop} />}

        {/* the walker */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: FLOOR + 4 - BOX * 0.9,
            left: 0,
            width: BOX,
            height: BOX,
            transform: [{ translateX: walk.interpolate({ inputRange: [0, 1], outputRange: [-BOX * 0.6, W * 0.3 - BOX / 2] }) }],
          }}
        >
          <Actor3D mode={arrived ? 'dua' : 'walk'} light={look.light} style={{ width: BOX, height: BOX }} onReady={() => setActorReady(true)} />
        </Animated.View>

        {/* the call */}
        <Animated.View style={[pc.head, { top: ins.top + 56, opacity: enter }]}>
          <Text style={pc.kicker}>{soon ? t('azanKicker') : ending ? t('endingKicker') : t('remindKicker')}</Text>
          <Text style={pc.title}>{named(title, userName, lang)}</Text>
          {range && (
            <View style={pc.times}>
              <Text style={pc.timesTxt}>{`🕰 ${t('waqtFromTo', { w, s: s0, e: e0 })}`}</Text>
            </View>
          )}
          <Text style={pc.sub}>{line}</Text>
        </Animated.View>
      </Pressable>

      {/* the dua rises */}
      <Animated.View
        pointerEvents={arrived ? 'auto' : 'none'}
        style={[
          pc.sheet,
          { maxHeight: H * 0.5, paddingBottom: 30 + ins.bottom, opacity: sheet, transform: [{ translateY: sheet.interpolate({ inputRange: [0, 1], outputRange: [H * 0.4, 0] }) }] },
        ]}
      >
        <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
          <View style={pc.grip} />
          {line0 ? (
            <View style={pc.lineBox}>
              <Text style={pc.lineAr}>{line0.ar}</Text>
              {lang !== 'ar' && <Text style={pc.lineMean}>{line0.mean[lang]}</Text>}
              <SourceLinks source={line0.source} arabic={line0.ar} />
            </View>
          ) : (
            <>
              <Text style={pc.duaHead}>{t('remindDuaHead')}</Text>
              {night && <SourceLinks source="Sahih al-Bukhari 1145" />}
              <DuaBlock id={call.dua} compact links />
            </>
          )}
          {!night && <Text style={pc.play}>{t('remindPlay', { w })}</Text>}
          <Button label={night ? t('standNow') : soon ? t('wuduNow') : t('prayNow')} onPress={dismiss} />
          {!night && <Button kind="ghost" label={t('playNow')} onPress={play} />}
        </ScrollView>
      </Animated.View>

      <Pressable onPress={dismiss} hitSlop={14} style={[pc.close, { top: ins.top + 10 }]} accessibilityRole="button" accessibilityLabel={t('close')}>
        <Text style={{ color: '#fff', fontSize: 22, opacity: 0.85 }}>×</Text>
      </Pressable>
    </Animated.View>
  );
}

const pc = StyleSheet.create({
  lineBox: { gap: 10, paddingVertical: 6, alignItems: 'center' },
  lineAr: { color: '#fff', fontSize: 26, lineHeight: 46, textAlign: 'center', writingDirection: 'rtl' },
  lineMean: { color: '#ffffffd8', fontSize: 15, lineHeight: 22, textAlign: 'center' },
  head: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    backgroundColor: '#050816b3',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#ffffff1f',
  },
  kicker: { color: '#ffffffcc', fontSize: 12, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },
  title: { color: '#ffffff', fontSize: 26, fontWeight: '800', textAlign: 'center', marginTop: 6, textShadowColor: '#0008', textShadowRadius: 8 },
  sub: { color: '#e9ecf5', fontSize: 15, textAlign: 'center', marginTop: 6, lineHeight: 21, textShadowColor: '#0008', textShadowRadius: 6 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0d1328f2',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 18,
    paddingBottom: 30,
    borderWidth: 1,
    borderColor: '#5b4a22',
  },
  grip: { alignSelf: 'center', width: 44, height: 4, borderRadius: 2, backgroundColor: '#ffffff30' },
  duaHead: { color: C.gold, fontSize: 13, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', textAlign: 'center' },
  times: { marginTop: 10, backgroundColor: '#e3b04b26', borderColor: '#e3b04b66', borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  timesTxt: { color: '#ffe3a0', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  play: { color: C.text, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  close: { position: 'absolute', top: 44, right: 16, width: 36, height: 36, borderRadius: 18, backgroundColor: '#00000040', alignItems: 'center', justifyContent: 'center' },
});
