import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { INDOOR, type Act, type ArtKind, type Scene, type TimeOfDay } from '@/content/scenes';
import { Actor3D, type ActorMode } from '@/game/Actor3D';
import { Motif } from './SceneArt';

/**
 * A scene as a short film: a full-screen parallax set (sky, sun or moon, hills or a room),
 * a slow camera push, living details (clouds, birds, stars, rain, steam, dust in the light)
 * and the faceless character acting the scene out. Calls onDone when the action ends.
 */

const rnd = (k: number) => {
  const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const SKY: Record<TimeOfDay, [string, string, string]> = {
  dawn: ['#1c2440', '#5a5a86', '#f0a77a'],
  morning: ['#6fa9d8', '#b9dcf0', '#fbe7c4'],
  day: ['#3f93d4', '#8cc6ec', '#d8eef8'],
  sunset: ['#2c1d44', '#b0506a', '#f4a35c'],
  night: ['#03060f', '#0b1530', '#1d2a55'],
};
const HILLS: Record<TimeOfDay, [string, string, string]> = {
  dawn: ['#3a3a5e', '#2a2a48', '#232737'],
  morning: ['#9ec3a8', '#6fa37a', '#5f8f5a'],
  day: ['#8cbfa0', '#5e9a6a', '#558a50'],
  sunset: ['#7a3d5a', '#4a2a44', '#3a2234'],
  night: ['#141c3a', '#0d1430', '#0a0f22'],
};
const WALL: Record<TimeOfDay, [string, string]> = {
  dawn: ['#4a4560', '#5a4a40'],
  morning: ['#efe2c8', '#b98a5e'],
  day: ['#f3e8d2', '#c4966a'],
  sunset: ['#d9a07a', '#8a5a40'],
  night: ['#2e2840', '#3a2c28'],
};

/** loop 0→1 forever */
function useLoop(ms: number) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [v, ms]);
  return v;
}
/** the loop shifted by a phase, mapped from a to b (wraps around) */
function wrap(v: Animated.Value, phase: number, a: number, b: number) {
  const p = Math.min(0.99, Math.max(0.01, phase));
  return v.interpolate({ inputRange: [0, 1 - p, 1 - p + 0.0001, 1], outputRange: [a + (b - a) * p, b, a, a + (b - a) * p] });
}

