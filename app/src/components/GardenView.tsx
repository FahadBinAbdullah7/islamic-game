import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { MoonView } from './MoonView';
import { dateKey, startOfDay } from '@/lib/hijri';
import { moonAt } from '@/lib/moon';
import type { GardenItem, GardenKind } from '@/lib/store';

/**
 * The garden as a living scene: a painted sky (day or night), drifting clouds or twinkling
 * stars, the sun or tonight's moon, rolling hills, a brook, and everything the player has
 * earned planted across the meadow, each one moving on its own: trees and palms sway,
 * flowers nod, lanterns flicker, ponds ripple. Butterflies and birds by day, fireflies by night.
 */

export type GardenMode = 'day' | 'night';

const rand = (i: number) => {
  const x = Math.sin(i * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};

function useLoop(ms: number, delay = 0) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: true }));
    const id = setTimeout(() => a.start(), delay);
    return () => {
      clearTimeout(id);
      a.stop();
    };
  }, [v, ms, delay]);
  return v;
}
/** a smooth back-and-forth from a linear loop */
const swing = (v: Animated.Value, a: number, flip = false) =>
  v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: (flip ? [0, -a, 0, a, 0] : [0, a, 0, -a, 0]).map((x) => `${x}deg`) });

// ───────────── the things that grow ─────────────
const SIZE: Record<GardenKind, [number, number]> = {
  tree: [70, 92], flower: [20, 30], palm: [66, 96], lantern: [26, 62], bench: [52, 28], stream: [74, 28], star: [16, 16], crescent: [26, 26],
};

function Tree({ v }: { v: number }) {
  const sets = [
    ['#2f6b34', '#3f8a3f', '#6fb55a'],
    ['#2c5f3a', '#3b7f4c', '#79b86a'],
    ['#3a6e2c', '#55933a', '#9cc95a'],
  ][v % 3];
  if (v % 4 === 3)
    // a slim cypress
    return (
      <Svg width={70} height={92} viewBox="0 0 70 92">
        <Rect x={33} y={70} width={4} height={22} fill="#5a3e28" />
        <Path d="M35 4 C50 30 50 60 35 78 C20 60 20 30 35 4Z" fill={sets[0]} />
        <Path d="M35 10 C45 32 45 56 35 72 C30 56 30 32 35 10Z" fill={sets[1]} />
        <Path d="M38 16 C42 30 42 44 38 56" stroke={sets[2]} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.8} />
      </Svg>
    );
  return (
    <Svg width={70} height={92} viewBox="0 0 70 92">
      <Defs>
        <LinearGradient id="bark" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#4a3220" />
          <Stop offset="1" stopColor="#7a5636" />
        </LinearGradient>
      </Defs>
      <Path d="M31 92 L33 56 L28 46 M33 60 L40 48 M33 56 L37 92Z" fill="url(#bark)" stroke="#5a3e28" strokeWidth={3} strokeLinejoin="round" />
      <Circle cx={35} cy={36} r={24} fill={sets[0]} />
      <Circle cx={22} cy={44} r={15} fill={sets[0]} />
      <Circle cx={49} cy={42} r={16} fill={sets[0]} />
      <Circle cx={33} cy={30} r={19} fill={sets[1]} />
      <Circle cx={47} cy={34} r={12} fill={sets[1]} />
      <Circle cx={28} cy={22} r={10} fill={sets[2]} opacity={0.9} />
      <Circle cx={44} cy={26} r={6} fill={sets[2]} opacity={0.7} />
      {v % 3 === 1 && [0, 1, 2, 3].map((k) => <Circle key={k} cx={20 + k * 10} cy={40 + (k % 2) * 8} r={2.6} fill="#e4573f" />)}
    </Svg>
  );
}

function Flower({ v }: { v: number }) {
  const c = ['#f2b33a', '#e45a8a', '#ffffff', '#c79bf2', '#ff7a5a'][v % 5];
  return (
    <Svg width={20} height={30} viewBox="0 0 20 30">
      <Path d="M10 30 Q9 20 10 12" stroke="#3f8a3a" strokeWidth={1.8} fill="none" />
      <Path d="M10 22 q-6 -2 -7 -6 q5 0 7 4" fill="#4f9a44" />
      {[0, 72, 144, 216, 288].map((a) => (
        <Ellipse key={a} cx={10 + Math.cos((a * Math.PI) / 180) * 3.6} cy={9 + Math.sin((a * Math.PI) / 180) * 3.6} rx={3.4} ry={2.4} rotation={a} originX={10 + Math.cos((a * Math.PI) / 180) * 3.6} originY={9 + Math.sin((a * Math.PI) / 180) * 3.6} fill={c} />
      ))}
      <Circle cx={10} cy={9} r={2.2} fill="#f7d35a" />
    </Svg>
  );
}

function Palm() {
  return (
    <Svg width={66} height={96} viewBox="0 0 66 96">
      <Path d="M32 96 C34 70 30 46 35 26" stroke="#7a5636" strokeWidth={7} fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => <Path key={k} d={`M${29 + k * 0.4} ${88 - k * 9} h7`} stroke="#5e4028" strokeWidth={1.5} />)}
      <G>
        {[
          'M35 26 Q14 14 2 30', 'M35 26 Q56 14 64 32', 'M35 26 Q20 4 6 10', 'M35 26 Q50 4 62 12', 'M35 26 Q34 6 28 0', 'M35 26 Q12 26 6 44', 'M35 26 Q58 28 62 46',
        ].map((d, k) => (
          <Path key={k} d={d} stroke={k % 2 ? '#3f8a3a' : '#2f7a34'} strokeWidth={5} strokeLinecap="round" fill="none" />
        ))}
        {[0, 1, 2, 3].map((k) => <Circle key={k} cx={32 + (k % 2) * 5} cy={30 + Math.floor(k / 2) * 4} r={2.6} fill="#a0522d" />)}
      </G>
    </Svg>
  );
}

function Lantern() {
  return (
    <Svg width={26} height={62} viewBox="0 0 26 62">
      <Rect x={12} y={20} width={2.5} height={42} fill="#2b1d14" />
      <Path d="M5 12 h16 l-2 -5 h-12z" fill="#3a2a1c" />
      <Rect x={6} y={12} width={14} height={16} rx={3} fill="#ffd27a" />
      <Rect x={9} y={14} width={8} height={12} rx={2} fill="#fff4cc" />
      <Rect x={5} y={27} width={16} height={3} rx={1} fill="#3a2a1c" />
      <Circle cx={13} cy={5} r={2} fill="#3a2a1c" />
    </Svg>
  );
}

function Bench() {
  return (
    <Svg width={52} height={28} viewBox="0 0 52 28">
      <Rect x={4} y={4} width={44} height={4} rx={2} fill="#9a7148" />
      <Rect x={4} y={10} width={44} height={4} rx={2} fill="#8a6644" />
      <Rect x={2} y={16} width={48} height={4} rx={2} fill="#a87c50" />
      <Rect x={6} y={20} width={3} height={8} fill="#5a3e28" />
      <Rect x={43} y={20} width={3} height={8} fill="#5a3e28" />
    </Svg>
  );
}

function Pond() {
  return (
    <Svg width={74} height={28} viewBox="0 0 74 28">
      <Ellipse cx={37} cy={16} rx={35} ry={10} fill="#3d7f8f" />
      <Ellipse cx={37} cy={15} rx={31} ry={8} fill="#5fb0c8" />
      <Ellipse cx={30} cy={13} rx={12} ry={2.5} fill="#bfe8f2" opacity={0.7} />
      {[6, 10, 64, 68].map((x, k) => <Path key={k} d={`M${x} 20 q1 -10 ${k % 2 ? 3 : -2} -16`} stroke="#4f8a3a" strokeWidth={1.6} fill="none" />)}
      <Ellipse cx={50} cy={17} rx={5} ry={2} fill="#4f9a44" />
      <Circle cx={51} cy={16} r={1.6} fill="#f6b6d0" />
    </Svg>
  );
}

function Sparkle() {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Path d="M8 0 L9.6 6.4 L16 8 L9.6 9.6 L8 16 L6.4 9.6 L0 8 L6.4 6.4Z" fill="#fff6d8" />
    </Svg>
  );
}

function Crescent() {
  return (
    <Svg width={26} height={26} viewBox="0 0 26 26">
      <Path d="M17 3 A10 10 0 1 0 17 23 A13 13 0 0 1 17 3Z" fill="#ffe9a8" />
    </Svg>
  );
}