// ───────────── the set ─────────────
function Backdrop({ W, H, FLOOR, time, indoor }: { W: number; H: number; FLOOR: number; time: TimeOfDay; indoor: boolean }) {
  const [a, b, c] = SKY[time];
  const [far, near, ground] = HILLS[time];
  const night = time === 'night';
  const sun =
    time === 'dawn'
      ? { x: 0.25, y: FLOOR - 50, r: 24, col: '#ffc89a' }
      : time === 'morning'
        ? { x: 0.78, y: H * 0.2, r: 28, col: '#fff0b8' }
        : time === 'day'
          ? { x: 0.5, y: H * 0.11, r: 32, col: '#fffbe0' }
          : time === 'sunset'
            ? { x: 0.68, y: FLOOR - 70, r: 46, col: '#ffb070' }
            : { x: 0.78, y: H * 0.15, r: 24, col: '#fff3c4' };
  const HH = H * 1.4;
  if (indoor) {
    const [wall, floor] = WALL[time];
    const wx = W * 0.08,
      wy = H * 0.12,
      ww = W * 0.3,
      wh = H * 0.17;
    return (
      <Svg width={W} height={HH} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={a} />
            <Stop offset="0.6" stopColor={b} />
            <Stop offset="1" stopColor={c} />
          </LinearGradient>
          <LinearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={wall} stopOpacity={0.85} />
            <Stop offset="1" stopColor={wall} />
          </LinearGradient>
          <LinearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#fff6d8" stopOpacity={night ? 0 : 0.35} />
            <Stop offset="1" stopColor="#fff6d8" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={W} height={HH} fill="url(#wall)" />
        {/* window to the sky */}
        <Rect x={wx - 6} y={wy - 6} width={ww + 12} height={wh + 12} rx={4} fill="#6b4a2e" />
        <Rect x={wx} y={wy} width={ww} height={wh} fill="url(#sky)" />
        <Circle cx={wx + ww * 0.7} cy={wy + wh * 0.35} r={12} fill={sun.col} />
        {night && <Circle cx={wx + ww * 0.7 + 6} cy={wy + wh * 0.35 - 4} r={11} fill={b} />}
        <Path d={`M${wx + ww / 2} ${wy} v${wh} M${wx} ${wy + wh / 2} h${ww}`} stroke="#6b4a2e" strokeWidth={4} />
        <Path d={`M${wx - 14} ${wy - 12} q${ww * 0.18} ${wh * 0.6} 0 ${wh + 30} h-10 v-${wh + 30}z`} fill="#a04a3a" opacity={0.9} />
        <Path d={`M${wx + ww + 14} ${wy - 12} q-${ww * 0.18} ${wh * 0.6} 0 ${wh + 30} h10 v-${wh + 30}z`} fill="#a04a3a" opacity={0.9} />
        {/* light falling through the window */}
        <Path d={`M${wx} ${wy} L${wx + ww} ${wy} L${wx + ww + W * 0.45} ${FLOOR} L${wx + W * 0.2} ${FLOOR}z`} fill="url(#beam)" />
        {/* floor */}
        <Rect x={0} y={FLOOR - 8} width={W} height={10} fill="#00000033" />
        <Rect x={0} y={FLOOR} width={W} height={HH - FLOOR} fill={floor} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Path key={k} d={`M0 ${FLOOR + 14 + k * k * 9} H${W}`} stroke="#00000022" strokeWidth={2} />
        ))}
        {night && <Rect width={W} height={HH} fill="#0a0820" opacity={0.25} />}
      </Svg>
    );
  }
  return (
    <Svg width={W} height={HH} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={a} />
          <Stop offset="0.55" stopColor={b} />
          <Stop offset="1" stopColor={c} />
        </LinearGradient>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={sun.col} stopOpacity={0.55} />
          <Stop offset="1" stopColor={sun.col} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={W} height={FLOOR + 4} fill="url(#sky)" />
      <Circle cx={W * sun.x} cy={sun.y} r={sun.r * 3.2} fill="url(#glow)" />
      <Circle cx={W * sun.x} cy={sun.y} r={sun.r} fill={sun.col} />
      {night && <Circle cx={W * sun.x + 9} cy={sun.y - 6} r={sun.r * 0.92} fill={a} />}
      <Path d={`M0 ${FLOOR - 70} q${W * 0.18} -60 ${W * 0.38} -18 t${W * 0.36} -10 t${W * 0.3} 6 V${FLOOR + 2} H0z`} fill={far} opacity={0.9} />
      <Path d={`M0 ${FLOOR - 26} q${W * 0.25} -38 ${W * 0.5} -6 t${W * 0.5} -12 V${FLOOR + 2} H0z`} fill={near} />
      <Rect x={0} y={FLOOR} width={W} height={HH - FLOOR} fill={ground} />
      <Rect x={0} y={FLOOR} width={W} height={6} fill="#ffffff" opacity={0.06} />
    </Svg>
  );
}

// ───────────── living details ─────────────
function Clouds({ W, H, time }: { W: number; H: number; time: TimeOfDay }) {
  const v = useLoop(80000);
  const col = time === 'sunset' ? '#f6c0a0' : time === 'dawn' ? '#c9b8d0' : '#ffffff';
  return (
    <>
      {[0, 1, 2, 3].map((k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute',
            top: H * (0.06 + k * 0.07),
            left: 0,
            opacity: 0.75 - k * 0.1,
            transform: [{ translateX: wrap(v, rnd(k + 3), -200, W + 40) }, { scale: 1 - k * 0.15 }],
          }}
        >
          <View style={{ width: 150, height: 44 }}>
            <View style={[cs.puff, { backgroundColor: col, left: 0, top: 16, width: 150, height: 28 }]} />
            <View style={[cs.puff, { backgroundColor: col, left: 26, top: 2, width: 60, height: 40 }]} />
            <View style={[cs.puff, { backgroundColor: col, left: 70, top: 8, width: 50, height: 32 }]} />
          </View>
        </Animated.View>
      ))}
    </>
  );
}

function Birds({ W, H }: { W: number; H: number }) {
  const v = useLoop(16000);
  const flap = useLoop(520);
  const wing = flap.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, -0.5, 1] });
  return (
    <>
      {[0, 1, 2].map((k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute',
            top: H * (0.14 + k * 0.035),
            left: 0,
            transform: [{ translateX: wrap(v, 0.15 + k * 0.05, -40, W + 40) }, { translateY: k * 6 }, { scaleY: wing }],
          }}
        >
          <Svg width={26} height={12}>
            <Path d="M1 8 q6 -7 12 0 q6 -7 12 0" stroke="#1d1a22" strokeWidth={2.2} fill="none" strokeLinecap="round" />
          </Svg>
        </Animated.View>
      ))}
    </>
  );
}

function Stars({ W, H, FLOOR }: { W: number; H: number; FLOOR: number }) {
  const v = useLoop(3200);
  return (
    <>
      {Array.from({ length: 40 }, (_, k) => {
        const tw = wrap(v, rnd(k + 70), 0, 1).interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.25, 1, 0.25] });
        const r = 1 + rnd(k + 71) * 2;
        return (
          <Animated.View
            key={k}
            style={{
              position: 'absolute',
              left: rnd(k + 72) * W,
              top: rnd(k + 73) * (FLOOR - 110) + 20,
              width: r * 2,
              height: r * 2,
              borderRadius: r,
              backgroundColor: '#fff6d8',
              opacity: tw,
            }}
          />
        );
      })}
    </>
  );
}

function Rain({ W, H }: { W: number; H: number }) {
  const v = useLoop(800);
  return (
    <>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#1b2a3a', opacity: 0.28 }]} />
      {Array.from({ length: 46 }, (_, k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute',
            left: rnd(k + 90) * (W + 60) - 30,
            top: 0,
            width: 1.6,
            height: 20,
            backgroundColor: '#cfe6ff',
            opacity: 0.55,
            transform: [{ translateY: wrap(v, rnd(k + 91), -40, H) }, { rotate: '12deg' }],
          }}
        />
      ))}
    </>
  );
}

/** gusts: streaks and leaves racing across the screen */
function Wind({ W, H }: { W: number; H: number }) {
  const v = useLoop(1400);
  const leaves = useLoop(2300);
  return (
    <>
      {Array.from({ length: 14 }, (_, k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute',
            top: rnd(k + 140) * H * 0.7,
            left: 0,
            width: 50 + rnd(k + 141) * 70,
            height: 1.4,
            borderRadius: 1,
            backgroundColor: '#ffffff',
            opacity: 0.35,
            transform: [{ translateX: wrap(v, rnd(k + 142), -140, W + 40) }],
          }}
        />
      ))}
      {Array.from({ length: 10 }, (_, k) => (
        <Animated.View
          key={`l${k}`}
          style={{
            position: 'absolute',
            top: H * 0.25 + rnd(k + 150) * H * 0.4,
            left: 0,
            width: 9,
            height: 5,
            borderRadius: 4,
            backgroundColor: ['#6f9a3a', '#c9a23a', '#a86a2a'][k % 3],
            transform: [
              { translateX: wrap(leaves, rnd(k + 151), -20, W + 20) },
              { translateY: leaves.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -18, 6, -10, 0] }) },
              { rotate: leaves.interpolate({ inputRange: [0, 1], outputRange: [`${k * 40}deg`, `${k * 40 + 720}deg`] }) },
            ],
          }}
        />
      ))}
    </>
  );
}

/** a white flash every few seconds */
function Lightning() {
  const v = useLoop(4200);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: '#eef4ff', opacity: v.interpolate({ inputRange: [0, 0.6, 0.62, 0.66, 0.68, 0.74, 1], outputRange: [0, 0, 0.75, 0.1, 0.55, 0, 0] }) },
      ]}
    />
  );
}

function Steam({ x, y }: { x: number; y: number }) {
  const v = useLoop(2800);
  return (
    <>
      {[0, 1, 2].map((k) => {
        const p = wrap(v, k / 3 + 0.02, 0, 1);
        return (
          <Animated.View
            key={k}
            style={{
              position: 'absolute',
              left: x - 8 + (k - 1) * 7,
              top: y - 10,
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: '#ffffff',
              opacity: p.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.45, 0] }),
              transform: [
                { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, -60] }) },
                { translateX: p.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 6, -4] }) },
                { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.6, 2.2] }) },
              ],
            }}
          />
        );
      })}
    </>
  );
}