// ───────────── one planted item, alive ─────────────
type Clocks = { slow: Animated.Value; mid: Animated.Value; fast: Animated.Value; flicker: Animated.Value; twinkle: Animated.Value };

function Planted({ item, i, x, y, scale, clocks, night, isNew, delay }: { item: GardenItem; i: number; x: number; y: number; scale: number; clocks: Clocks; night: boolean; isNew: boolean; delay: number }) {
  const [w, h] = SIZE[item.kind];
  const grow = useState(() => new Animated.Value(isNew ? 0 : 1))[0];
  useEffect(() => {
    if (isNew) Animated.spring(grow, { toValue: 1, friction: 5, tension: 40, delay, useNativeDriver: true }).start();
  }, [grow, isNew, delay]);

  const flip = i % 2 === 1;
  let rotate: Animated.AnimatedInterpolation<string> | string = '0deg';
  if (item.kind === 'tree') rotate = swing(i % 3 ? clocks.slow : clocks.mid, 1.6, flip);
  if (item.kind === 'palm') rotate = swing(clocks.mid, 2.6, flip);
  if (item.kind === 'flower') rotate = swing(clocks.fast, 7, flip);

  const body = (() => {
    switch (item.kind) {
      case 'tree': return <Tree v={i} />;
      case 'flower': return <Flower v={i} />;
      case 'palm': return <Palm />;
      case 'lantern': return <Lantern />;
      case 'bench': return <Bench />;
      case 'stream': return <Pond />;
      case 'star': return <Sparkle />;
      case 'crescent': return <Crescent />;
    }
  })();

  const sky = item.kind === 'star' || item.kind === 'crescent';
  const twinkle = sky
    ? clocks.twinkle.interpolate({ inputRange: [0, 0.5, 1], outputRange: flip ? [1, 0.45, 1] : [0.5, 1, 0.5] })
    : 1;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity: twinkle,
        transform: [{ scale: Animated.multiply(grow, scale) }, { translateY: h / 2 }, { rotate }, { translateY: -h / 2 }],
      }}
    >
      {/* lantern light: a warm halo that flickers, brighter at night */}
      {item.kind === 'lantern' && (
        <Animated.View
          style={{
            position: 'absolute', left: w / 2 - 22, top: -2, width: 44, height: 44, borderRadius: 22, backgroundColor: '#ffcf6b',
            opacity: clocks.flicker.interpolate({ inputRange: [0, 0.3, 0.5, 0.8, 1], outputRange: night ? [0.4, 0.55, 0.35, 0.6, 0.4] : [0.12, 0.18, 0.1, 0.2, 0.12] }),
          }}
        />
      )}
      {/* a ripple that spreads across ponds */}
      {item.kind === 'stream' && (
        <Animated.View
          style={{
            position: 'absolute', left: 22, top: 10, width: 30, height: 12, borderRadius: 15, borderWidth: 1, borderColor: '#e6f8ff',
            opacity: clocks.mid.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] }),
            transform: [{ scale: clocks.mid.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.6] }) }],
          }}
        />
      )}
      {!sky && <View style={{ position: 'absolute', left: w * 0.15, bottom: -3, width: w * 0.7, height: 6, borderRadius: 4, backgroundColor: '#000', opacity: 0.18 }} />}
      {body}
    </Animated.View>
  );
}

// ───────────── life in the air ─────────────
function Butterfly({ W, H, k }: { W: number; H: number; k: number }) {
  const path = useLoop(9000 + k * 2300, k * 900);
  const flap = useLoop(260);
  const c = ['#f2b33a', '#e45a8a', '#7ec8e3'][k % 3];
  const x0 = rand(k + 40) * W;
  return (
    <Animated.View
      style={{
        position: 'absolute', left: 0, top: 0,
        transform: [
          { translateX: path.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [x0, x0 + W * 0.25, x0 + W * 0.05, x0 - W * 0.2, x0].map((x) => Math.min(W - 20, Math.max(10, x))) }) },
          { translateY: path.interpolate({ inputRange: [0, 0.2, 0.45, 0.7, 1], outputRange: [H * 0.62, H * 0.48, H * 0.7, H * 0.55, H * 0.62] }) },
        ],
      }}
    >
      <Animated.View style={{ flexDirection: 'row', transform: [{ scaleX: flap.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.25, 1] }) }] }}>
        <View style={{ width: 7, height: 9, borderRadius: 4, backgroundColor: c, transform: [{ rotate: '-20deg' }] }} />
        <View style={{ width: 7, height: 9, borderRadius: 4, backgroundColor: c, transform: [{ rotate: '20deg' }] }} />
      </Animated.View>
    </Animated.View>
  );
}

function Firefly({ W, H, k }: { W: number; H: number; k: number }) {
  const path = useLoop(7000 + k * 1100, k * 400);
  const glow = useLoop(1800 + k * 300, k * 200);
  const x0 = rand(k + 70) * W;
  const y0 = H * (0.5 + rand(k + 71) * 0.4);
  return (
    <Animated.View
      style={{
        position: 'absolute', left: 0, top: 0, width: 6, height: 6, borderRadius: 3, backgroundColor: '#d8ff7a',
        shadowColor: '#d8ff7a', shadowOpacity: 1, shadowRadius: 6, elevation: 2,
        opacity: glow.interpolate({ inputRange: [0, 0.4, 0.6, 1], outputRange: [0.1, 1, 0.9, 0.1] }),
        transform: [
          { translateX: path.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [x0, x0 + 30, x0 - 20, x0] }) },
          { translateY: path.interpolate({ inputRange: [0, 0.5, 1], outputRange: [y0, y0 - 26, y0] }) },
        ],
      }}
    />
  );
}

function Birds({ W, H }: { W: number; H: number }) {
  const fly = useLoop(16000, 2000);
  const flap = useLoop(420);
  return (
    <Animated.View style={{ position: 'absolute', top: H * 0.14, left: 0, transform: [{ translateX: fly.interpolate({ inputRange: [0, 1], outputRange: [-60, W + 60] }) }] }}>
      {[0, 1, 2].map((k) => (
        <Animated.View key={k} style={{ position: 'absolute', left: k * 16 - (k === 1 ? 6 : 0), top: k === 1 ? -6 : 0, transform: [{ scaleY: flap.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, -0.6, 1] }) }] }}>
          <Svg width={14} height={6} viewBox="0 0 14 6">
            <Path d="M0 5 Q3.5 0 7 4 Q10.5 0 14 5" stroke="#2b3a4a" strokeWidth={1.4} fill="none" />
          </Svg>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

function Cloud({ W, H, k }: { W: number; H: number; k: number }) {
  const drift = useLoop(48000 + k * 15000);
  const w = 90 + k * 30;
  const start = rand(k + 5);
  return (
    <Animated.View
      style={{
        position: 'absolute', top: H * (0.06 + k * 0.08), left: 0, opacity: 0.9,
        transform: [{ translateX: drift.interpolate({ inputRange: [0, 1 - start, 1 - start + 0.0001, 1], outputRange: [-w + (W + w) * start, W, -w, -w + (W + w) * start] }) }],
      }}
    >
      <Svg width={w} height={w * 0.4} viewBox="0 0 100 40">
        <Path d="M10 34 Q0 34 4 26 Q4 16 18 18 Q22 6 38 10 Q48 0 62 8 Q78 4 82 18 Q98 18 96 30 Q96 36 86 36 Z" fill="#ffffff" />
        <Path d="M12 34 Q40 28 86 34 Q60 38 12 34Z" fill="#dfe9f2" />
      </Svg>
    </Animated.View>
  );
}

function Star({ x, y, r, k }: { x: number; y: number; r: number; k: number }) {
  const tw = useLoop(2600 + (k % 5) * 700, k * 90);
  return (
    <Animated.View
      style={{ position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: '#fffaf0', opacity: tw.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.25, 1, 0.25] }) }}
    />
  );
}