function Drops({ x, y }: { x: number; y: number }) {
  const v = useLoop(900);
  return (
    <>
      {[0, 1, 2, 3].map((k) => {
        const p = wrap(v, k / 4 + 0.02, 0, 1);
        return (
          <Animated.View
            key={k}
            style={{
              position: 'absolute',
              left: x - 3,
              top: y,
              width: 6,
              height: 9,
              borderRadius: 3,
              backgroundColor: '#8fd0ff',
              opacity: p.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
              transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, 46] }) }],
            }}
          />
        );
      })}
    </>
  );
}

/** floating golden motes: dust in a sunbeam, or fireflies at night */
function Motes({ x0, y0, w, h, color }: { x0: number; y0: number; w: number; h: number; color: string }) {
  const v = useLoop(9000);
  return (
    <>
      {Array.from({ length: 18 }, (_, k) => {
        const p = wrap(v, rnd(k + 40), 0, 1);
        const r = 1.5 + rnd(k + 41) * 2;
        return (
          <Animated.View
            key={k}
            style={{
              position: 'absolute',
              left: x0 + rnd(k + 42) * w,
              top: y0 + rnd(k + 43) * h,
              width: r * 2,
              height: r * 2,
              borderRadius: r,
              backgroundColor: color,
              opacity: p.interpolate({ inputRange: [0, 0.3, 0.7, 1], outputRange: [0, 0.9, 0.9, 0] }),
              transform: [
                { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [20, -40] }) },
                { translateX: p.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 10, -6] }) },
              ],
            }}
          />
        );
      })}
    </>
  );
}

// ───────────── the character ─────────────
const CH = 112;
/** the 3D figure's square stage; its feet sit at 90% of the height */
const BOX = 210;
type Pose = { legA: number; legB: number; armA: number; armB: number };
const STAND: Pose = { legA: 0, legB: 0, armA: 8, armB: -8 };
const DUA: Pose = { legA: 0, legB: 0, armA: 125, armB: -125 };
const SIT: Pose = { legA: -80, legB: -80, armA: -40, armB: 40 };
const WASH: Pose = { legA: 0, legB: 0, armA: -70, armB: 70 };

function Limb({ w, h, top, left, angle, color }: { w: number; h: number; top: number; left: number; angle: Animated.AnimatedInterpolation<string> | string; color: string }) {
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top,
        left,
        width: w,
        height: h,
        borderRadius: w / 2,
        backgroundColor: color,
        transform: [{ translateY: -h / 2 }, { rotate: angle }, { translateY: h / 2 }],
      }}
    />
  );
}

function Body({
  legA,
  legB,
  armA,
  armB,
}: {
  legA: Animated.AnimatedInterpolation<string> | string;
  legB: Animated.AnimatedInterpolation<string> | string;
  armA: Animated.AnimatedInterpolation<string> | string;
  armB: Animated.AnimatedInterpolation<string> | string;
}) {
  return (
    <>
      <Limb w={10} h={36} top={74} left={16} angle={legA} color="#3a3a46" />
      <Limb w={10} h={36} top={74} left={28} angle={legB} color="#2f2f3a" />
      <View style={{ position: 'absolute', top: 24, left: 9, width: 36, height: 58, borderRadius: 12, backgroundColor: '#f1ede4' }} />
      <Limb w={9} h={34} top={30} left={4} angle={armA} color="#e6dfd0" />
      <Limb w={9} h={34} top={30} left={41} angle={armB} color="#e6dfd0" />
      <View style={{ position: 'absolute', top: 0, left: 15, width: 24, height: 26, borderRadius: 12, backgroundColor: '#c99a72' }} />
      <View style={{ position: 'absolute', top: -1, left: 15, width: 24, height: 10, borderTopLeftRadius: 12, borderTopRightRadius: 12, backgroundColor: '#ffffff' }} />
    </>
  );
}

function Walker({ walk }: { walk: Animated.Value }) {
  const i = [0, 0.25, 0.5, 0.75, 1];
  return (
    <Animated.View style={{ width: 54, height: CH, transform: [{ translateY: walk.interpolate({ inputRange: i, outputRange: [0, -3, 0, -3, 0] }) }] }}>
      <Body
        legA={walk.interpolate({ inputRange: i, outputRange: ['0deg', '24deg', '0deg', '-24deg', '0deg'] })}
        legB={walk.interpolate({ inputRange: i, outputRange: ['0deg', '-24deg', '0deg', '24deg', '0deg'] })}
        armA={walk.interpolate({ inputRange: i, outputRange: ['8deg', '-18deg', '8deg', '28deg', '8deg'] })}
        armB={walk.interpolate({ inputRange: i, outputRange: ['-8deg', '18deg', '-8deg', '-28deg', '-8deg'] })}
      />
    </Animated.View>
  );
}

function Posed({ pose, drop }: { pose: Pose; drop: number }) {
  const breathe = useLoop(3200);
  return (
    <Animated.View style={{ width: 54, height: CH, transform: [{ translateY: drop }, { scaleY: breathe.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.015, 1] }) }] }}>
      <Body legA={`${pose.legA}deg`} legB={`${pose.legB}deg`} armA={`${pose.armA}deg`} armB={`${pose.armB}deg`} />
    </Animated.View>
  );
}

// ───────────── the film ─────────────
type Phase = 'walk' | 'busy' | 'act' | 'done';

type Props = {
  /** changes with every scene: the set and the moves restart, the figure stays */
  sceneKey: string;
  art: ArtKind;
  time: TimeOfDay;
  act: Act;
  fx?: Scene['fx'];
  at: number;
  /** move the camera up to make room for the dua sheet */
  lifted?: boolean;
  /** a backdrop only (for choices): the character just stands there */
  idle?: boolean;
  onDone?: () => void;
};