function Sun({ W }: { W: number }) {
  const spin = useLoop(60000);
  return (
    <View style={{ position: 'absolute', right: W * 0.08, top: 18, width: 84, height: 84, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg width={84} height={84} viewBox="0 0 84 84">
          {Array.from({ length: 12 }, (_, k) => (
            <Path key={k} d="M42 2 L45 16 L39 16Z" fill="#fff3b0" opacity={0.55} transform={`rotate(${k * 30} 42 42)`} />
          ))}
        </Svg>
      </Animated.View>
      <Svg width={52} height={52} viewBox="0 0 52 52">
        <Defs>
          <RadialGradient id="sun" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#fffbe6" />
            <Stop offset="0.6" stopColor="#ffe28a" />
            <Stop offset="1" stopColor="#ffcf5a" />
          </RadialGradient>
        </Defs>
        <Circle cx={26} cy={26} r={22} fill="url(#sun)" />
      </Svg>
    </View>
  );
}

function GrassTuft({ x, y, k, clock }: { x: number; y: number; k: number; clock: Animated.Value }) {
  const c = k % 2 ? '#4f9a44' : '#3f8a3a';
  return (
    <Animated.View style={{ position: 'absolute', left: x - 10, top: y - 18, width: 20, height: 18, transform: [{ translateY: 9 }, { rotate: swing(clock, 6, k % 2 === 0) }, { translateY: -9 }] }}>
      <Svg width={20} height={18} viewBox="0 0 20 18">
        <Path d="M10 18 Q8 8 3 2 M10 18 Q11 6 10 0 M10 18 Q12 8 17 3" stroke={c} strokeWidth={2} strokeLinecap="round" fill="none" />
      </Svg>
    </Animated.View>
  );
}

// ───────────── the whole scene ─────────────
const MAX_LAND = 90;

export function GardenView({ items, mode, height = 360 }: { items: GardenItem[]; mode: GardenMode; height?: number }) {
  const [W, setW] = useState(0);
  const H = height;
  const night = mode === 'night';
  const slow = useLoop(5200);
  const mid = useLoop(3600, 300);
  const fast = useLoop(2200, 600);
  const flicker = useLoop(1300);
  const twinkle = useLoop(3000);
  const clocks = { slow, mid, fast, flicker, twinkle };
  const moon = useMemo(() => moonAt(new Date(), 'north', null), []);

  const lush = Math.min(1, items.length / 50);
  const today = dateKey(startOfDay(new Date()));
  const horizon = H * 0.5;

  // place each item once, by its index: an even spread across the meadow, nearer ones larger
  const placed = useMemo(() => {
    const indexed = items.map((item, i) => ({ item, i }));
    const sky = indexed.filter((x) => x.item.kind === 'star' || x.item.kind === 'crescent').slice(-30);
    const land = indexed.filter((x) => !(x.item.kind === 'star' || x.item.kind === 'crescent')).slice(-MAX_LAND);
    const ground = land.map(({ item, i }) => {
      const depth = 0.08 + rand(i * 3 + 1) * 0.88; // 0 far … 1 near
      return { item, i, x: ((i * 0.6180339 + rand(i) * 0.12) % 1) * 0.9 + 0.05, y: horizon + 18 + depth * (H - horizon - 26), scale: 0.55 + depth * 0.65 };
    });
    ground.sort((a, b) => a.y - b.y);
    const up = sky.map(({ item, i }) => ({ item, i, x: 0.06 + rand(i * 5 + 2) * 0.88, y: 30 + rand(i * 7 + 3) * (horizon - 70), scale: 1 }));
    return { ground, up };
  }, [items, H, horizon]);

  const skyStops = night ? ['#050a1e', '#13204a', '#2a3a6e'] : ['#5aa6e0', '#9fd0ef', '#e9f6f2'];
  const hillFar = night ? '#17244a' : '#9cc7a2';
  const hillMid = night ? '#142a2a' : lush > 0.3 ? '#6fae62' : '#9fb07a';
  const meadowA = night ? '#16301f' : lush > 0.5 ? '#5ea64e' : lush > 0.15 ? '#86a85a' : '#a59a6a';
  const meadowB = night ? '#0d2016' : lush > 0.5 ? '#3f8a3a' : lush > 0.15 ? '#6e8f48' : '#8a7f56';

  return (
    <View style={{ height: H }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {W > 0 && (
        <>
          <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="gsky" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={skyStops[0]} />
                <Stop offset="0.6" stopColor={skyStops[1]} />
                <Stop offset="1" stopColor={skyStops[2]} />
              </LinearGradient>
            </Defs>
            <Rect width={W} height={H} fill="url(#gsky)" />
          </Svg>

          {night ? (
            <>
              {Array.from({ length: 40 }, (_, k) => <Star key={k} k={k} x={rand(k + 11) * W} y={rand(k + 12) * horizon * 0.85} r={0.6 + rand(k + 13) * 1.1} />)}
              <View style={{ position: 'absolute', right: W * 0.06, top: 4 }}>
                <MoonView size={46} fraction={moon.fraction} litRotation={moon.litRotation} faceRotation={moon.faceRotation} id="garden" />
              </View>
            </>
          ) : (
            <>
              <Sun W={W} />
              {[0, 1, 2].map((k) => <Cloud key={k} W={W} H={H} k={k} />)}
              <Birds W={W} H={H} />
            </>
          )}

          {placed.up.map(({ item, i, x, y }) => (
            <Planted key={`s${i}`} item={item} i={i} x={x * W} y={y} scale={1} clocks={clocks} night={night} isNew={item.at === today} delay={0} />
          ))}

          {/* hills, meadow and a brook */}
          <Svg width={W} height={H} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <LinearGradient id="meadow" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={meadowA} />
                <Stop offset="1" stopColor={meadowB} />
              </LinearGradient>
            </Defs>
            <Path d={`M0 ${horizon - 10} Q${W * 0.2} ${horizon - 46} ${W * 0.42} ${horizon - 14} T${W * 0.85} ${horizon - 24} T${W} ${horizon - 12} V${H} H0Z`} fill={hillFar} />
            <Path d={`M0 ${horizon + 4} Q${W * 0.3} ${horizon - 22} ${W * 0.6} ${horizon + 2} T${W} ${horizon - 4} V${H} H0Z`} fill={hillMid} />
            <Path d={`M0 ${horizon + 16} Q${W * 0.5} ${horizon + 2} ${W} ${horizon + 14} V${H} H0Z`} fill="url(#meadow)" />
            <Path
              d={`M${W * 0.72} ${horizon + 14} C${W * 0.6} ${horizon + 60} ${W * 0.95} ${H * 0.75} ${W * 0.55} ${H}`}
              stroke={night ? '#2a4a6a' : '#6fc0dc'}
              strokeWidth={10}
              fill="none"
              strokeLinecap="round"
              opacity={0.85}
            />
            <Path
              d={`M${W * 0.72} ${horizon + 14} C${W * 0.6} ${horizon + 60} ${W * 0.95} ${H * 0.75} ${W * 0.55} ${H}`}
              stroke="#e6f8ff"
              strokeWidth={2}
              strokeDasharray="6 18"
              fill="none"
              opacity={night ? 0.25 : 0.6}
            />
          </Svg>

          {placed.ground.map(({ item, i, x, y, scale }, k) => (
            <Planted key={`g${i}`} item={item} i={i} x={x * W} y={y} scale={scale} clocks={clocks} night={night} isNew={item.at === today} delay={k * 60} />
          ))}

          {Array.from({ length: Math.round(8 + lush * 14) }, (_, k) => (
            <GrassTuft key={k} k={k} x={rand(k + 300) * W} y={horizon + 30 + rand(k + 301) * (H - horizon - 30)} clock={k % 2 ? mid : fast} />
          ))}

          {/* moonlight: the land goes blue and dim at night (the fireflies stay bright above it) */}
          {night && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: horizon - 50, bottom: 0, backgroundColor: '#0a1640', opacity: 0.38 }} />}

          {night
            ? Array.from({ length: 9 }, (_, k) => <Firefly key={k} W={W} H={H} k={k} />)
            : Array.from({ length: 3 }, (_, k) => <Butterfly key={k} W={W} H={H} k={k} />)}

          {/* a soft vignette */}
          <Svg width={W} height={H} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <RadialGradient id="vig" cx="50%" cy="45%" r="75%">
                <Stop offset="0.6" stopColor="#000" stopOpacity={0} />
                <Stop offset="1" stopColor="#000" stopOpacity={night ? 0.5 : 0.22} />
              </RadialGradient>
            </Defs>
            <Rect width={W} height={H} fill="url(#vig)" />
          </Svg>
        </>
      )}
    </View>
  );
}

export const GARDEN_DRAW = { Tree, Flower, Palm, Lantern, Bench, Pond, Sparkle, Crescent };