export function StoryFilm({ sceneKey, art, time, act, at, fx, lifted, idle, onDone }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const FLOOR = H * 0.62;
  const indoor = INDOOR.includes(art);
  const outdoorSky = !indoor;

  // the motif (the scene's subject) stands on the floor line
  const mw = W * 1.02;
  const mh = (mw * 240) / 380;
  const mLeft = (W - mw) / 2;
  const mTop = FLOOR - mh * (226 / 240);
  const at380 = (x: number, y: number) => ({ x: mLeft + (x / 380) * mw, y: mTop + (y / 240) * mh });

  // waking and sleeping happen on the mattress: centred on the bed, raised to its top
  const onBed = art === 'bed' && (act === 'lie' || act === 'wake') && !idle;
  const bedLift = onBed ? FLOOR - at380(0, 168).y : 0;
  const target = onBed ? at380(168, 0).x : at * W;

  // camera
  const cam = useState(() => new Animated.Value(0))[0];
  const lift = useState(() => new Animated.Value(lifted ? 1 : 0))[0];
  const fadeIn = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    cam.setValue(0);
    fadeIn.setValue(0);
    Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    Animated.timing(cam, { toValue: 1, duration: 9000, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [sceneKey, cam, fadeIn]);
  useEffect(() => {
    Animated.spring(lift, { toValue: lifted ? 1 : 0, friction: 9, tension: 40, useNativeDriver: true }).start();
  }, [lifted, lift]);

  // the character: walk in → (a short activity) → the end pose, scene by scene.
  // The same figure stays on screen for the whole story; each scene only resets its moves.
  const S = 1.45;
  const first: Phase = idle ? 'act' : 'walk';
  const [ph, setPh] = useState<{ key: string; v: Phase }>({ key: sceneKey, v: first });
  const phase = ph.key === sceneKey ? ph.v : first;
  const x = useState(() => new Animated.Value(idle || act === 'wake' ? target : -60))[0];
  const walk = useState(() => new Animated.Value(0))[0];
  const fade = useState(() => new Animated.Value(1))[0];
  const lie = useState(() => new Animated.Value(act === 'wake' && !idle ? 1 : 0))[0];
  const done = useRef('');
  const busyAct = act === 'dress' || act === 'eat' || act === 'type';
  // the first scene waits (at most 5 s) for the 3D figure, so its action is seen; later scenes never wait
  const [ready, setReady] = useState(false);
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 5000);
    return () => clearTimeout(t);
  }, []);
  const go = ready || waited;

  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);
  const finish = useCallback((key: string) => {
    if (done.current === key) return;
    done.current = key;
    setPh({ key, v: 'done' });
    onDoneRef.current?.();
  }, []);

  useEffect(() => {
    const key = sceneKey;
    // a fresh start for this scene
    x.setValue(idle || act === 'wake' ? target : -60);
    walk.setValue(0);
    fade.setValue(1);
    lie.setValue(act === 'wake' && !idle ? 1 : 0);
    if (idle || !go) return;
    const loop = Animated.loop(Animated.timing(walk, { toValue: 1, duration: 560, easing: Easing.linear, useNativeDriver: true }));
    const seq: Animated.CompositeAnimation[] = [Animated.delay(450)];
    if (act === 'wake') {
      // lying in bed a moment, then sitting up and standing beside it
      seq.push(Animated.delay(900), Animated.timing(lie, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }), Animated.delay(250));
    } else {
      loop.start();
      seq.push(Animated.timing(x, { toValue: target, duration: 2700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }));
    }
    const after: Animated.CompositeAnimation[] = [];
    if (act === 'enter' || act === 'board') after.push(Animated.timing(fade, { toValue: 0, duration: 700, useNativeDriver: true }));
    if (act === 'lie') after.push(Animated.delay(300), Animated.timing(lie, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }));
    const anim = Animated.sequence(seq);
    let rest: Animated.CompositeAnimation | null = null;
    // a safety net: whatever happens to the animations, the scene ends and its dua appears
    const guard = setTimeout(() => finish(key), 12000);
    anim.start(({ finished }) => {
      loop.stop();
      walk.setValue(0);
      if (!finished) return;
      if (busyAct) {
        // do the thing (dress, eat, work) for a moment before the dua
        setPh({ key, v: 'busy' });
        rest = Animated.delay(2600);
        rest.start(({ finished: f }) => {
          if (!f) return;
          setPh({ key, v: 'act' });
          rest = Animated.delay(900);
          rest.start(({ finished: g }) => g && finish(key));
        });
        return;
      }
      setPh({ key, v: 'act' });
      rest = Animated.sequence([...after, Animated.delay(900)]);
      rest.start(({ finished: f }) => f && finish(key));
    });
    return () => {
      clearTimeout(guard);
      anim.stop();
      loop.stop();
      rest?.stop();
    };
  }, [sceneKey, idle, act, target, busyAct, go, x, walk, lie, fade, finish]);

  const skip = () => {
    if (idle || done.current === sceneKey) return;
    x.stopAnimation();
    x.setValue(target);
    walk.setValue(0);
    if (act === 'enter' || act === 'board') fade.setValue(0);
    lie.setValue(act === 'lie' ? 1 : 0);
    finish(sceneKey);
  };

  const seated = !idle && phase !== 'walk' && (act === 'sit' || act === 'eat' || act === 'type') && art !== 'office';

  // what the 3D figure does in each moment of the scene
  const mode3d: ActorMode = idle
    ? 'idle'
    : phase === 'walk'
      ? act === 'wake'
        ? 'lie'
        : 'walk'
      : phase === 'busy'
        ? act === 'dress'
          ? 'dress'
          : act === 'eat'
            ? 'eat'
            : 'type'
        : act === 'sit' || act === 'eat' || act === 'type'
          ? 'sitdua'
          : act === 'wash'
            ? 'wash'
            : act === 'lie'
              ? 'lie'
              : act === 'enter' || act === 'board'
                ? 'idle'
                : 'dua';

  const pose = idle ? STAND : act === 'sit' || act === 'eat' || act === 'type' ? SIT : act === 'wash' ? WASH : act === 'lie' || act === 'enter' || act === 'board' ? STAND : DUA;

  // effects
  const steam = { meal: [190, 150], dates: [190, 160], friends: [206, 156], sickbed: [114, 150], office: [314, 124] }[art as string];
  const birds = outdoorSky && (time === 'morning' || time === 'day' || time === 'sunset') && !fx;
  const stars = outdoorSky && (time === 'night' || time === 'dawn');
  const motes = indoor ? time !== 'night' || art === 'masjid_in' : time === 'night' || art === 'evening' || art === 'lantern';

  const worldScale = Animated.add(cam.interpolate({ inputRange: [0, 1], outputRange: [1.16, 1.02] }), lift.interpolate({ inputRange: [0, 1], outputRange: [0, -0.06] }));

  return (
    <Pressable onPress={skip} style={StyleSheet.absoluteFill} accessibilityHint="Tap to skip">
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: fadeIn,
            transform: [
              { translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -H * 0.24] }) },
              { translateX: cam.interpolate({ inputRange: [0, 1], outputRange: [W * 0.05, 0] }) },
              { scale: worldScale },
            ],
          },
        ]}
      >
        <Backdrop W={W} H={H} FLOOR={FLOOR} time={time} indoor={indoor} />
        {outdoorSky && time !== 'night' && !fx && <Clouds W={W} H={H} time={time} />}
        {fx && <Clouds W={W} H={H} time="dawn" />}
        {stars && <Stars W={W} H={H} FLOOR={FLOOR} />}
        {birds && <Birds W={W} H={H} />}

        <Svg width={mw} height={mh} viewBox="0 0 380 240" style={{ position: 'absolute', left: mLeft, top: mTop }}>
          <Motif kind={art} />
        </Svg>

        {steam && <Steam {...at380(steam[0], steam[1])} />}
        {art === 'water' && <Drops {...at380(192, 118)} />}

        {/* character: the 3D mocap figure; the drawn one stands in while it loads */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: FLOOR + 6 - BOX * 0.9,
            width: BOX,
            height: BOX,
            opacity: fade,
            transform: [{ translateX: Animated.add(x, -BOX / 2) }],
          }}
        >
          {/* a low wooden stool to sit on, where the scene has no chair of its own */}
          {seated && (
            <Svg width={56} height={50} viewBox="0 0 56 50" style={{ position: 'absolute', left: BOX / 2 - 30, top: BOX * 0.9 - 44 }}>
              <Rect x={2} y={4} width={52} height={9} rx={4} fill="#8a5a36" />
              <Rect x={2} y={4} width={52} height={3} rx={2} fill="#a8744a" />
              <Rect x={7} y={12} width={6} height={36} rx={2} fill="#6e4528" />
              <Rect x={43} y={12} width={6} height={36} rx={2} fill="#6e4528" />
              <Rect x={10} y={30} width={36} height={4} rx={2} fill="#6e4528" />
            </Svg>
          )}
          {/* up onto the mattress while lying (driven from JS, like the 3D pose that follows it) */}
          <Animated.View style={{ flex: 1, transform: [{ translateY: lie.interpolate({ inputRange: [0, 1], outputRange: [0, -bedLift] }) }] }}>
            <Actor3D
              lie={lie}
              onReady={() => setReady(true)}
              mode={mode3d}
              light={time === 'night' ? 'night' : time === 'sunset' || time === 'dawn' ? 'warm' : 'day'}
              style={{ width: BOX, height: BOX }}
              fallback={
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: BOX / 2 - 27,
                    top: BOX * 0.9 - CH / 2 - (CH / 2) * S,
                    width: 54,
                    height: CH,
                    transform: [
                      { translateY: lie.interpolate({ inputRange: [0, 1], outputRange: [0, onBed ? 50 : 14] }) },
                      { rotate: lie.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-90deg'] }) },
                      { scale: S },
                    ],
                  }}
                >
                  {phase === 'walk' ? <Walker walk={walk} /> : <Posed pose={pose} drop={(act === 'sit' || act === 'eat' || act === 'type') && !idle ? 22 : 0} />}
                </Animated.View>
              }
            />
          </Animated.View>
        </Animated.View>

        {motes && <Motes x0={W * 0.1} y0={H * 0.2} w={W * 0.8} h={FLOOR - H * 0.25} color={time === 'night' ? '#d8ff9a' : '#ffe7a8'} />}
        {(fx === 'rain' || fx === 'storm') && <Rain W={W} H={H * 1.3} />}
        {fx === 'wind' && <Wind W={W} H={H} />}
        {fx === 'storm' && <Lightning />}
      </Animated.View>

      {/* soft vignette so overlaid text stays readable */}
      <Svg width={W} height={H} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id="vig" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity={0.6} />
            <Stop offset="0.22" stopColor="#000" stopOpacity={0} />
            <Stop offset="0.7" stopColor="#000" stopOpacity={0} />
            <Stop offset="1" stopColor="#000" stopOpacity={0.55} />
          </LinearGradient>
        </Defs>
        <Rect width={W} height={H} fill="url(#vig)" />
      </Svg>
    </Pressable>
  );
}

const cs = StyleSheet.create({
  puff: { position: 'absolute', borderRadius: 30 },
});
