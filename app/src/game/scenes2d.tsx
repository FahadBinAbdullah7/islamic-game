import { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * Flat, hand-drawn style dhikr scenes: one picture that changes with every count.
 * All drawn in a 360×720 box; the top third sits under the dhikr card, so the action is low.
 * Each scene gets the eased progress (p), the eased count (e), the time (t) and each dhikr
 * segment's own progress, and returns plain SVG. No images, nothing downloaded.
 */
export type Ctx = { p: number; e: number; n: number; t: number; segs: number[]; frac: number };

export const W = 360;
export const H = 720;
/** what is actually shown: the top strip sits under the dhikr card, so frame it out and fill the screen */
export const VX = 40;
export const VY = 170;

export const cl = (x: number) => Math.min(1, Math.max(0, x));
export const sm = (a: number, b: number, x: number) => {
  const k = cl((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const pop = (x: number) => {
  const k = cl(x);
  if (k <= 0) return 0;
  const c = 1.7;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const x = hex(a);
  const y = hex(b);
  const k = cl(t);
  return (
    '#' +
    x
      .map((v, i) =>
        Math.round(v + (y[i] - v) * k)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};

// ───────────── shared pieces ─────────────
function Sky({ a, b }: { a: string; b: string }) {
  return (
    <>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={a} />
          <Stop offset="0.6" stopColor={mix(a, b, 0.7)} />
          <Stop offset="1" stopColor={b} />
        </LinearGradient>
        <RadialGradient id="haze" cx="0.5" cy="0.8" r="0.6">
          <Stop offset="0" stopColor="#ffffff" stopOpacity={0.22} />
          <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={W} height={H} fill="url(#sky)" />
      <Rect x={0} y={300} width={W} height={420} fill="url(#haze)" />
    </>
  );
}

function Sun({ x, y, r, color, glow }: { x: number; y: number; r: number; color: string; glow: number }) {
  const ray = r * 4.6;
  return (
    <>
      <Defs>
        <RadialGradient id="sunglow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={color} stopOpacity={0.6 * glow} />
          <Stop offset="0.4" stopColor={color} stopOpacity={0.22 * glow} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="sundisc" cx="0.42" cy="0.4" r="0.6">
          <Stop offset="0" stopColor="#ffffff" />
          <Stop offset="0.55" stopColor={mix(color, '#ffffff', 0.35)} />
          <Stop offset="1" stopColor={color} />
        </RadialGradient>
      </Defs>
      <Circle cx={x} cy={y} r={r * 3.4} fill="url(#sunglow)" />
      {glow > 0.3 && (
        <G opacity={(glow - 0.3) * 0.6}>
          {Array.from({ length: 14 }, (_, k) => {
            const a = (k / 14) * Math.PI * 2 + 0.2;
            const w = 0.07;
            return (
              <Polygon
                key={k}
                points={`${x},${y} ${x + Math.cos(a - w) * ray},${y + Math.sin(a - w) * ray} ${x + Math.cos(a + w) * ray},${y + Math.sin(a + w) * ray}`}
                fill={color}
                opacity={0.16}
              />
            );
          })}
        </G>
      )}
      <Circle cx={x} cy={y} r={r * 1.3} fill={color} opacity={0.3} />
      <Circle cx={x} cy={y} r={r} fill="url(#sundisc)" />
    </>
  );
}

function Clouds({ t, y, color, opacity = 0.9, n = 3, speed = 6 }: { t: number; y: number; color: string; opacity?: number; n?: number; speed?: number }) {
  const shade = mix(color, '#7d8597', 0.3);
  return (
    <G opacity={opacity}>
      {Array.from({ length: n }, (_, k) => {
        const x = ((rnd(k + 3) * 420 + t * speed * (0.6 + rnd(k) * 0.8)) % 460) - 50;
        const yy = y + rnd(k + 9) * 60;
        const s = 0.7 + rnd(k + 5) * 0.6;
        return (
          <G key={k}>
            <Ellipse cx={x + 2 * s} cy={yy + 6 * s} rx={38 * s} ry={9 * s} fill={shade} />
            <Ellipse cx={x} cy={yy} rx={34 * s} ry={13 * s} fill={color} />
            <Ellipse cx={x - 18 * s} cy={yy + 3} rx={20 * s} ry={10 * s} fill={color} />
            <Ellipse cx={x + 14 * s} cy={yy - 7 * s} rx={20 * s} ry={13 * s} fill={color} />
            <Ellipse cx={x - 4 * s} cy={yy - 9 * s} rx={14 * s} ry={10 * s} fill={color} />
            <Ellipse cx={x + 9 * s} cy={yy - 13 * s} rx={10 * s} ry={5 * s} fill="#ffffff" opacity={0.45} />
          </G>
        );
      })}
    </G>
  );
}

function Hills({ y, color, amp = 30, seed = 0 }: { y: number; color: string; amp?: number; seed?: number }) {
  let d = `M0 ${H} L0 ${y}`;
  for (let x = 0; x <= W; x += 45) d += ` Q ${x + 22} ${y - amp * (0.4 + rnd(x + seed))} ${x + 45} ${y + amp * 0.1 * rnd(x + seed + 1)}`;
  d += ` L${W} ${H} Z`;
  const id = `hill${seed}_${Math.round(y)}`;
  return (
    <>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={mix(color, '#ffffff', 0.16)} />
          <Stop offset="0.3" stopColor={color} />
          <Stop offset="1" stopColor={mix(color, '#000000', 0.28)} />
        </LinearGradient>
      </Defs>
      <Path d={d} fill={`url(#${id})`} />
    </>
  );
}

function Birds({ t, show, y = 300 }: { t: number; show: number; y?: number }) {
  if (show <= 0) return null;
  return (
    <G opacity={show}>
      {[0, 1, 2, 3].map((k) => {
        const x = ((t * 18 + k * 37) % 420) - 30;
        const yy = y + k * 14 + Math.sin(t * 2 + k) * 4;
        const w = 7 + Math.sin(t * 8 + k * 2) * 2.5;
        return <Path key={k} d={`M${x - 8} ${yy} Q ${x - 4} ${yy - w} ${x} ${yy} Q ${x + 4} ${yy - w} ${x + 8} ${yy}`} stroke="#3a3a48" strokeWidth={1.6} fill="none" />;
      })}
    </G>
  );
}

function Tree({ x, y, s, c1, c2, sway = 0 }: { x: number; y: number; s: number; c1: string; c2: string; sway?: number }) {
  if (s <= 0.01) return null;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Ellipse cx={4} cy={1} rx={20} ry={4} fill="#000000" opacity={0.16} />
      <G transform={`rotate(${sway})`}>
        <Path d="M-4 0 L -2.5 -32 L 2.5 -32 L 4 0 Z" fill="#6b4a2e" />
        <Path d="M1 0 L 1 -32 L 2.5 -32 L 4 0 Z" fill="#4a3220" />
        <Circle cx={1} cy={-40} r={21} fill={mix(c1, '#000000', 0.28)} />
        <Circle cx={0} cy={-43} r={19} fill={c1} />
        <Circle cx={-12} cy={-34} r={13} fill={c2} />
        <Circle cx={12} cy={-35} r={14} fill={mix(c2, '#000000', 0.14)} />
        <Circle cx={-6} cy={-52} r={9} fill={mix(c2, '#ffffff', 0.22)} opacity={0.85} />
        <Circle cx={-16} cy={-38} r={5} fill={mix(c2, '#ffffff', 0.32)} opacity={0.6} />
        <Circle cx={8} cy={-48} r={4} fill={mix(c2, '#ffffff', 0.3)} opacity={0.5} />
      </G>
    </G>
  );
}

function Palm({ x, y, s, t }: { x: number; y: number; s: number; t: number }) {
  if (s <= 0.01) return null;
  const sw = Math.sin(t * 1.3 + x) * 4;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Ellipse cx={6} cy={1} rx={22} ry={4} fill="#000000" opacity={0.15} />
      <Path d="M0 0 Q 4 -30 2 -60" stroke="#8a6440" strokeWidth={6} fill="none" strokeLinecap="round" />
      <Path d="M1.5 0 Q 5.5 -30 3.5 -60" stroke="#6a4a2c" strokeWidth={2} fill="none" />
      {[8, 18, 28, 38, 48].map((h) => (
        <Line key={h} x1={-2} y1={-h} x2={5} y2={-h - 1.5} stroke="#5a3e26" strokeWidth={1.2} />
      ))}
      {[-60, -25, 15, 50, 85, 120].map((a, k) => {
        const r = ((a + sw) * Math.PI) / 180;
        const ex = 2 + Math.cos(r) * 40;
        const ey = -60 + 14 + Math.abs(Math.sin(r)) * 4;
        const cx = 2 + Math.cos(r) * 22;
        const cy = -60 - 16 + Math.abs(a) / 8;
        return (
          <G key={k}>
            <Path d={`M2 -60 Q ${cx} ${cy - 6} ${ex} ${ey} Q ${cx} ${cy + 5} 2 -60 Z`} fill={k % 2 ? '#3f8a3a' : '#4f9e44'} />
            <Path d={`M2 -60 Q ${cx} ${cy} ${ex} ${ey}`} stroke="#2c6428" strokeWidth={1} fill="none" />
          </G>
        );
      })}
      <Circle cx={-1} cy={-57} r={3} fill="#7a5a2a" />
      <Circle cx={5} cy={-56} r={3} fill="#6a4a22" />
    </G>
  );
}

function Flower({ x, y, s, color, stem = 18 }: { x: number; y: number; s: number; color: string; stem?: number }) {
  if (s <= 0.01) return null;
  const light = mix(color, '#ffffff', 0.45);
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d={`M0 0 Q 3 ${-stem / 2} 0 ${-stem}`} stroke="#4c8a35" strokeWidth={2} fill="none" />
      <Ellipse cx={4} cy={-stem * 0.42} rx={4.2} ry={1.8} fill="#5c9c3e" transform={`rotate(-30 4 ${-stem * 0.42})`} />
      <G transform={`translate(0 ${-stem})`}>
        {[0, 1, 2, 3, 4].map((k) => (
          <Ellipse key={k} cx={0} cy={-4.6} rx={3} ry={5} fill={mix(color, '#000000', 0.08)} transform={`rotate(${k * 72})`} />
        ))}
        {[0, 1, 2, 3, 4].map((k) => (
          <Ellipse key={`i${k}`} cx={0} cy={-3.4} rx={1.6} ry={3} fill={light} opacity={0.7} transform={`rotate(${k * 72 + 36})`} />
        ))}
        <Circle cx={0} cy={0} r={2.8} fill="#f6c445" />
        <Circle cx={-0.8} cy={-0.8} r={1} fill="#fff6c0" />
      </G>
    </G>
  );
}

// ───────────── water and fire, shared by the scenes ─────────────
/** the look of water: a light-to-deep body, a drop with light inside, a falling sheet */
function WaterDefs({ top = '#86d6ee', deep = '#2a7fa8' }: { top?: string; deep?: string }) {
  return (
    <Defs>
      <LinearGradient id="water" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={top} />
        <Stop offset="1" stopColor={deep} />
      </LinearGradient>
      <RadialGradient id="drop" cx="0.38" cy="0.62" r="0.7">
        <Stop offset="0" stopColor="#f0fcff" />
        <Stop offset="0.5" stopColor="#8fd8f0" />
        <Stop offset="1" stopColor="#3a98c4" />
      </RadialGradient>
      <LinearGradient id="fall" x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor="#9fdcf0" stopOpacity={0.75} />
        <Stop offset="0.45" stopColor="#f2fcff" />
        <Stop offset="1" stopColor="#7cc8e4" stopOpacity={0.85} />
      </LinearGradient>
    </Defs>
  );
}

function Drop({ x, y, s = 1, stretch = 1 }: { x: number; y: number; s?: number; stretch?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s} ${s * stretch})`}>
      <Path d="M0 -15 C -1.5 -9 -7 -3 -7 2.5 A 7 7 0 0 0 7 2.5 C 7 -3 1.5 -9 0 -15 Z" fill="url(#drop)" />
      <Ellipse cx={-2.6} cy={1.5} rx={1.5} ry={3.2} fill="#ffffff" opacity={0.85} />
      <Circle cx={2.8} cy={5} r={0.9} fill="#ffffff" opacity={0.5} />
    </G>
  );
}

/** a drop falls with gravity in the first part of a count, then splashes: crown, droplets and rings */
function DropFall({ x, from, to, frac, rx = 34 }: { x: number; from: number; to: number; frac: number; rx?: number }) {
  if (frac <= 0.01 || frac >= 0.995) return null;
  const fall = 0.6;
  if (frac < fall) {
    const u = frac / fall;
    return <Drop x={x} y={from + (to - from) * u * u} s={1.1} stretch={1 + u * 0.35} />;
  }
  const u = (frac - fall) / (1 - fall);
  const r1 = 4 + rx * u;
  const r2 = 2 + rx * 0.55 * u;
  return (
    <G>
      <Ellipse cx={x} cy={to} rx={r1} ry={r1 * 0.24} stroke="#e8fbff" strokeWidth={0.6 + 2 * (1 - u)} fill="none" opacity={1 - u} />
      <Ellipse cx={x} cy={to} rx={r2} ry={r2 * 0.24} stroke="#ffffff" strokeWidth={1.2} fill="none" opacity={(1 - u) * 0.8} />
      <Path d={`M${x - 5} ${to} Q ${x} ${to - 22 * Math.sin(u * Math.PI)} ${x + 5} ${to} Z`} fill="#cfefff" opacity={0.85 * (1 - u)} />
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k / 5 - 0.5) * 2.2;
        const v = 0.8 + rnd(k + 11) * 0.4;
        return <Circle key={k} cx={x + Math.sin(a) * 30 * v * u} cy={to - Math.cos(a) * 36 * v * u + 52 * u * u} r={1.9 * (1 - u * 0.6)} fill="#e8fbff" opacity={1 - u * 0.7} />;
      })}
    </G>
  );
}

/** slow rings across still water, and light glinting on it */
function Ripples({ x, y, w, t, n = 3 }: { x: number; y: number; w: number; t: number; n?: number }) {
  return (
    <G>
      {Array.from({ length: n }, (_, k) => {
        const u = (t * 0.3 + k / n) % 1;
        return <Ellipse key={k} cx={x} cy={y} rx={w * u} ry={w * u * 0.22} stroke="#e8fbff" strokeWidth={1.1} fill="none" opacity={0.45 * (1 - u)} />;
      })}
      {Array.from({ length: 6 }, (_, k) => {
        const gx = x + (rnd(k + 50) - 0.5) * w * 1.5 + Math.sin(t * 0.8 + k) * 6;
        const gy = y + (rnd(k + 51) - 0.3) * w * 0.25;
        return (
          <Line
            key={`g${k}`}
            x1={gx - 6}
            y1={gy}
            x2={gx + 6}
            y2={gy}
            stroke="#ffffff"
            strokeWidth={1.4}
            strokeLinecap="round"
            opacity={0.25 + 0.35 * Math.max(0, Math.sin(t * 2.2 + k * 1.9))}
          />
        );
      })}
    </G>
  );
}

/** a moving river or stream: body, then light dashes running along it */
function Stream({ d, width, t, opacity = 1, speed = 40 }: { d: string; width: number; t: number; opacity?: number; speed?: number }) {
  if (width <= 0.3 || opacity <= 0) return null;
  return (
    <G opacity={opacity}>
      <Path d={d} stroke="#2f88b0" strokeWidth={width + 3} fill="none" strokeLinecap="round" />
      <Path d={d} stroke="#5cbcdc" strokeWidth={width} fill="none" strokeLinecap="round" />
      <Path d={d} stroke="#d8f6ff" strokeWidth={Math.max(1, width * 0.18)} fill="none" strokeLinecap="round" strokeDasharray="10 22" strokeDashoffset={-t * speed} opacity={0.8} />
      <Path
        d={d}
        stroke="#ffffff"
        strokeWidth={Math.max(0.8, width * 0.1)}
        fill="none"
        strokeLinecap="round"
        strokeDasharray="4 30"
        strokeDashoffset={-t * speed * 1.3 - 9}
        opacity={0.6}
      />
    </G>
  );
}

/** ground with light falling across it: lighter far away, darker near, with tufts and specks */
function Ground({ y, color, h = H - y, tufts = 16, seed = 0 }: { y: number; color: string; h?: number; tufts?: number; seed?: number }) {
  const id = `gr${seed}_${Math.round(y)}`;
  const dark = mix(color, '#000000', 0.22);
  return (
    <>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={mix(color, '#ffffff', 0.12)} />
          <Stop offset="1" stopColor={mix(color, '#000000', 0.3)} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={y} width={W} height={h} fill={`url(#${id})`} />
      {Array.from({ length: tufts }, (_, k) => {
        const x = rnd(k + seed * 31 + 200) * W;
        const yy = y + 8 + rnd(k + seed * 31 + 201) * (h - 12);
        const s = 0.6 + ((yy - y) / h) * 0.9;
        return (
          <G key={k}>
            <Ellipse cx={x + 6 * s} cy={yy + 2} rx={3 * s} ry={1.2 * s} fill={dark} opacity={0.35} />
            <Path
              d={`M${x} ${yy} l ${-2 * s} ${-6 * s} M${x} ${yy} l 0 ${-8 * s} M${x} ${yy} l ${2.5 * s} ${-6 * s}`}
              stroke={dark}
              strokeWidth={1.2}
              strokeLinecap="round"
              opacity={0.55}
            />
          </G>
        );
      })}
    </>
  );
}

/** open water: deeper towards you, with light glinting and drifting on it */
function Sea({ y, color, t, h = H - y, sky = '#ffffff' }: { y: number; color: string; t: number; h?: number; sky?: string }) {
  const id = `sea${Math.round(y)}`;
  return (
    <>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={mix(color, sky, 0.3)} />
          <Stop offset="0.25" stopColor={color} />
          <Stop offset="1" stopColor={mix(color, '#000000', 0.4)} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={y} width={W} height={h} fill={`url(#${id})`} />
      {Array.from({ length: 14 }, (_, k) => {
        const z = rnd(k + 300);
        const yy = y + 4 + z * z * (h - 8);
        const len = 6 + z * 26;
        const x = ((rnd(k + 301) * W + t * (4 + z * 10)) % (W + 40)) - 20;
        return (
          <Line
            key={k}
            x1={x}
            y1={yy}
            x2={x + len}
            y2={yy}
            stroke="#ffffff"
            strokeWidth={0.8 + z * 1.4}
            strokeLinecap="round"
            opacity={(0.15 + 0.3 * Math.max(0, Math.sin(t * 1.5 + k * 2.1))) * (1 - z * 0.4)}
          />
        );
      })}
    </>
  );
}

function FireDefs() {
  return (
    <Defs>
      <LinearGradient id="flameO" x1="0" y1="1" x2="0" y2="0">
        <Stop offset="0" stopColor="#b8200a" />
        <Stop offset="0.45" stopColor="#ff5a14" />
        <Stop offset="1" stopColor="#ffa030" stopOpacity={0.5} />
      </LinearGradient>
      <LinearGradient id="flameM" x1="0" y1="1" x2="0" y2="0">
        <Stop offset="0" stopColor="#ff8a1a" />
        <Stop offset="1" stopColor="#ffe066" />
      </LinearGradient>
      <RadialGradient id="fireglow" cx="0.5" cy="0.5" r="0.5">
        <Stop offset="0" stopColor="#ff8a2a" stopOpacity={0.55} />
        <Stop offset="1" stopColor="#ff8a2a" stopOpacity={0} />
      </RadialGradient>
    </Defs>
  );
}

/** a flame that never holds still: three layers that lick and lean, with a glow under it */
function Flame({ x, y, s, t, k }: { x: number; y: number; s: number; t: number; k: number }) {
  if (s <= 0.02) return null;
  const f = (a: number) => Math.sin(t * (6 + (k % 3)) + k * 1.7 + a);
  const tongue = (w: number, h: number, lean: number) =>
    `M0 0 C ${-w} -6 ${-w * 0.45 + lean * 0.5} ${-h * 0.55} ${lean} ${-h} C ${w * 0.45 + lean * 0.5} ${-h * 0.55} ${w} -6 0 0 Z`;
  const w = 15 + f(0) * 2;
  const h = 50 + f(1) * 9;
  const lean = f(2) * 6;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Circle cx={0} cy={-18} r={42} fill="url(#fireglow)" opacity={0.8 + 0.2 * f(3)} />
      <Path d={tongue(w, h, lean)} fill="url(#flameO)" />
      <Path d={tongue(w * 0.62, h * 0.66, lean * 0.7)} fill="url(#flameM)" />
      <Path d={tongue(w * 0.3, h * 0.34, lean * 0.4)} fill="#fff6d0" />
      {[0, 1, 2].map((j) => {
        const u = (t * 0.7 + j / 3 + k * 0.13) % 1;
        return <Circle key={j} cx={Math.sin(t * 3 + j + k) * 8 * u} cy={-h * 0.7 - u * 60} r={1.4 * (1 - u)} fill="#ffcf5a" opacity={1 - u} />;
      })}
    </G>
  );
}

const PETALS = ['#ffffff', '#ffd6e6', '#fff1a6', '#d8c8ff', '#ffc9a8'];

/** a simple stick figure, for the few scenes with someone in them */
/** a person in a long kurta and cap (feet at 0, head near -46), with legs and arms that swing */
function Walker({ x, y, s = 1, swing = 0, tool }: { x: number; y: number; s?: number; swing?: number; tool?: 'pick' | 'oar' }) {
  const skin = '#c98f63';
  const cloth = '#ece6d6';
  const shade = '#c9c0aa';
  const a = swing * 0.6;
  const limb = (x1: number, y1: number, x2: number, y2: number, w: number, c: string) => <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Ellipse cx={2} cy={1} rx={11} ry={2.6} fill="#000000" opacity={0.18} />
      {/* legs (trousers) and shoes */}
      {limb(-2, -16, -6 + a * 6, -1, 4.6, '#5a5248')}
      {limb(2, -16, 6 - a * 6, -1, 4.6, '#6a6258')}
      <Ellipse cx={-6 + a * 6} cy={0} rx={3.6} ry={1.8} fill="#3a2a20" />
      <Ellipse cx={6 - a * 6} cy={0} rx={3.6} ry={1.8} fill="#3a2a20" />
      {/* back arm */}
      {limb(-4, -33, -9, -22 - swing * 8, 4, shade)}
      <Circle cx={-9} cy={-21 - swing * 8} r={2} fill={skin} />
      {/* the long kurta, lit from the left */}
      <Path d="M -6 -38 Q -9 -24 -9 -12 L 9 -12 Q 9 -24 6 -38 Q 0 -40 -6 -38 Z" fill={cloth} />
      <Path d="M 2 -39 Q 7 -30 9 -12 L 4 -12 Q 4 -26 2 -39 Z" fill={shade} opacity={0.8} />
      <Line x1={0} y1={-37} x2={0} y2={-29} stroke={shade} strokeWidth={0.8} />
      {/* head: neck, face, beard, cap */}
      <Rect x={-1.8} y={-41.5} width={3.6} height={4} fill={skin} />
      <Circle cx={0} cy={-46} r={6.2} fill={skin} />
      <Path d="M -5.6 -45 Q -5 -39.5 0 -39 Q 5 -39.5 5.6 -45 Q 3 -42 0 -42 Q -3 -42 -5.6 -45 Z" fill="#2e2420" />
      <Path d="M -6.2 -48 Q -6 -53.5 0 -53.6 Q 6 -53.5 6.2 -48 Z" fill="#f6f2ea" />
      <Circle cx={2.4} cy={-46.5} r={0.7} fill="#1a1410" />
      {/* front arm */}
      {limb(4, -33, 10, -24 - swing * 10, 4.2, cloth)}
      <Circle cx={10} cy={-23 - swing * 10} r={2.1} fill={skin} />
      {tool === 'pick' && (
        <G transform={`rotate(${-60 + swing * 80} 10 ${-24 - swing * 10})`}>
          <Line x1={10} y1={-24 - swing * 10} x2={30} y2={-34 - swing * 10} stroke="#8a6440" strokeWidth={3} />
          <Path d={`M24 ${-44 - swing * 10} Q 34 ${-36 - swing * 10} 36 ${-24 - swing * 10}`} stroke="#9aa4ae" strokeWidth={3.5} fill="none" />
        </G>
      )}
    </G>
  );
}

// ───────────── the scenes ─────────────

function Bloom({ p, t }: Ctx) {
  const cx = 180;
  const cy = 480;
  const sway = Math.sin(t * 0.8) * 2;
  const grow = 0.55 + 0.45 * sm(0, 0.25, p);
  return (
    <>
      <Sky a={mix('#f3c8a8', '#a9dcf3', p)} b={mix('#fbe3c4', '#f2f8e6', p)} />
      <Sun x={290} y={330 - p * 40} r={22} color="#fff2c2" glow={0.4 + p * 0.6} />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.75} />
      <Hills y={600} color={mix('#9bbf86', '#7cc276', p)} amp={40} />
      <Hills y={650} color={mix('#7aa36a', '#5fae5a', p)} amp={25} seed={7} />
      <Path d={`M${cx} 720 Q ${cx - 10} 600 ${cx} ${cy}`} stroke="#4c8a3a" strokeWidth={8} fill="none" />
      <Ellipse cx={cx - 26} cy={610} rx={26} ry={9} fill="#5c9c3e" transform={`rotate(-30 ${cx - 26} 610)`} />
      <Ellipse cx={cx + 24} cy={580} rx={24} ry={8} fill="#5c9c3e" transform={`rotate(28 ${cx + 24} 580)`} />
      <G transform={`rotate(${sway} ${cx} ${cy}) translate(${cx} ${cy}) scale(${grow})`}>
        {Array.from({ length: 16 }, (_, k) => {
          const ring = k < 8 ? 0 : 1;
          const j = k % 8;
          const open = sm((k / 16) * 0.9, (k / 16) * 0.9 + 0.12, p);
          const target = j * 45 + ring * 22.5;
          const ang = (j - 3.5) * 5 * (1 - open) + target * open;
          const len = ring === 0 ? 88 : 62;
          return (
            <Ellipse
              key={k}
              cx={0}
              cy={-len / 2}
              rx={ring === 0 ? 22 : 17}
              ry={len / 2}
              fill={ring === 0 ? mix('#e88aa6', '#f7a8bd', open) : mix('#f4b6c8', '#ffe0e8', open)}
              opacity={0.55 + open * 0.45}
              transform={`rotate(${ang})`}
            />
          );
        })}
        <Circle cx={0} cy={0} r={6 + 16 * sm(0.5, 1, p)} fill="#f6c445" />
        <Circle cx={0} cy={0} r={(6 + 16 * sm(0.5, 1, p)) * 0.55} fill="#e8a020" />
      </G>
      <Birds t={t} show={sm(0.85, 1, p)} y={330} />
    </>
  );
}

function Ashes({ p, t }: Ctx) {
  const ground = mix('#3a2724', '#5fae5a', sm(0, 0.8, p));
  return (
    <>
      <Sky a={mix('#2a1214', '#8fcff0', p)} b={mix('#6a2a1a', '#e6f6e0', p)} />
      <Sun x={260} y={360} r={20} color={mix('#ff7a3a', '#fff2c2', p)} glow={0.6} />
      <Clouds t={t} y={310} color={mix('#4a3030', '#ffffff', p)} opacity={0.6} />
      <Hills y={540} color={mix('#4a2e2a', '#7fb2c8', p)} amp={60} />
      <Hills y={600} color={mix('#3a2420', '#6fb26a', p)} amp={30} seed={4} />
      <Ground y={630} color={ground} seed={1} />
      {/* a river finds its way once the fire is gone */}
      <Stream d="M180 600 C 150 640 230 660 170 720" width={4 + 20 * sm(0.5, 1, p)} t={t} opacity={sm(0.45, 0.6, p)} />
      {Array.from({ length: 10 }, (_, k) => {
        const x = 24 + k * 35 + rnd(k) * 10;
        const y = 640 + rnd(k + 3) * 60;
        return <Tree key={`t${k}`} x={x} y={y} s={pop((p - 0.2 - rnd(k + 8) * 0.55) / 0.12) * (0.7 + rnd(k) * 0.5)} c1="#3f8f45" c2="#5fb35a" sway={Math.sin(t + k) * 2} />;
      })}
      <FireDefs />
      {Array.from({ length: 6 }, (_, k) => {
        const u = (t * 0.12 + k / 6) % 1;
        const smoke = 1 - sm(0, 0.6, p);
        if (smoke <= 0.02) return null;
        return <Circle key={`sm${k}`} cx={40 + k * 56 + Math.sin(t * 0.6 + k) * 12 + u * 30} cy={640 - u * 300} r={12 + u * 40} fill="#4a3a38" opacity={smoke * 0.35 * (1 - u)} />;
      })}
      {Array.from({ length: 11 }, (_, k) => {
        const x = 18 + k * 33;
        const y = 650 + rnd(k + 20) * 50;
        // one flame after another dies down, the first with the first count
        const at = ((k * 7) % 11) / 11;
        const s = (1 - sm(at * 0.6, at * 0.6 + 0.12, p)) * (0.85 + rnd(k + 2) * 0.3);
        return <Flame key={`f${k}`} x={x} y={y} s={s} t={t} k={k} />;
      })}
      {Array.from({ length: 14 }, (_, k) => (
        <Flower key={`fl${k}`} x={rnd(k + 40) * W} y={660 + rnd(k + 41) * 55} s={pop((p - 0.55 - rnd(k + 42) * 0.4) / 0.08)} color={PETALS[k % 5]} />
      ))}
      <Birds t={t} show={sm(0.8, 1, p)} />
    </>
  );
}

function Pool({ p, t, frac }: Ctx) {
  // the basin is a stone bowl seen from the side: its floor slopes up to the rim, so the
  // water starts as a small pool on the floor and widens as it rises until it is full
  const f = sm(0, 1, p);
  const k = 0.42 + 0.58 * f;
  const rx = 114 * k;
  const ry = 32 * k;
  const level = 640 + (1 - f) * 12;
  const ring = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return { i, back: Math.sin(a) < 0, x: 180 + Math.cos(a) * 156, y: 646 + Math.sin(a) * 58, s: pop((p - (i / 18) * 0.9) / 0.08) };
  });
  const flower = (r: (typeof ring)[number]) => <Flower key={r.i} x={r.x} y={r.y} s={r.s} color={PETALS[r.i % 5]} stem={r.back ? 12 : 18} />;
  return (
    <>
      <Sky a={mix('#cfe3d8', '#9fd8f5', p)} b="#f2f6e2" />
      <Sun x={80} y={330} r={20} color="#fff3c8" glow={0.5 + p * 0.5} />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.7} />
      <Hills y={560} color="#9cc48a" amp={50} />
      <Hills y={610} color="#7db66c" amp={25} seed={3} />
      <WaterDefs />
      <Defs>
        <LinearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#c2baa8" />
          <Stop offset="1" stopColor="#6e665a" />
        </LinearGradient>
        {/* inside of the bowl: the far wall catches the light, the floor in front is in shade */}
        <LinearGradient id="bowl" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#8f8676" />
          <Stop offset="0.55" stopColor="#a39a88" />
          <Stop offset="1" stopColor="#7a7262" />
        </LinearGradient>
        <ClipPath id="bowlClip">
          <Ellipse cx={180} cy={640} rx={114} ry={32} />
        </ClipPath>
      </Defs>
      {ring.filter((r) => r.back).map(flower)}
      <Ellipse cx={180} cy={646} rx={136} ry={44} fill="#000000" opacity={0.12} />
      <Ellipse cx={180} cy={640} rx={130} ry={40} fill="url(#stone)" />
      <G clipPath="url(#bowlClip)">
        <Ellipse cx={180} cy={640} rx={114} ry={32} fill="url(#bowl)" />
        {/* stone courses on the inner wall, so the empty bowl is never a blank hole */}
        {[0.62, 0.86].map((q) => (
          <Ellipse key={q} cx={180} cy={640 + (1 - q) * 14} rx={114 * q} ry={32 * q} fill="none" stroke="#6e665a" strokeWidth={1} opacity={0.22} />
        ))}
        <Ellipse cx={180} cy={612} rx={114} ry={14} fill="#5f574b" opacity={0.35} />
        {p > 0.01 && (
          <G>
            <Ellipse cx={180} cy={level} rx={rx} ry={ry} fill="url(#water)" />
            <Ellipse cx={180} cy={level} rx={rx} ry={ry} fill="none" stroke="#e6f7ff" strokeWidth={1.5} opacity={0.5} />
            <Ellipse cx={180 - rx * 0.15} cy={level - ry * 0.35} rx={rx * 0.62} ry={ry * 0.26} fill="#ffffff" opacity={0.18} />
            <Ripples x={180} y={level} w={rx * 0.8} t={t} />
          </G>
        )}
      </G>
      <Ellipse cx={180} cy={640} rx={114} ry={32} fill="none" stroke="#d8d0c0" strokeWidth={2} opacity={0.6} />
      <Path d="M50 640 Q 180 700 310 640 L 310 660 Q 180 720 50 660 Z" fill="url(#stone)" />
      <Path d="M50 640 Q 180 700 310 640" stroke="#d8d0c0" strokeWidth={2} fill="none" opacity={0.7} />
      <DropFall x={180} from={300} to={level} frac={frac} rx={rx * 0.35} />
      {ring.filter((r) => !r.back).map(flower)}
      {/* overflow: a stream runs away at the end */}
      <Stream d="M300 650 C 330 670 320 700 350 720" width={9} t={t} opacity={sm(0.92, 1, p)} />
      <Birds t={t} show={sm(0.85, 1, p)} />
    </>
  );
}

function Jars({ segs, t, frac, p }: Ctx) {
  const k = segs.length;
  // one dhikr: three jars of a third each
  const fills = k === 3 ? segs : [0, 1, 2].map((i) => cl(p * 3 - i));
  const active = fills.findIndex((f) => f < 1);
  return (
    <>
      <Sky a="#14232c" b="#2a3c3a" />
      <WaterDefs top="#7fd0ea" deep="#1f6a90" />
      <Defs>
        <LinearGradient id="pipe" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#c8d4a0" />
          <Stop offset="1" stopColor="#6a7a42" />
        </LinearGradient>
        <RadialGradient id="lamp" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#f3dfb0" stopOpacity={0.6} />
          <Stop offset="1" stopColor="#f3dfb0" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={180} cy={420} r={230} fill="url(#lamp)" opacity={0.35} />
      <Rect x={0} y={640} width={W} height={80} fill="#1a2422" />
      <Rect x={0} y={636} width={W} height={4} fill="#2e3c38" />
      <Rect x={50} y={430} width={260} height={10} rx={5} fill="url(#pipe)" />
      {[0, 1, 2].map((i) => {
        const x = 100 + i * 80;
        const f = fills[i];
        const top = 520;
        const h = 110;
        const surf = top + h - f * (h - 3);
        const on = i === active && frac > 0.02 && frac < 0.98;
        const head = 462 + (surf - 462) * sm(0, 0.3, frac);
        const tail = 462 + (surf - 462) * sm(0.8, 1, frac);
        const wob = Math.sin(t * 14) * 1.2;
        return (
          <G key={i}>
            <Rect x={x - 5} y={440} width={10} height={22} fill="url(#pipe)" />
            <Rect x={x - 7} y={458} width={14} height={5} rx={2} fill="#5a6a38" />
            <Ellipse cx={x + 4} cy={top + h + 4} rx={40} ry={5} fill="#000000" opacity={0.3} />
            <Rect x={x - 34} y={top} width={68} height={h} rx={10} fill="#0e1a1e" opacity={0.7} />
            {f > 0.005 && (
              <G>
                <Rect x={x - 31} y={surf - 2} width={62} height={top + h - surf} rx={8} fill="url(#water)" />
                <Ellipse cx={x} cy={surf} rx={30} ry={4} fill="#a8e2f4" opacity={0.55} />
                <Ellipse cx={x + Math.sin(t * 2 + i) * 10} cy={surf} rx={12} ry={1.6} fill="#ffffff" opacity={0.5} />
                {Array.from({ length: 4 }, (_, b) => {
                  const fh = top + h - surf;
                  if (fh < 12) return null;
                  const u = (t * 0.5 + b / 4 + i * 0.2) % 1;
                  return (
                    <Circle
                      key={b}
                      cx={x - 18 + rnd(b + i * 7) * 36 + Math.sin(t * 3 + b) * 2}
                      cy={top + h - 6 - u * (fh - 8)}
                      r={1.2 + rnd(b) * 1.2}
                      stroke="#d8f6ff"
                      strokeWidth={0.8}
                      fill="none"
                      opacity={0.7 * (1 - u)}
                    />
                  );
                })}
              </G>
            )}
            {on && head > tail + 1 && (
              <G>
                <Path
                  d={`M${x - 2.6} ${tail} Q ${x - 2 + wob} ${(tail + head) / 2} ${x - 1.4} ${head} L ${x + 1.4} ${head} Q ${x + 2 + wob} ${(tail + head) / 2} ${x + 2.6} ${tail} Z`}
                  fill="url(#fall)"
                />
                {head >= surf - 1 && (
                  <G>
                    <Ellipse cx={x} cy={surf} rx={9 + Math.sin(t * 20) * 2} ry={2.4} fill="#e8fbff" opacity={0.8} />
                    {[0, 1, 2, 3].map((d) => {
                      const u = (t * 3 + d / 4) % 1;
                      return <Circle key={d} cx={x + (d % 2 ? 1 : -1) * (3 + 10 * u)} cy={surf - 10 * Math.sin(u * Math.PI)} r={1.3} fill="#e8fbff" opacity={1 - u} />;
                    })}
                  </G>
                )}
              </G>
            )}
            {/* glass: rim, edges and a long highlight */}
            <Rect x={x - 34} y={top} width={68} height={h} rx={10} fill="none" stroke="#cfe0da" strokeOpacity={0.75} strokeWidth={2.5} />
            <Rect x={x - 27} y={top + 10} width={6} height={h - 26} rx={3} fill="#ffffff" opacity={0.2} />
            <Rect x={x + 24} y={top + 18} width={2.5} height={h - 40} rx={1.2} fill="#ffffff" opacity={0.14} />
            <Rect x={x - 37} y={top - 3} width={74} height={8} rx={4} fill="#4a5a54" stroke="#9fb0a8" strokeWidth={1} />
            {f >= 1 && (
              <G>
                <Circle cx={x} cy={top - 22} r={16} fill="url(#lamp)" />
                <Circle cx={x} cy={top - 22} r={5.5 + Math.sin(t * 3 + i) * 1.2} fill="#f3dfb0" />
              </G>
            )}
          </G>
        );
      })}
    </>
  );
}

function Dig({ p, t, frac }: Ctx) {
  const depth = 40 + p * 260;
  const swing = Math.sin(frac * Math.PI);
  return (
    <>
      <Sky a="#9cc8e0" b="#e6f0e0" />
      <Hills y={380} color="#7cae6a" amp={20} />
      {['#7a5a3a', '#6a4a30', '#5a3e2a', '#4a3424', '#3a2a20'].map((c, i) => (
        <Rect key={i} x={0} y={400 + i * 64} width={W} height={64} fill={c} />
      ))}
      {Array.from({ length: 14 }, (_, k) => (
        <Ellipse key={k} cx={rnd(k) * W} cy={420 + rnd(k + 1) * 290} rx={6 + rnd(k + 2) * 8} ry={4 + rnd(k + 3) * 4} fill="#2e221a" opacity={0.5} />
      ))}
      {/* the earth you dug out piles up beside the shaft */}
      <Path d={`M 40 400 Q 80 ${400 - 10 - 40 * p} 132 400 Z`} fill="#8a6a44" />
      <Path d={`M 60 400 Q 86 ${400 - 6 - 26 * p} 120 400 Z`} fill="#9c7a50" />
      <Defs>
        <LinearGradient id="shaft" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#3a2a1e" />
          <Stop offset="1" stopColor="#140e0a" />
        </LinearGradient>
        <RadialGradient id="lamp" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#ffd890" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#ffd890" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x={150} y={392} width={60} height={depth} fill="url(#shaft)" />
      <Rect x={150} y={392} width={6} height={depth} fill="#000000" opacity={0.3} />
      {/* timber frames hold the walls */}
      {Array.from({ length: Math.floor(depth / 56) }, (_, k) => (
        <G key={`tb${k}`}>
          <Rect x={146} y={420 + k * 56} width={68} height={5} fill="#7a5a36" />
          <Rect x={148} y={392 + k * 56} width={4} height={56} fill="#6a4a2c" />
          <Rect x={208} y={392 + k * 56} width={4} height={56} fill="#6a4a2c" />
        </G>
      ))}
      {/* the winch over the shaft and its rope */}
      <Path d="M 140 396 L 180 344 L 220 396" stroke="#7a5a36" strokeWidth={4} fill="none" />
      <Circle cx={180} cy={346} r={6} fill="#5a4026" />
      <Line x1={186} y1={346} x2={194} y2={392 + depth - 40} stroke="#d8c8a0" strokeWidth={1.2} />
      <Circle cx={180} cy={392 + depth - 30} r={46} fill="url(#lamp)" />
      {/* gems in the walls as you pass them */}
      {Array.from({ length: 6 }, (_, k) => {
        const y = 440 + k * 44;
        const show = depth > y - 392 ? 1 : 0;
        const x = k % 2 ? 146 : 214;
        return show ? <Polygon key={`g${k}`} points={`${x},${y - 6} ${x + 5},${y} ${x},${y + 6} ${x - 5},${y}`} fill={['#8fe0ff', '#ffd36a', '#c8a0ff'][k % 3]} /> : null;
      })}
      <Walker x={180} y={392 + depth} s={0.9} swing={swing} tool="pick" />
      {p >= 0.999 && (
        <G>
          <Circle cx={180} cy={392 + depth + 18} r={28 + Math.sin(t * 3) * 3} fill="#8fe0ff" opacity={0.3} />
          <Polygon points={`180,${392 + depth - 4} 196,${392 + depth + 18} 180,${392 + depth + 40} 164,${392 + depth + 18}`} fill="#8fe0ff" />
        </G>
      )}
      {Array.from({ length: 5 }, (_, k) => (
        <Circle
          key={`d${k}`}
          cx={180 + (rnd(k) - 0.5) * 40 * frac}
          cy={392 + depth - 10 - frac * 20 * rnd(k + 1)}
          r={2}
          fill="#8a6a4a"
          opacity={frac > 0 && frac < 1 ? 1 - frac : 0}
        />
      ))}
    </>
  );
}

const starAt = (k: number) => {
  const g = Math.floor(k / 10);
  const cx = 80 + rnd(g + 500) * 200;
  const cy = 320 + rnd(g + 501) * 260;
  return { x: cx + (rnd(k + 1) - 0.5) * 90, y: cy + (rnd(k + 2) - 0.5) * 70 };
};

function Stars({ e, n, p, t }: Ctx) {
  const shown = Math.floor(e);
  const max = Math.min(n, 120);
  const per = n / max;
  return (
    <>
      <Sky a={mix('#05070f', '#0a1236', p)} b={mix('#0c1024', '#2a2a5a', p)} />
      {Array.from({ length: max }, (_, k) => {
        const on = shown >= Math.ceil((k + 1) * per);
        if (!on) return null;
        const { x, y } = starAt(k);
        const tw = 0.6 + 0.4 * Math.sin(t * 2 + k);
        const fresh = k === Math.ceil(shown / per) - 1;
        return (
          <G key={k}>
            <Circle cx={x} cy={y} r={(fresh ? 14 : 6) + rnd(k + 3) * 3} fill="#fff6dc" opacity={(fresh ? 0.3 : 0.12) * tw} />
            <Circle cx={x} cy={y} r={(fresh ? 3 : 1.8) + rnd(k + 3) * 1.8} fill="#fff6dc" opacity={tw} />
          </G>
        );
      })}
      {/* each cluster of ten is joined up like a constellation as it appears */}
      {Array.from({ length: max - 1 }, (_, k) => {
        if ((k + 1) % 10 === 0 || shown < Math.ceil((k + 2) * per)) return null;
        const a = starAt(k);
        const b = starAt(k + 1);
        return <Line key={`l${k}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#f3dfb0" strokeWidth={0.7} opacity={0.4} />;
      })}
      <G opacity={sm(0.7, 1, p)}>
        <Circle cx={270} cy={360 - p * 30} r={26} fill="#fff6dc" />
        <Circle cx={281} cy={352 - p * 30} r={23} fill={mix('#0a1236', '#1a1a46', p)} />
      </G>
      {/* the band of the Milky Way grows brighter as the sky fills */}
      <Defs>
        <LinearGradient id="milky" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#c8c0ff" stopOpacity={0} />
          <Stop offset="0.5" stopColor="#d8d0ff" stopOpacity={0.22} />
          <Stop offset="1" stopColor="#c8c0ff" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d="M -20 260 Q 180 420 380 600 L 380 660 Q 160 470 -20 330 Z" fill="url(#milky)" opacity={sm(0, 1, p)} />
      {p > 0.92 && (
        <Line x1={80 + ((t * 120) % 200)} y1={240 + ((t * 60) % 100)} x2={60 + ((t * 120) % 200)} y2={232 + ((t * 60) % 100)} stroke="#ffffff" strokeWidth={1.5} opacity={0.8} />
      )}
      <Path d="M0 640 Q 90 600 180 640 Q 270 680 360 630 L360 720 L0 720 Z" fill="#0a0a14" />
      <Path d="M0 680 Q 120 650 240 690 Q 300 700 360 680 L360 720 L0 720 Z" fill="#05050a" />
      {/* a tent with its lamp, a palm, and a traveller on the dune */}
      <Path d="M 250 652 L 280 616 L 312 656 Z" fill="#1a1622" />
      <Path d="M 274 652 L 280 630 L 288 653 Z" fill="#ffcf6a" opacity={0.8} />
      <Circle cx={281} cy={646} r={18} fill="#ffcf6a" opacity={0.12} />
      <Path d="M 318 660 Q 322 620 316 590" stroke="#0e0c14" strokeWidth={4} fill="none" />
      {[-60, -20, 20, 60, 100].map((a) => (
        <Path
          key={a}
          d={`M 316 590 q ${Math.cos((a * Math.PI) / 180) * 14} -10 ${Math.cos((a * Math.PI) / 180) * 28} ${6 + Math.abs(a) / 12}`}
          stroke="#0e0c14"
          strokeWidth={3}
          fill="none"
        />
      ))}
      <G transform="translate(110 628)">
        <Path d="M -9 0 Q -10 -12 -4 -18 L 4 -18 Q 10 -12 9 0 Z" fill="#0e0c14" />
        <Circle cx={1} cy={-23} r={5.5} fill="#0e0c14" />
      </G>
    </>
  );
}

function Seed({ p, t }: Ctx) {
  const h = 230 * Math.pow(cl(p / 0.75), 0.75);
  const sway = Math.sin(t * 0.9) * 1.5;
  const leaves = Math.floor(28 * sm(0.15, 0.9, p));
  return (
    <>
      <Sky a={mix('#d8e6c8', '#9fd6f2', p)} b="#f4f2dc" />
      <Sun x={70} y={340} r={22} color="#fff1b8" glow={0.4 + p * 0.6} />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.7} n={2} />
      <Hills y={620} color="#a8c890" amp={25} />
      <Ellipse cx={180} cy={668} rx={120} ry={26} fill="#7a5a3a" />
      <Ground y={668} h={60} color="#7a5a3a" tufts={0} seed={2} />
      {h < 14 && <Ellipse cx={180} cy={660} rx={7} ry={5} fill="#c49a5a" />}
      <G transform={`rotate(${sway} 180 660)`}>
        <Path d={`M180 662 L180 ${662 - h}`} stroke="#6b4a2e" strokeWidth={4 + 12 * sm(0.1, 0.8, p)} strokeLinecap="round" />
        {h > 80 && <Path d={`M180 ${662 - h * 0.55} Q 140 ${662 - h * 0.7} 120 ${662 - h * 0.8}`} stroke="#6b4a2e" strokeWidth={6 * sm(0.3, 0.8, p)} fill="none" />}
        {h > 110 && <Path d={`M180 ${662 - h * 0.65} Q 220 ${662 - h * 0.8} 240 ${662 - h * 0.88}`} stroke="#6b4a2e" strokeWidth={6 * sm(0.35, 0.8, p)} fill="none" />}
        {Array.from({ length: leaves }, (_, k) => {
          const a = rnd(k) * Math.PI * 2;
          const r = rnd(k + 1) * 70 * sm(0.15, 0.9, p);
          return <Circle key={k} cx={180 + Math.cos(a) * r * 1.3} cy={662 - h - 10 + Math.sin(a) * r * 0.8} r={16 + rnd(k + 2) * 12} fill={k % 3 ? '#4f9e48' : '#6abf5a'} />;
        })}
        {Array.from({ length: 9 }, (_, k) => (
          <Circle key={`fr${k}`} cx={180 + (rnd(k + 30) - 0.5) * 170} cy={662 - h - 10 + (rnd(k + 31) - 0.5) * 90} r={6 * pop((p - 0.86 - k * 0.012) / 0.05)} fill="#e85a3a" />
        ))}
        {h < 60 && h > 2 && (
          <>
            <Ellipse cx={172} cy={662 - h} rx={9} ry={4} fill="#5fae4a" transform={`rotate(-30 172 ${662 - h})`} />
            <Ellipse cx={188} cy={662 - h} rx={9} ry={4} fill="#5fae4a" transform={`rotate(30 188 ${662 - h})`} />
          </>
        )}
      </G>
      <Birds t={t} show={sm(0.9, 1, p)} />
    </>
  );
}

function Spring({ p, t }: Ctx) {
  const water = Math.pow(Math.min(1, p / 0.6), 0.6);
  const bub = Math.abs(Math.sin(t * 4));
  return (
    <>
      <Sky a={mix('#f0b070', '#9fd6f0', p)} b={mix('#f8dca0', '#f2f6e0', p)} />
      <Sun x={280} y={330} r={26} color={mix('#ffe08a', '#fff6d0', p)} glow={1 - p * 0.4} />
      <WaterDefs />
      <Defs>
        <LinearGradient id="dune1" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={mix('#f0c482', '#d8e6a0', p)} />
          <Stop offset="1" stopColor={mix('#c89a5a', '#a8c478', p)} />
        </LinearGradient>
        <LinearGradient id="dune2" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={mix('#e0a868', '#9ad478', sm(0.3, 1, p))} />
          <Stop offset="1" stopColor={mix('#b07a40', '#5f9e4a', sm(0.3, 1, p))} />
        </LinearGradient>
      </Defs>
      <Path d="M0 560 Q 90 510 180 560 Q 270 610 360 540 L360 720 L0 720 Z" fill="url(#dune1)" />
      <Path d="M0 560 Q 90 510 180 560 Q 270 610 360 540" stroke="#fff4d8" strokeWidth={1.5} fill="none" opacity={0.4} />
      <Path d="M0 620 Q 120 580 240 630 Q 300 650 360 610 L360 720 L0 720 Z" fill="url(#dune2)" />
      {water > 0.01 && (
        <G>
          <Ellipse cx={180} cy={603} rx={24 + 52 * water} ry={8 + 15 * water} fill="#7a6040" opacity={0.5} />
          <Ellipse cx={180} cy={600} rx={20 + 50 * water} ry={6 + 14 * water} fill="url(#water)" />
          <Ripples x={180} y={600} w={(20 + 50 * water) * 0.9} t={t * 1.6} />
        </G>
      )}
      <Stream d="M180 606 C 140 640 230 660 160 720" width={20 * sm(0.3, 0.9, p)} t={t} opacity={sm(0.3, 0.4, p)} />
      {water > 0.01 && (
        <G>
          <Ellipse cx={180} cy={598} rx={6 + 3 * bub} ry={2 + 2 * bub} fill="#e8fbff" opacity={0.8} />
          {[0, 1, 2, 3].map((k) => {
            const u = (t * 1.4 + k / 4) % 1;
            return <Circle key={k} cx={180 + (k - 1.5) * 4 * u * 3} cy={598 - 16 * Math.sin(u * Math.PI)} r={1.8 * water} fill="#e8fbff" opacity={1 - u} />;
          })}
        </G>
      )}
      {[
        [110, 600],
        [250, 610],
        [90, 660],
        [270, 670],
        [140, 700],
        [230, 705],
      ].map(([x, y], k) => (
        <Palm key={k} x={x} y={y} s={pop((p - 0.3 - k * 0.09) / 0.12) * 0.9} t={t} />
      ))}
      {Array.from({ length: 12 }, (_, k) => (
        <Flower key={`f${k}`} x={60 + rnd(k) * 240} y={630 + rnd(k + 1) * 80} s={pop((p - 0.7 - rnd(k + 2) * 0.25) / 0.06)} color={PETALS[k % 5]} />
      ))}
      <Birds t={t} show={sm(0.85, 1, p)} />
    </>
  );
}

function Sunrise({ p, t }: Ctx) {
  const sunY = 630 - 210 * Math.min(1, p * 1.1);
  return (
    <>
      <Sky a={mix('#070a1a', '#7ec4ec', sm(0, 1, p))} b={mix('#1a1430', '#ffd6a0', sm(0, 0.7, p))} />
      {Array.from({ length: 40 }, (_, k) => (
        <Circle
          key={k}
          cx={rnd(k) * W}
          cy={260 + rnd(k + 1) * 300}
          r={1 + rnd(k + 2)}
          fill="#fff"
          opacity={(1 - sm(k / 80, k / 80 + 0.25, p)) * (0.5 + 0.5 * Math.sin(t * 2 + k))}
        />
      ))}
      <Sun x={180} y={sunY} r={34} color={mix('#ff8a4a', '#fff2c0', p)} glow={0.3 + p * 0.7} />
      <Clouds t={t} y={330} color={mix('#3a2a4a', '#ffe8d8', p)} opacity={0.75} n={3} speed={4} />
      <Sea y={600} color={mix('#0a1020', '#3a8ab0', sm(0, 1, p))} sky={mix('#1a1430', '#ffd6a0', sm(0, 0.7, p))} t={t} />
      {Array.from({ length: 7 }, (_, k) => (
        <Rect
          key={`r${k}`}
          x={180 - (30 - k * 3) * (0.4 + p)}
          y={610 + k * 14}
          width={(60 - k * 6) * (0.4 + p)}
          height={3}
          rx={1.5}
          fill="#ffe6b0"
          opacity={sm(0, 0.5, p) * (0.8 - k * 0.08)}
        />
      ))}
      <Path d="M0 600 L 60 560 L 110 590 L 150 570 L 180 600 Z" fill={mix('#05070f', '#3a5a4a', p)} />
      <Path d="M220 600 L 270 550 L 320 585 L 360 565 L360 600 Z" fill={mix('#05070f', '#3a5a4a', p)} />
      <Birds t={t} show={sm(0.75, 1, p)} y={420} />
    </>
  );
}

function Lanterns({ p, t }: Ctx) {
  const N = 21;
  return (
    <>
      <Sky a={mix('#1a1030', '#2a1a40', p)} b={mix('#5a2a3a', '#f09a5a', p * 0.6)} />
      <Defs>
        <RadialGradient id="lglow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#ffc860" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#ffc860" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {Array.from({ length: 30 }, (_, k) => (
        <Circle
          key={`s${k}`}
          cx={rnd(k + 70) * 360}
          cy={180 + rnd(k + 80) * 140}
          r={0.8 + rnd(k) * 1.2}
          fill="#ffffff"
          opacity={(1 - p * 0.7) * (0.5 + 0.5 * Math.sin(t * 2 + k))}
        />
      ))}
      <Path d="M300 220 A 16 16 0 1 0 312 250 A 12 12 0 1 1 300 220 Z" fill="#fff2c0" />
      {/* domes and a minaret far behind */}
      <Path d="M120 560 Q 120 500 170 490 Q 220 500 220 560 Z" fill="#241a36" />
      <Rect x={248} y={440} width={14} height={130} fill="#241a36" />
      <Path d="M244 444 L 255 410 L 266 444 Z" fill="#241a36" />
      {/* houses whose windows light up */}
      {[
        [0, 560, 60, 80],
        [56, 590, 70, 50],
        [122, 550, 56, 90],
        [174, 580, 72, 60],
        [242, 560, 58, 80],
        [296, 585, 70, 55],
      ].map(([x, y, w, h], i) => (
        <G key={`b${i}`}>
          <Rect x={x} y={y} width={w} height={h + 100} fill={i % 2 ? '#1a1228' : '#140e22'} />
          <Path d={`M${x - 3} ${y} L ${x + w + 3} ${y}`} stroke="#2a2040" strokeWidth={3} />
          {[0, 1].map((r) =>
            [0, 1].map((c) => {
              const wk = i * 4 + r * 2 + c;
              const on = sm(wk / 26, (wk + 2) / 26, p);
              return (
                <Rect key={`${r}${c}`} x={x + 10 + c * (w / 2 - 4)} y={y + 14 + r * 28} width={w / 2 - 16} height={16} rx={2} fill={mix('#2a2238', '#ffc860', on)} opacity={0.9} />
              );
            }),
          )}
        </G>
      ))}
      {[0, 1, 2].map((row) => {
        const y0 = 340 + row * 80;
        const sag = 40;
        return (
          <G key={row}>
            <Path d={`M-10 ${y0} Q 180 ${y0 + sag * 2} 370 ${y0}`} stroke="#3a3040" strokeWidth={1.5} fill="none" />
            {Array.from({ length: 7 }, (_, j) => {
              const k = row * 7 + [5, 3, 1, 0, 2, 4, 6][j];
              const x = 20 + j * 53;
              const u = x / 360;
              const y = y0 + sag * 2 * 2 * u * (1 - u) + 4;
              const lit = sm(k / N, (k + 0.6) / N, p);
              const sw = Math.sin(t * 1.2 + k) * 3;
              return (
                <G key={k} transform={`rotate(${sw} ${x} ${y - 4})`}>
                  {lit > 0 && <Circle cx={x} cy={y + 12} r={30} fill="url(#lglow)" opacity={lit * (0.85 + 0.15 * Math.sin(t * 6 + k))} />}
                  <Line x1={x} y1={y - 4} x2={x} y2={y + 2} stroke="#3a3040" strokeWidth={1.5} />
                  <Rect x={x - 8} y={y + 2} width={16} height={20} rx={5} fill={mix('#3a2a30', '#ffcf6a', lit)} stroke="#6a4a2a" strokeWidth={1.5} />
                  <Rect x={x - 5} y={y + 21} width={10} height={3} fill="#6a4a2a" />
                </G>
              );
            })}
          </G>
        );
      })}
    </>
  );
}

function Path3({ p, t, n, e }: Ctx) {
  const max = Math.min(60, n);
  const per = n / max;
  return (
    <>
      <Sky a={mix('#a8c8d8', '#9fd6f2', p)} b="#f4f0dc" />
      <Sun x={180} y={410} r={24} color="#fff3c8" glow={0.4 + p * 0.6} />
      <Hills y={470} color="#9cc490" amp={30} />
      <Ground y={470} color="#7fb66a" tufts={22} seed={3} />
      <Defs>
        <LinearGradient id="road" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#e8d6a8" />
          <Stop offset="1" stopColor="#c4a670" />
        </LinearGradient>
      </Defs>
      <Path d="M170 470 L 190 470 L 300 720 L 60 720 Z" fill="url(#road)" />
      <Path d="M176 470 L 120 720 M184 470 L 240 720" stroke="#b09060" strokeWidth={2} opacity={0.35} />
      {Array.from({ length: max }, (_, k) => {
        const on = e >= (k + 1) * per - 0.001;
        const side = k % 2 ? 1 : -1;
        const z = 1 - Math.floor(k / 2) / (max / 2); // near first, then away
        const y = 470 + 250 * z * z;
        const half = 10 + 120 * z * z;
        const x = Math.max(56, Math.min(304, 180 + side * (half + 14 + 20 * z)));
        const s = (0.35 + 1.1 * z * z) * pop(on ? cl((e - (k + 1) * per) / per + 1) : 0);
        return <Flower key={k} x={x} y={y} s={s} color={PETALS[k % 5]} stem={14} />;
      })}
      <Birds t={t} show={sm(0.85, 1, p)} y={360} />
    </>
  );
}

function Rain({ p, t }: Ctx) {
  const rain = Math.pow(cl(p / 0.22), 0.7) * (1 - sm(0.8, 0.95, p));
  const wet = sm(0.2, 0.7, p);
  return (
    <>
      <Sky a={mix(mix('#c8a070', '#5e6878', rain), '#8fcff0', sm(0.85, 1, p))} b={mix(mix('#e8c890', '#a8b0b8', rain), '#e8f4e8', sm(0.8, 1, p))} />
      <Sun x={290} y={340} r={22} color="#fff3c8" glow={sm(0.85, 1, p)} />
      <Clouds t={t} y={290} color={mix('#8a8a96', '#ffffff', sm(0.8, 1, p))} opacity={Math.pow(cl(p / 0.2), 0.5)} n={6} speed={3} />
      <WaterDefs top="#a8d8ec" deep="#5a8aa8" />
      <Defs>
        <LinearGradient id="soil" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={mix('#c89a66', '#7ab866', sm(0.3, 0.9, p))} />
          <Stop offset="1" stopColor={mix('#8a6238', '#3f7e3a', sm(0.3, 0.9, p))} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={560} width={W} height={160} fill="url(#soil)" />
      {Array.from({ length: 12 }, (_, k) => (
        <Path
          key={`c${k}`}
          d={`M${rnd(k) * W} ${580 + rnd(k + 1) * 120} l ${15 - rnd(k + 2) * 30} ${8} l ${10} ${-6}`}
          stroke="#6a4a28"
          strokeWidth={1.5}
          fill="none"
          opacity={1 - sm(0.2, 0.5, p)}
        />
      ))}
      {/* puddles gather where the ground was cracked */}
      {[
        [90, 640, 34],
        [250, 610, 26],
        [190, 690, 40],
      ].map(([x, y, r], k) => (
        <G key={`p${k}`} opacity={wet * (1 - sm(0.85, 1, p) * 0.6)}>
          <Ellipse cx={x} cy={y} rx={r * wet} ry={r * 0.24 * wet} fill="url(#water)" />
          <Ellipse cx={x - r * 0.2} cy={y - 1.5} rx={r * 0.5 * wet} ry={1.4} fill="#ffffff" opacity={0.35} />
        </G>
      ))}
      {rain > 0.01 &&
        Array.from({ length: 46 }, (_, k) => {
          const x = rnd(k) * W;
          const sp = 0.8 + rnd(k + 3) * 0.4;
          const y = 300 + ((rnd(k + 1) * 420 + t * 560 * sp) % 420);
          const near = k % 3 === 0;
          return (
            <G key={`r${k}`} opacity={rain * (near ? 0.95 : 0.55)}>
              <Line x1={x} y1={y} x2={x - (near ? 4 : 2.5)} y2={y + (near ? 20 : 12)} stroke="#e4f2fb" strokeWidth={near ? 1.8 : 1.1} strokeLinecap="round" />
              <Circle cx={x - (near ? 4 : 2.5)} cy={y + (near ? 20 : 12)} r={near ? 1.4 : 0.9} fill="#ffffff" />
            </G>
          );
        })}
      {rain > 0.01 &&
        Array.from({ length: 16 }, (_, k) => {
          const u = (t * 2.4 + rnd(k + 90)) % 1;
          const x = rnd(k + 80) * W;
          const y = 575 + rnd(k + 81) * 135;
          const r = 1.5 + 9 * u;
          return (
            <G key={`s${k}`} opacity={rain * (1 - u)}>
              <Ellipse cx={x} cy={y} rx={r} ry={r * 0.3} stroke="#e4f2fb" strokeWidth={1} fill="none" />
              <Circle cx={x - 4 * u} cy={y - 7 * Math.sin(u * Math.PI)} r={1} fill="#e4f2fb" />
              <Circle cx={x + 4 * u} cy={y - 6 * Math.sin(u * Math.PI)} r={1} fill="#e4f2fb" />
            </G>
          );
        })}
      {Array.from({ length: 70 }, (_, k) => {
        const g = sm(0.25 + rnd(k + 5) * 0.5, 0.4 + rnd(k + 5) * 0.5, p);
        if (g <= 0) return null;
        const x = rnd(k + 7) * W;
        const y = 570 + rnd(k + 8) * 150;
        const lean = Math.sin(t * 1.5 + k) * 2;
        return (
          <G key={`g${k}`}>
            <Path d={`M${x} ${y} q 2 ${-8 * g} ${4 + lean} ${-14 * g}`} stroke={k % 2 ? '#3f8a3a' : '#57a446'} strokeWidth={2} fill="none" strokeLinecap="round" />
            <Path d={`M${x + 2} ${y} q -2 ${-6 * g} ${-3 + lean} ${-10 * g}`} stroke="#6fb85a" strokeWidth={1.6} fill="none" strokeLinecap="round" />
          </G>
        );
      })}
      {Array.from({ length: 10 }, (_, k) => (
        <Flower key={`f${k}`} x={rnd(k + 60) * W} y={590 + rnd(k + 61) * 120} s={pop((p - 0.75 - rnd(k) * 0.2) / 0.06)} color={PETALS[k % 5]} />
      ))}
      <G opacity={sm(0.85, 1, p) * 0.55}>
        {['#ff6a6a', '#ffb04a', '#ffe66a', '#6ad06a', '#6ab0ff', '#9a7aff'].map((c, k) => (
          <Path key={k} d={`M20 560 A 160 160 0 0 1 340 560`} stroke={c} strokeWidth={5} fill="none" transform={`translate(${k * 5} ${k * 5}) scale(${1 - k * 0.029})`} />
        ))}
      </G>
    </>
  );
}

function Galaxy({ e, n, p, t }: Ctx) {
  const max = Math.min(n, 100) * 3;
  const shown = Math.floor((e / n) * max);
  const rot = t * 4;
  return (
    <>
      <Sky a="#03040c" b="#0c0a22" />
      {Array.from({ length: 30 }, (_, k) => (
        <Circle key={`b${k}`} cx={rnd(k + 200) * W} cy={rnd(k + 201) * H} r={0.8} fill="#fff" opacity={0.4} />
      ))}
      <Defs>
        <RadialGradient id="neb1" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#8a5ad8" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#8a5ad8" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="neb2" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#3a9ad8" stopOpacity={0.3} />
          <Stop offset="1" stopColor="#3a9ad8" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={110} cy={420} rx={120} ry={80} fill="url(#neb1)" opacity={sm(0, 0.7, p)} />
      <Ellipse cx={260} cy={580} rx={130} ry={70} fill="url(#neb2)" opacity={sm(0.1, 0.9, p)} />
      <G transform={`rotate(${rot} 180 500)`}>
        <Defs>
          <RadialGradient id="core" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#fff2d0" stopOpacity={0.8} />
            <Stop offset="1" stopColor="#fff2d0" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={180} cy={500} r={14 + 50 * p} fill="url(#core)" />
        <Circle cx={180} cy={500} r={3 + 8 * p} fill="#fff6e0" />
        {Array.from({ length: shown }, (_, k) => {
          const arm = k % 3;
          const r = 8 + (k / max) * 150 + rnd(k) * 12;
          const a = r / 26 + (arm * Math.PI * 2) / 3 + (rnd(k + 1) - 0.5) * 0.5;
          return <Circle key={k} cx={180 + Math.cos(a) * r} cy={500 + Math.sin(a) * r * 0.62} r={0.8 + rnd(k + 2) * 1.6} fill={k % 7 ? '#dfe6ff' : '#ffd6a0'} opacity={0.9} />;
        })}
      </G>
      <Path d="M 0 690 Q 120 650 220 676 Q 300 694 360 670 L 360 720 L 0 720 Z" fill="#05060c" />
      <G transform="translate(96 664)">
        <Path d="M -6 0 L -5 -16 L 5 -16 L 6 0 Z" fill="#05060c" />
        <Circle cx={0} cy={-21} r={5} fill="#05060c" />
        <Line x1={4} y1={-14} x2={14} y2={-26} stroke="#05060c" strokeWidth={3} strokeLinecap="round" />
      </G>
    </>
  );
}

function Bridge({ p, t, frac }: Ctx) {
  const N = 14;
  const laid = Math.min(N, Math.floor(p * N + 0.0001));
  const x0 = 96;
  const x1 = 264;
  const step = (x1 - x0) / N;
  const walkerX = p >= 1 ? x0 + N * step + 30 : x0 + laid * step - (laid > 0 ? step / 2 : 30);
  return (
    <>
      <Sky a={mix('#6a8aa8', '#9fd6f2', p)} b="#eef2e0" />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.7} />
      <Hills y={500} color="#8ab0a0" amp={40} />
      <Sea y={640} color="#3a8ab0" t={t} />
      {Array.from({ length: 6 }, (_, k) => (
        <Line key={k} x1={((k * 70 + t * 30) % 400) - 20} y1={660 + k * 9} x2={((k * 70 + t * 30) % 400) + 10} y2={660 + k * 9} stroke="#bfe6f4" strokeWidth={2} opacity={0.6} />
      ))}
      <Defs>
        <LinearGradient id="cliffL" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#5a4a3a" />
          <Stop offset="1" stopColor="#7a6650" />
        </LinearGradient>
        <LinearGradient id="cliffR" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#5e4e3e" />
          <Stop offset="1" stopColor="#4a3c30" />
        </LinearGradient>
      </Defs>
      <Path d="M0 540 L 100 540 L 96 600 L 104 640 L 90 720 L 0 720 Z" fill="url(#cliffL)" />
      <Path d="M260 540 L 360 540 L 360 720 L 270 720 L 256 650 L 264 600 Z" fill="url(#cliffR)" />
      <Path d="M20 580 L 90 576 M10 630 L 80 640 M280 590 L 350 586 M276 650 L 350 660" stroke="#3e3226" strokeWidth={1.5} opacity={0.5} />
      {[
        [120, 700, 12],
        [230, 690, 10],
        [180, 712, 8],
      ].map(([x, y, r], k) => (
        <G key={`rk${k}`}>
          <Ellipse cx={x} cy={y} rx={r} ry={r * 0.5} fill="#5a5a52" />
          <Ellipse cx={x} cy={y + r * 0.3} rx={r + 6} ry={2} fill="#ffffff" opacity={0.5} />
        </G>
      ))}
      <Tree x={36} y={534} s={0.9} c1="#3f8f45" c2="#5fb35a" sway={Math.sin(t) * 1.5} />
      <Tree x={326} y={534} s={1} c1="#3f8f45" c2="#5fb35a" sway={Math.sin(t + 1) * 1.5} />
      <Rect x={0} y={530} width={100} height={12} fill="#5fae5a" />
      <Rect x={260} y={530} width={100} height={12} fill="#5fae5a" />
      {/* posts at both ends and rope rails that follow the planks */}
      {[x0 - 4, x1 + 2].map((x) => (
        <Rect key={x} x={x} y={512} width={4} height={30} fill="#6a4a2c" />
      ))}
      <Path d={`M ${x0} 514 Q ${(x0 + x1) / 2} 530 ${x1} 514`} stroke="#c8a878" strokeWidth={1.5} fill="none" opacity={0.9} />
      <Path d={`M ${x0} 524 Q ${(x0 + x1) / 2} 540 ${x1} 524`} stroke="#c8a878" strokeWidth={1.2} fill="none" opacity={0.7} />
      {Array.from({ length: laid }, (_, k) => {
        const drop = k === laid - 1 ? (1 - frac) * 0 : 0;
        return <Rect key={k} x={x0 + k * step + 1} y={538 + drop} width={step - 2} height={7} rx={1.5} fill={k % 2 ? '#a07a4a' : '#b08a56'} />;
      })}
      {laid < N && p > 0 && (
        <Rect x={x0 + laid * step + 1} y={538 - 40 * (1 - (p * N - laid))} width={step - 2} height={7} rx={1.5} fill="#b08a56" opacity={0.35 + 0.65 * (p * N - laid)} />
      )}
      <Walker x={walkerX} y={538} s={0.8} swing={Math.sin(frac * Math.PI)} />
      {Array.from({ length: 6 }, (_, k) => (
        <Flower key={`f${k}`} x={275 + k * 14} y={536} s={pop((p - 0.9 - k * 0.012) / 0.05) * 0.8} color={PETALS[k % 5]} stem={10} />
      ))}
    </>
  );
}

function Honey({ p, t, n, e }: Ctx) {
  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) cells.push({ x: 62 + c * 46 + (r % 2) * 23, y: 380 + r * 40 });
  const max = cells.length;
  const per = n / max;
  const hexPts = (x: number, y: number, s: number) =>
    Array.from({ length: 6 }, (_, k) => {
      const a = (Math.PI / 3) * k + Math.PI / 6;
      return `${x + Math.cos(a) * s},${y + Math.sin(a) * s}`;
    }).join(' ');
  return (
    <>
      <Sky a="#3a2a10" b="#6a4a18" />
      <Defs>
        <RadialGradient id="hlight" cx="0.5" cy="0.4" r="0.6">
          <Stop offset="0" stopColor="#ffd070" stopOpacity={0.25 + 0.25 * p} />
          <Stop offset="1" stopColor="#ffd070" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={170} width={W} height={550} fill="url(#hlight)" />
      <Rect x={26} y={344} width={308} height={308} rx={6} fill="none" stroke="#8a5e2a" strokeWidth={12} />
      <Rect x={26} y={344} width={308} height={308} rx={6} fill="none" stroke="#b07c3a" strokeWidth={3} />
      {cells.map((c, k) => {
        const f = cl((e - k * per) / per);
        return (
          <G key={k}>
            <Polygon points={hexPts(c.x, c.y, 24)} fill="#4a3412" stroke="#c89a3a" strokeWidth={2} />
            {f > 0 && <Polygon points={hexPts(c.x, c.y, 21 * f)} fill="#f2b632" opacity={0.95} />}
            {f > 0.6 && <Ellipse cx={c.x - 6} cy={c.y - 7} rx={5} ry={3} fill="#fff4c0" opacity={0.6} />}
            {f >= 1 && k % 5 === 2 && <Path d={`M ${c.x} ${c.y + 18} q 2 ${8 + Math.sin(t * 2 + k) * 3} 0 ${12 + Math.sin(t * 2 + k) * 3} q -2 -3 0 -12 Z`} fill="#f2b632" />}
          </G>
        );
      })}
      {Array.from({ length: 10 }, (_, k) => (
        <Flower key={`hf${k}`} x={20 + k * 36} y={700} s={0.5 + 0.5 * sm(k * 0.05, k * 0.05 + 0.3, p)} color={PETALS[k % 5]} stem={14} />
      ))}
      {[0, 1, 2, 3, 4].map((k) => {
        const a = t * (0.8 + k * 0.3) + k * 2;
        const x = 180 + Math.cos(a) * (110 + k * 20);
        const y = 520 + Math.sin(a * 1.3) * 120;
        return (
          <G key={`b${k}`} transform={`translate(${x} ${y})`} opacity={0.4 + p * 0.6}>
            <Ellipse cx={-3} cy={-6} rx={5} ry={3} fill="#fff" opacity={0.7} transform={`rotate(${Math.sin(t * 40) * 20})`} />
            <Ellipse cx={0} cy={0} rx={7} ry={4.5} fill="#f2b632" />
            <Line x1={-1} y1={-4} x2={-1} y2={4} stroke="#2a1a08" strokeWidth={2} />
            <Line x1={3} y1={-4} x2={3} y2={4} stroke="#2a1a08" strokeWidth={2} />
          </G>
        );
      })}
    </>
  );
}

function Boat({ p, t }: Ctx) {
  const calm = 1 - sm(0, 1, p);
  const bx = 70 + 140 * sm(0, 1, p);
  const by = 610 + Math.sin(t * 2) * 6 * (0.3 + calm);
  const tilt = Math.sin(t * 1.6) * 7 * (0.2 + calm);
  return (
    <>
      <Sky a={mix('#1a2030', '#8fcff0', p)} b={mix('#3a4050', '#ffe6c0', p)} />
      <Clouds t={t} y={290} color={mix('#2a2e3a', '#ffffff', p)} opacity={0.9} n={4} speed={8 * (0.3 + calm)} />
      {calm > 0.5 && (
        <Path
          d={`M${120 + Math.sin(t) * 20} 330 l -10 40 l 12 -4 l -8 36`}
          stroke="#fff6c0"
          strokeWidth={2}
          fill="none"
          opacity={Math.max(0, Math.sin(t * 5)) * (calm - 0.5) * 2}
        />
      )}
      {/* a lighthouse on the far rock, its beam sweeping while the night is dark */}
      <G>
        <Path d="M 40 600 L 46 560 L 56 560 L 62 600 Z" fill="#e8e0d0" />
        <Rect x={44} y={570} width={14} height={6} fill="#c84a3a" />
        <Rect x={46} y={552} width={10} height={8} fill="#ffe8a0" opacity={0.6 + 0.4 * calm} />
        {calm > 0.15 && (
          <Path
            d={`M 51 556 L ${51 + Math.cos(t) * 140} ${556 - 20 + Math.sin(t) * 10} L ${51 + Math.cos(t) * 140} ${556 + 20 + Math.sin(t) * 10} Z`}
            fill="#fff6c0"
            opacity={0.18 * calm}
          />
        )}
      </G>
      {calm > 0.1 &&
        Array.from({ length: 40 }, (_, k) => {
          const x = ((rnd(k + 300) * 420 + t * 60) % 400) - 20;
          const y = 250 + ((rnd(k + 301) * 400 + t * 420) % 400);
          return <Line key={`rn${k}`} x1={x} y1={y} x2={x - 5} y2={y + 14} stroke="#cfe0f0" strokeWidth={1.2} opacity={0.5 * calm} />;
        })}
      <G opacity={sm(0.5, 0.9, p)}>
        <Ellipse cx={300} cy={600} rx={60} ry={16} fill="#d8c08a" />
        <Palm x={300} y={596} s={0.8} t={t} />
      </G>
      <Sea y={600} color={mix('#1a3040', '#3aa0c0', p)} t={t} />
      {Array.from({ length: 5 }, (_, row) => {
        const y = 612 + row * 22;
        const amp = 4 + 10 * calm;
        let d = `M0 ${y}`;
        for (let x = 0; x <= W; x += 30) d += ` Q ${x + 15} ${y - amp * Math.sin(t * 2 + x * 0.05 + row)} ${x + 30} ${y}`;
        return <Path key={row} d={d} stroke={mix('#5a7080', '#bfe6f4', p)} strokeWidth={2} fill="none" opacity={0.6} />;
      })}
      <G transform={`translate(${bx} ${by}) rotate(${tilt})`}>
        <Line x1={-8} y1={0} x2={-8} y2={-70} stroke="#5a3e26" strokeWidth={3} />
        <Path d={`M -6 -66 Q ${14 + 10 * (1 - calm)} -40 -6 -8 Z`} fill="#f2ead8" opacity={0.95} />
        <Path d={`M -10 -64 Q ${-26 - 6 * (1 - calm)} -40 -10 -12 Z`} fill="#e2d6bc" />
        <Path d="M-44 0 L 44 0 Q 40 16 30 18 L -30 18 Q -40 16 -44 0 Z" fill="#8a5a34" />
        <Path d="M-42 4 L 42 4 M-38 10 L 38 10" stroke="#6a4226" strokeWidth={1.2} />
        <Walker x={16} y={0} s={0.7} swing={Math.sin(t * 2.5)} />
        <Line x1={24} y1={-16} x2={46 + Math.sin(t * 2.5) * 6} y2={22} stroke="#c8a070" strokeWidth={2.5} />
      </G>
    </>
  );
}

/**
 * Snow becomes a river: with every count the snowline climbs the peak, meltwater runs down
 * in rivulets that join, drop over a ledge and wind through a valley that turns green.
 */
function Pine({ x, y, s }: { x: number; y: number; s: number }) {
  if (s <= 0.01) return null;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Ellipse cx={3} cy={1} rx={9} ry={2.5} fill="#000000" opacity={0.18} />
      <Rect x={-1.6} y={-8} width={3.2} height={9} fill="#5a3e26" />
      <Path d="M0 -40 L 9 -24 L 4 -24 L 12 -12 L 5 -12 L 14 -2 L -14 -2 L -5 -12 L -12 -12 L -4 -24 L -9 -24 Z" fill="#2f6b3a" />
      <Path d="M0 -40 L 9 -24 L 4 -24 L 12 -12 L 5 -12 L 14 -2 L 0 -2 Z" fill="#245a30" />
    </G>
  );
}

function Mountain({ p, t }: Ctx) {
  const melt = sm(0, 0.85, p);
  const green = sm(0, 1, p);
  // water shows clearly from the first count, then keeps growing
  const flow = Math.pow(Math.min(1, p / 0.55), 0.6);
  // the snowline: low on the slopes at first, only the summit is white at the end
  const line = 560 - 200 * melt;
  // a ragged edge across the peak at height y, from left to right (or back)
  const jag = (y: number, back = false) => {
    const pts = Array.from({ length: 13 }, (_, k) => `L ${30 + k * 25} ${y + (k % 2 ? 10 : -6) + rnd(k + 70) * 10}`);
    return (back ? pts.reverse() : pts).join(' ');
  };
  const river = 'M 196 470 C 186 500 214 520 200 548 L 200 556 C 170 600 250 620 196 660 C 160 690 230 705 210 740';
  return (
    <>
      <Sky a={mix('#9fb0c8', '#78bfe8', green)} b={mix('#e6ecf2', '#f2f6e8', green)} />
      <Sun x={292} y={330 - 20 * p} r={20} color="#fff3c8" glow={0.35 + p * 0.65} />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.55} n={2} speed={3} />
      <Defs>
        <LinearGradient id="mtLit" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#9aa6b6" />
          <Stop offset="1" stopColor="#6e7a8a" />
        </LinearGradient>
        <LinearGradient id="mtSnow" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#ffffff" />
          <Stop offset="1" stopColor="#dde8f2" />
        </LinearGradient>
        <LinearGradient id="mtValley" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={mix('#a09a84', '#7cbf5e', green)} />
          <Stop offset="1" stopColor={mix('#7a7462', '#4e9a44', green)} />
        </LinearGradient>
        <ClipPath id="mtClip">
          <Path d="M -20 600 L 110 400 L 140 410 L 180 300 L 215 380 L 240 372 L 380 600 Z" />
        </ClipPath>
      </Defs>
      {/* the far range, pale with distance */}
      <Path d="M -10 560 L 40 470 L 70 500 L 105 445 L 130 480 L 150 470 L 150 560 Z" fill="#aab8c8" />
      <Path d="M 240 560 L 270 470 L 300 500 L 330 440 L 370 520 L 370 560 Z" fill="#aab8c8" />
      <Path d="M 40 470 L 52 492 L 62 488 L 70 500 L 78 488 L 92 470 L 105 445 L 98 462 L 84 470 L 70 478 Z" fill="#eef3f8" opacity={1 - melt * 0.5} />
      <Path d="M 330 440 L 340 470 L 330 466 L 318 474 L 300 500 L 312 476 L 322 460 Z" fill="#eef3f8" opacity={1 - melt * 0.5} />
      {/* the peak: a lit face and a shadowed face */}
      <Path d="M -20 600 L 110 400 L 140 410 L 180 300 L 215 380 L 240 372 L 380 600 Z" fill="url(#mtLit)" />
      <Path d="M 180 300 L 215 380 L 240 372 L 380 600 L 200 600 L 196 470 Z" fill="#56616f" opacity={0.75} />
      <Path d="M 180 300 L 168 380 L 150 430 M 180 300 L 196 400 L 196 470 M 110 400 L 120 470 M 240 372 L 262 450" stroke="#4a5462" strokeWidth={1.4} opacity={0.5} fill="none" />
      {/* snow above the snowline, its edge ragged like real snow */}
      <G clipPath="url(#mtClip)">
        <Path d={`M 0 200 L 360 200 L 360 ${line} ${jag(line, true)} L 0 ${line} Z`} fill="url(#mtSnow)" />
        <Path d={`M 180 300 L 215 380 L 240 372 L 380 600 L 200 600 L 196 470 Z`} fill="#8796ac" opacity={0.28} />
        {/* wet dark rock just under the melting edge */}
        <Path d={`M 0 ${line + 6} ${jag(line + 6)} L 360 ${line + 22} L 0 ${line + 22} Z`} fill="#4a5462" opacity={0.25 * (1 - sm(0.9, 1, p))} />
      </G>
      {/* mist drifting along the snowline */}
      {Array.from({ length: 3 }, (_, k) => (
        <Ellipse key={`m${k}`} cx={((t * 6 + k * 140) % 460) - 50} cy={line + 8 + k * 6} rx={70} ry={9} fill="#ffffff" opacity={0.28} />
      ))}
      {/* rivulets from the snow, joining into one stream */}
      {[`M 150 ${line + 4} C 160 ${line + 40} 185 450 196 470`, `M 232 ${line + 6} C 222 ${line + 40} 205 450 196 470`, `M 190 ${line} C 194 ${line + 30} 192 440 196 470`].map(
        (d, k) => (
          <Path
            key={`r${k}`}
            d={d}
            stroke="#9fdcf2"
            strokeWidth={1.4 + 1.6 * flow}
            fill="none"
            strokeDasharray={`${220 * Math.pow(cl((p - k * 0.03) / 0.35), 0.6)} 400`}
            strokeLinecap="round"
            opacity={0.9}
          />
        ),
      )}
      <Path d="M -20 600 L 380 600 L 380 720 L -20 720 Z" fill="url(#mtValley)" />
      <Path d="M -20 600 Q 90 580 180 604 Q 270 628 380 596 L 380 620 L -20 620 Z" fill={mix('#8e8874', '#6aae52', green)} />
      {/* the river: drops over the ledge, then winds down the valley, widening */}
      <Stream d={river} width={3 + 14 * flow} t={t} opacity={p > 0 ? 0.6 + 0.4 * sm(0, 0.1, p) : 0} />
      <Path d={river} stroke="#ffffff" strokeWidth={1.2 + 2 * flow} fill="none" strokeDasharray={`${1000 * flow} 1200`} opacity={0.35} />
      {/* spray where it falls over the ledge */}
      {flow > 0.2 &&
        Array.from({ length: 6 }, (_, k) => {
          const u = (t * 0.9 + k / 6) % 1;
          return <Circle key={`sp${k}`} cx={200 + Math.sin(k * 2.3) * 10 * u} cy={556 - u * 10} r={2 + 4 * u} fill="#ffffff" opacity={0.5 * (1 - u) * flow} />;
        })}
      {/* rocks */}
      {[
        [120, 640, 14],
        [262, 668, 18],
        [80, 700, 12],
        [300, 630, 10],
      ].map(([x, y, r], k) => (
        <G key={`rk${k}`}>
          <Ellipse cx={x + 2} cy={y + 3} rx={r} ry={r * 0.35} fill="#000000" opacity={0.15} />
          <Path d={`M ${x - r} ${y} Q ${x - r * 0.6} ${y - r * 0.9} ${x} ${y - r * 0.8} Q ${x + r * 0.8} ${y - r * 0.7} ${x + r} ${y} Z`} fill="#8a8a82" />
          <Path d={`M ${x} ${y - r * 0.8} Q ${x + r * 0.8} ${y - r * 0.7} ${x + r} ${y} L ${x + 2} ${y} Z`} fill="#6a6a62" />
        </G>
      ))}
      {/* pines grow along the banks, nearest the water first */}
      {Array.from({ length: 14 }, (_, k) => {
        const side = k % 2 ? 1 : -1;
        const yy = 600 + Math.floor(k / 2) * 18;
        const x = 200 + side * (40 + rnd(k + 90) * 90) + (yy > 650 ? side * 10 : 0);
        return <Pine key={`pn${k}`} x={x} y={yy} s={pop((p - 0.12 - k * 0.045) / 0.1) * (0.7 + (yy - 600) / 160)} />;
      })}
      {Array.from({ length: 12 }, (_, k) => (
        <Flower key={`fl${k}`} x={50 + rnd(k + 110) * 260} y={640 + rnd(k + 111) * 70} s={pop((p - 0.7 - rnd(k + 112) * 0.25) / 0.06) * 0.8} color={PETALS[k % 5]} stem={10} />
      ))}
      <Birds t={t} show={sm(0.85, 1, p)} />
    </>
  );
}

function Garden3({ segs, t, p }: Ctx) {
  const parts = segs.length === 3 ? segs : [0, 1, 2].map((i) => cl(p * 3 - i));
  const colors = ['#f7a8bd', '#ffd34a', '#b8a0ff'];
  return (
    <>
      <Sky a={mix('#cfe0e8', '#9fd6f2', p)} b="#f6f2e0" />
      <Sun x={180} y={330} r={22} color="#fff3c8" glow={0.4 + p * 0.6} />
      <Hills y={610} color="#9cc490" amp={30} />
      <Ground y={640} color="#7fb66a" seed={4} />
      {Array.from({ length: 13 }, (_, k) => (
        <G key={`f${k}`}>
          <Rect x={4 + k * 28} y={592} width={8} height={52} rx={2} fill="#e8dcc0" />
          <Path d={`M${4 + k * 28} 592 l 4 -8 l 4 8 Z`} fill="#e8dcc0" />
        </G>
      ))}
      <Rect x={0} y={604} width={360} height={5} fill="#d8ccb0" />
      <Rect x={0} y={628} width={360} height={5} fill="#d8ccb0" />
      {[30, 330].map((bx, i) => (
        <G key={`bu${i}`}>
          <Circle cx={bx - 18} cy={640} r={22} fill="#4f9a3e" />
          <Circle cx={bx + 14} cy={636} r={26} fill="#5aa848" />
          <Circle cx={bx} cy={620} r={22} fill="#68b454" />
        </G>
      ))}
      <Path d="M150 720 Q 175 690 165 650 L 195 650 Q 205 690 230 720 Z" fill="#d8c49a" opacity={0.8} />
      <Path d="M80 650 Q 180 640 280 650 L 290 668 Q 180 660 70 668 Z" fill="#6a4a2e" opacity={0.55} />
      {parts.map((g, i) => {
        const x = 110 + i * 70;
        const h = 170 * Math.pow(sm(0, 0.7, g), 0.7);
        const open = sm(0.6, 1, g);
        const sway = Math.sin(t + i) * 2;
        return (
          <G key={i} transform={`rotate(${sway} ${x} 650)`}>
            <Path d={`M${x} 650 L${x} ${650 - h}`} stroke="#4c8a3a" strokeWidth={5} />
            {h > 50 && <Ellipse cx={x - 14} cy={650 - h * 0.4} rx={14} ry={5} fill="#5c9c3e" transform={`rotate(-30 ${x - 14} ${650 - h * 0.4})`} />}
            {h > 80 && <Ellipse cx={x + 14} cy={650 - h * 0.6} rx={14} ry={5} fill="#5c9c3e" transform={`rotate(30 ${x + 14} ${650 - h * 0.6})`} />}
            {h > 10 &&
              Array.from({ length: 8 }, (_, k) => (
                <Ellipse
                  key={k}
                  cx={x}
                  cy={650 - h - 14 * open}
                  rx={6 + 8 * open}
                  ry={6 + 14 * open}
                  fill={colors[i]}
                  transform={`rotate(${k * 45 * open} ${x} ${650 - h})`}
                  opacity={0.5 + open * 0.5}
                />
              ))}
            {h > 10 && <Circle cx={x} cy={650 - h} r={5 + 6 * open} fill="#e8a020" />}
          </G>
        );
      })}
      <Birds t={t} show={sm(0.9, 1, p)} />
    </>
  );
}

function FullMoon({ p, t }: Ctx) {
  // a crescent that fills night by night until the full moon
  const k = Math.pow(cl(p), 0.7);
  return (
    <>
      <Sky a="#050a1c" b={mix('#0e1838', '#1e2c5a', p)} />
      {Array.from({ length: 50 }, (_, i) => (
        <Circle key={i} cx={rnd(i) * W} cy={200 + rnd(i + 1) * 420} r={0.8 + rnd(i + 2)} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * 1.5 + i)} />
      ))}
      <Defs>
        <RadialGradient id="moonglow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#fff6dc" stopOpacity={0.35 * (0.3 + k)} />
          <Stop offset="1" stopColor="#fff6dc" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={180} cy={450} r={150} fill="url(#moonglow)" />
      <Circle cx={180} cy={450} r={62} fill="#fff6dc" />
      <Circle cx={180} cy={450} r={62} fill="#1a2448" opacity={0.12} />
      {k < 0.999 && <Circle cx={168 - 124 * k} cy={450} r={62} fill={mix('#0e1838', '#1e2c5a', p)} opacity={1 - k * 0.15} />}
      <Path d="M0 650 Q 100 610 200 640 Q 290 665 360 630 L360 720 L0 720 Z" fill="#070912" />
      <Path d="M130 650 L 130 600 Q 150 575 170 600 L 170 650 Z" fill="#070912" />
      <Rect x={146} y={560} width={8} height={40} fill="#070912" />
      <Path d="M150 552 l 4 8 l -8 0 Z" fill="#070912" />
      <Rect x={140} y={610 + 0} width={6} height={10} fill="#ffcf6a" opacity={sm(0.3, 0.6, p)} />
    </>
  );
}

function Fireflies({ p, t, e, n }: Ctx) {
  const max = Math.min(80, n * 2);
  const shown = Math.floor((e / n) * max);
  return (
    <>
      <Sky a="#07120e" b={mix('#0c1a14', '#16302a', p)} />
      <Circle cx={270} cy={300} r={22} fill="#f2ecd0" opacity={0.85} />
      <Circle cx={270} cy={300} r={60} fill="#f2ecd0" opacity={0.06} />
      {/* far trees, paler with distance */}
      {Array.from({ length: 12 }, (_, k) => (
        <Path key={`ft${k}`} d={`M ${k * 32} 640 L ${k * 32 + 16} ${470 + rnd(k + 50) * 40} L ${k * 32 + 32} 640 Z`} fill="#10241c" />
      ))}
      {Array.from({ length: 9 }, (_, k) => (
        <G key={k}>
          <Rect x={10 + k * 40 + rnd(k) * 12} y={330 + rnd(k + 1) * 60} width={8 + rnd(k + 2) * 6} height={420} fill="#04090a" />
          <Circle cx={14 + k * 40 + rnd(k) * 12} cy={330 + rnd(k + 1) * 60} r={34 + rnd(k + 3) * 16} fill="#06100c" />
        </G>
      ))}
      <Rect x={0} y={640} width={W} height={80} fill="#040806" />
      <Path d="M -10 690 Q 90 670 180 690 Q 270 710 370 684 L 370 704 Q 270 728 180 708 Q 90 690 -10 708 Z" fill="#1a3a3a" opacity={0.8} />
      {Array.from({ length: Math.min(shown, 24) }, (_, k) => (
        <Ellipse key={`rf${k}`} cx={40 + rnd(k + 10) * 280} cy={696 + rnd(k + 12) * 8} rx={4} ry={1.4} fill="#d6ff7a" opacity={0.3 * (0.5 + 0.5 * Math.sin(t * 3 + k * 1.7))} />
      ))}
      {Array.from({ length: 30 }, (_, k) => (
        <Path key={`gr${k}`} d={`M ${k * 12} 720 q 2 -14 ${4 + rnd(k) * 4} -${18 + rnd(k + 1) * 14}`} stroke="#0a1a12" strokeWidth={2} fill="none" />
      ))}
      {Array.from({ length: shown }, (_, k) => {
        const x = 40 + rnd(k + 10) * 280 + Math.sin(t * 0.7 + k) * 14;
        const y = 380 + rnd(k + 11) * 260 + Math.cos(t * 0.9 + k * 2) * 10;
        const glow = 0.5 + 0.5 * Math.sin(t * 3 + k * 1.7);
        return (
          <G key={k}>
            <Circle cx={x} cy={y} r={16} fill="#d6ff7a" opacity={0.12 * glow} />
            <Circle cx={x} cy={y} r={7} fill="#e4ff8a" opacity={0.3 * glow} />
            <Circle cx={x} cy={y} r={3.2} fill="#f6ffc8" opacity={0.6 + 0.4 * glow} />
          </G>
        );
      })}
    </>
  );
}

function Wheat({ p, t }: Ctx) {
  const ripe = sm(0.5, 1, p);
  return (
    <>
      <Sky a={mix('#a8cce0', '#f6c890', ripe)} b={mix('#eef2e0', '#ffe8b8', ripe)} />
      <Sun x={260} y={360} r={26} color="#fff0b0" glow={0.5 + p * 0.5} />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.6} n={2} />
      <Hills y={520} color={mix('#9cc48a', '#d8b860', ripe)} amp={30} />
      <Ground y={540} color={mix('#7a5a3a', '#c89a48', ripe)} tufts={0} seed={5} />
      {Array.from({ length: 60 }, (_, k) => {
        const row = Math.floor(k / 12);
        const x = 30 + (k % 12) * 26 + (row % 2) * 13;
        const y = 560 + row * 36;
        const h = (20 + row * 8) * Math.pow(cl((p - rnd(k) * 0.05) / 0.6), 0.7);
        if (h < 1) return null;
        const sway = Math.sin(t * 1.4 + x * 0.05) * 4 * (h / 50);
        const c = mix('#6aa84a', '#e8c060', ripe);
        return (
          <G key={k}>
            <Path d={`M${x} ${y} q ${sway / 2} ${-h / 2} ${sway} ${-h}`} stroke={c} strokeWidth={2} fill="none" />
            {h > 18 && (
              <G transform={`rotate(${sway * 3} ${x + sway} ${y - h})`}>
                {[0, 1, 2, 3].map((j) => (
                  <G key={j}>
                    <Ellipse cx={x + sway - 1.8} cy={y - h - j * 3.4} rx={1.9} ry={2.8} fill={c} />
                    <Ellipse cx={x + sway + 1.8} cy={y - h - j * 3.4 - 1.6} rx={1.9} ry={2.8} fill={mix(c, '#000000', 0.12)} />
                  </G>
                ))}
                <Path d={`M${x + sway} ${y - h - 12} l -3 -8 M${x + sway} ${y - h - 12} l 0 -9 M${x + sway} ${y - h - 12} l 3 -8`} stroke={c} strokeWidth={0.8} opacity={0.8} />
              </G>
            )}
          </G>
        );
      })}
      <Birds t={t} show={sm(0.85, 1, p)} />
    </>
  );
}

function Butterflies({ p, t }: Ctx) {
  const N = 9;
  return (
    <>
      <Sky a={mix('#cfe0d0', '#a8dcf4', p)} b="#f6f4e0" />
      <Hills y={600} color="#8cc27a" amp={30} />
      <Ground y={630} color="#6fae5a" seed={6} />
      <Path d="M-6 720 C 0 600 10 520 0 400 L 36 400 C 44 520 40 600 48 720 Z" fill="#6b4a2e" />
      <Path d="M8 720 C 12 600 20 520 12 410" stroke="#8a6440" strokeWidth={4} fill="none" opacity={0.6} />
      <Path d="M24 448 C 120 418 220 420 330 446" stroke="#6b4a2e" strokeWidth={9} fill="none" strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, k) => (
        <Circle key={`c${k}`} cx={-10 + rnd(k + 5) * 120} cy={330 + rnd(k + 15) * 90} r={26 + rnd(k) * 16} fill={k % 2 ? '#5c9c3e' : '#4a8a34'} />
      ))}
      {Array.from({ length: 14 }, (_, k) => (
        <Ellipse key={`l${k}`} cx={60 + k * 20} cy={440 + Math.sin(k) * 6} rx={9} ry={4.5} fill="#5c9c3e" transform={`rotate(${k * 30} ${60 + k * 20} ${440 + Math.sin(k) * 6})`} />
      ))}
      {Array.from({ length: 40 }, (_, k) => (
        <Path
          key={`g${k}`}
          d={`M${k * 9} 720 q ${3 + rnd(k) * 4} -${14 + rnd(k + 2) * 18} ${rnd(k + 4) * 6 - 3} -${24 + rnd(k + 3) * 20}`}
          stroke={k % 2 ? '#4a8a34' : '#5ea044'}
          strokeWidth={2}
          fill="none"
        />
      ))}
      {Array.from({ length: N }, (_, k) => {
        const x0 = 70 + k * 28;
        const y0 = 450 + Math.abs(Math.sin(k)) * 4;
        const out = sm(k / N, (k + 0.8) / N, p);
        if (out < 0.05)
          return (
            <G key={k}>
              <Line x1={x0} y1={y0 - 6} x2={x0} y2={y0} stroke="#6b4a2e" strokeWidth={1} />
              <Ellipse cx={x0} cy={y0 + 12} rx={6} ry={13} fill="#a8b86a" />
            </G>
          );
        const fly = t * (0.5 + rnd(k) * 0.4) + k * 2;
        const x = x0 + (Math.sin(fly) * 70 + Math.cos(fly * 0.6) * 40) * out;
        const y = y0 + (20 + 120 * rnd(k + 1)) * out + Math.sin(fly * 1.7) * 20 * out;
        const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + k));
        const col = ['#ff9a5a', '#ffd34a', '#7ab0ff', '#ff7ab0', '#b08aff'][k % 5];
        return (
          <G key={k} transform={`translate(${x} ${y})`}>
            <Ellipse cx={-6 * flap} cy={-3} rx={7 * flap} ry={9} fill={col} />
            <Ellipse cx={6 * flap} cy={-3} rx={7 * flap} ry={9} fill={col} />
            <Ellipse cx={-4 * flap} cy={6} rx={4 * flap} ry={5} fill={col} opacity={0.85} />
            <Ellipse cx={4 * flap} cy={6} rx={4 * flap} ry={5} fill={col} opacity={0.85} />
            <Rect x={-1} y={-8} width={2} height={16} rx={1} fill="#2a1a10" />
          </G>
        );
      })}
      {Array.from({ length: 12 }, (_, k) => (
        <Flower key={`f${k}`} x={20 + k * 28} y={650 + rnd(k) * 50} s={pop((p - 0.3 - k * 0.05) / 0.1)} color={PETALS[k % 5]} />
      ))}
    </>
  );
}

function Waterfall({ p, t }: Ctx) {
  const flow = sm(0, 0.4, p);
  const bottom = 335 + (600 - 335) * flow;
  return (
    <>
      <Sky a={mix('#8aa8b8', '#8fd0f0', p)} b="#eef4ea" />
      <WaterDefs />
      <Defs>
        <LinearGradient id="rockL" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#3e4a46" />
          <Stop offset="1" stopColor="#6e7e76" />
        </LinearGradient>
        <LinearGradient id="rockR" x1="1" y1="0" x2="0" y2="0">
          <Stop offset="0" stopColor="#3a4642" />
          <Stop offset="1" stopColor="#647470" />
        </LinearGradient>
        <RadialGradient id="mist" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#ffffff" stopOpacity={0.7} />
          <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d="M0 360 L 120 330 L 140 600 L 0 620 Z" fill="url(#rockL)" />
      <Path d="M360 360 L 230 330 L 210 600 L 360 620 Z" fill="url(#rockR)" />
      {[400, 450, 500, 550].map((y, k) => (
        <G key={k}>
          <Path d={`M0 ${y + 10} L ${124 + (y - 330) * 0.06} ${y - 4 + k * 2}`} stroke="#2e3a36" strokeWidth={1.2} opacity={0.5} />
          <Path d={`M360 ${y + 12} L ${228 - (y - 330) * 0.07} ${y - 2}`} stroke="#2e3a36" strokeWidth={1.2} opacity={0.5} />
        </G>
      ))}
      <Path d="M0 360 L 120 330 L 125 345 L 0 375 Z" fill="#6fae5a" />
      <Path d="M360 360 L 230 330 L 226 345 L 360 375 Z" fill="#6fae5a" />
      <Ellipse cx={175} cy={612} rx={40 + 120 * sm(0.3, 1, p)} ry={10 + 20 * sm(0.3, 1, p)} fill="url(#water)" opacity={sm(0.2, 0.35, p)} />
      <Ripples x={175} y={614} w={(40 + 120 * sm(0.3, 1, p)) * 0.8} t={t * 1.5} />
      {flow > 0 && (
        <G>
          <Path d={`M128 335 L 222 335 L ${224 + flow * 6} ${bottom} L ${126 - flow * 6} ${bottom} Z`} fill="url(#fall)" opacity={0.95} />
          {Array.from({ length: 9 }, (_, k) => {
            const x = 134 + k * 10 + rnd(k) * 4;
            return (
              <Line
                key={k}
                x1={x}
                y1={337}
                x2={x + (k - 4) * 0.8}
                y2={bottom}
                stroke={k % 2 ? '#ffffff' : '#bfe8f6'}
                strokeWidth={1.4 + rnd(k + 2) * 1.6}
                strokeDasharray={`${16 + rnd(k + 4) * 20} ${18 + rnd(k + 5) * 16}`}
                strokeDashoffset={-t * (150 + rnd(k + 6) * 60)}
                opacity={0.75}
              />
            );
          })}
          <Ellipse cx={175} cy={336} rx={48} ry={4} fill="#e8fbff" opacity={0.8} />
          {Array.from({ length: 7 }, (_, k) => {
            const u = (t * 0.45 + k / 7) % 1;
            return (
              <Circle key={`m${k}`} cx={175 + (rnd(k + 30) - 0.5) * 120 * (0.4 + u)} cy={bottom - 6 - u * 46} r={(18 + 26 * u) * flow} fill="url(#mist)" opacity={(1 - u) * 0.9} />
            );
          })}
        </G>
      )}
      <Ground y={630} color={mix('#6a7a64', '#6fae5a', p)} seed={7} />
      <G opacity={sm(0.75, 1, p) * 0.5}>
        {['#ff6a6a', '#ffb04a', '#ffe66a', '#6ad06a', '#6ab0ff', '#9a7aff'].map((c, k) => (
          <Path key={k} d={`M${60 + k * 5} 620 A ${115 - k * 5} ${115 - k * 5} 0 0 1 ${290 - k * 5} 620`} stroke={c} strokeWidth={4} fill="none" />
        ))}
      </G>
      {Array.from({ length: 8 }, (_, k) => (
        <Tree key={k} x={20 + k * 46} y={660 + rnd(k) * 40} s={pop((p - 0.4 - k * 0.06) / 0.1) * 0.7} c1="#3f8f45" c2="#5fb35a" sway={Math.sin(t + k) * 2} />
      ))}
      <Birds t={t} show={sm(0.85, 1, p)} />
    </>
  );
}

// ───────────── going somewhere: the story's trips, as a walk that ends at the door ─────────────
export type Dest = 'work' | 'school' | 'masjid' | 'market' | 'home' | 'hospital' | 'relatives' | 'park' | 'stop' | 'trip';
type Tod = 'morning' | 'day' | 'sunset' | 'night';

const SKY: Record<Tod, [string, string, string]> = {
  morning: ['#9fd0ec', '#f4ecd6', '#8cc27a'],
  day: ['#7ec4ec', '#eaf4ea', '#7db66c'],
  sunset: ['#3a2a52', '#f4a066', '#5a8a5a'],
  night: ['#060a1e', '#1e2a52', '#2a3a3a'],
};

function Building({ dest, x, y, lit, t }: { dest: Dest; x: number; y: number; lit: number; t: number }) {
  const win = mix('#3a4a5a', '#ffd77a', lit);
  switch (dest) {
    case 'work':
      return (
        <G>
          <Rect x={x - 40} y={y - 190} width={80} height={190} fill="#5a6a80" />
          <Rect x={x - 40} y={y - 190} width={80} height={8} fill="#46546a" />
          {Array.from({ length: 18 }, (_, k) => (
            <Rect key={k} x={x - 32 + (k % 3) * 24} y={y - 176 + Math.floor(k / 3) * 26} width={16} height={16} fill={win} />
          ))}
          <Rect x={x - 12} y={y - 30} width={24} height={30} fill="#2a3240" />
        </G>
      );
    case 'school':
      return (
        <G>
          <Rect x={x - 60} y={y - 90} width={120} height={90} fill="#c8805a" />
          <Polygon points={`${x - 70},${y - 90} ${x},${y - 130} ${x + 70},${y - 90}`} fill="#8a4a32" />
          <Circle cx={x} cy={y - 104} r={10} fill="#fff6e0" />
          <Line x1={x} y1={y - 104} x2={x} y2={y - 111} stroke="#333" strokeWidth={1.5} />
          <Line x1={x} y1={y - 104} x2={x + 5} y2={y - 104} stroke="#333" strokeWidth={1.5} />
          <Line x1={x + 50} y1={y - 90} x2={x + 50} y2={y - 150} stroke="#555" strokeWidth={2} />
          <Path d={`M${x + 50} ${y - 150} l 22 6 l -22 6 Z`} fill="#4a9a5a" transform={`skewY(${Math.sin(t * 3) * 3})`} />
          {[0, 1, 2, 3].map((k) => (
            <Rect key={k} x={x - 50 + k * 28} y={y - 70} width={16} height={18} fill={win} />
          ))}
          <Rect x={x - 12} y={y - 36} width={24} height={36} fill="#5a3424" />
        </G>
      );
    case 'masjid':
      return (
        <G>
          <Rect x={x - 55} y={y - 70} width={110} height={70} fill="#efe6d2" />
          <Path d={`M${x - 34} ${y - 70} Q ${x} ${y - 140} ${x + 34} ${y - 70} Z`} fill="#5aa08a" />
          <Line x1={x} y1={y - 128} x2={x} y2={y - 140} stroke="#d8b860" strokeWidth={2} />
          <Rect x={x + 60} y={y - 150} width={14} height={150} fill="#efe6d2" />
          <Path d={`M${x + 58} ${y - 150} L ${x + 67} ${y - 172} L ${x + 76} ${y - 150} Z`} fill="#5aa08a" />
          <Path d={`M${x - 10} 0 v -24 q 10 -14 20 0 v 24 Z`} transform={`translate(0 ${y})`} fill="#4a3a2a" />
          {[-1, 1].map((k) => (
            <Path key={k} d={`M${x + k * 32 - 6} ${y - 30} v -14 q 6 -8 12 0 v 14 Z`} fill={win} />
          ))}
        </G>
      );
    case 'market':
      return (
        <G>
          {[0, 1, 2].map((k) => (
            <G key={k}>
              <Rect x={x - 75 + k * 52} y={y - 50} width={46} height={50} fill="#d8c8a8" />
              {Array.from({ length: 4 }, (_, j) => (
                <Rect key={j} x={x - 75 + k * 52 + j * 11.5} y={y - 66} width={11.5} height={16} fill={j % 2 ? '#fff6e0' : ['#e06a4a', '#4a9ad8', '#5aa05a'][k]} />
              ))}
              <Circle cx={x - 60 + k * 52} cy={y - 34} r={5} fill="#f0a030" />
              <Circle cx={x - 48 + k * 52} cy={y - 34} r={5} fill="#7ab04a" />
            </G>
          ))}
        </G>
      );
    case 'hospital':
      return (
        <G>
          <Rect x={x - 55} y={y - 130} width={110} height={130} fill="#f2f4f2" />
          <Rect x={x - 12} y={y - 122} width={24} height={8} fill="#4aa07a" />
          <Rect x={x - 4} y={y - 130} width={8} height={24} fill="#4aa07a" />
          {Array.from({ length: 8 }, (_, k) => (
            <Rect key={k} x={x - 45 + (k % 4) * 24} y={y - 96 + Math.floor(k / 4) * 30} width={14} height={16} fill={win} />
          ))}
          <Rect x={x - 16} y={y - 34} width={32} height={34} fill="#8ab8c8" />
        </G>
      );
    case 'park':
      return (
        <G>
          <Tree x={x - 40} y={y} s={1.4} c1="#3f8f45" c2="#5fb35a" sway={Math.sin(t) * 2} />
          <Tree x={x + 40} y={y} s={1.2} c1="#3f8f45" c2="#5fb35a" sway={Math.sin(t + 1) * 2} />
          <Rect x={x - 22} y={y - 16} width={44} height={5} fill="#8a6440" />
          <Rect x={x - 18} y={y - 11} width={3} height={11} fill="#5a4030" />
          <Rect x={x + 15} y={y - 11} width={3} height={11} fill="#5a4030" />
        </G>
      );
    case 'stop':
      return (
        <G>
          <Rect x={x - 3} y={y - 80} width={6} height={80} fill="#5a6070" />
          <Rect x={x - 40} y={y - 80} width={70} height={8} fill="#4a7ab0" />
          <Circle cx={x} cy={y - 94} r={12} fill="#4a7ab0" />
          <Rect x={x - 6} y={y - 98} width={12} height={8} rx={2} fill="#fff" />
        </G>
      );
    case 'trip':
      return (
        <G>
          <Path d={`M${x - 90} ${y} L ${x - 30} ${y - 110} L ${x + 20} ${y - 40} L ${x + 50} ${y - 80} L ${x + 110} ${y} Z`} fill="#7a8aa0" />
          <Path d={`M${x - 42} ${y - 88} L ${x - 30} ${y - 110} L ${x - 18} ${y - 88} Z`} fill="#fff" />
        </G>
      );
    default: {
      // home, relatives
      const wall = dest === 'relatives' ? '#d8a878' : '#e8d8b8';
      return (
        <G>
          <Rect x={x - 50} y={y - 70} width={100} height={70} fill={wall} />
          <Polygon points={`${x - 60},${y - 70} ${x},${y - 115} ${x + 60},${y - 70}`} fill={dest === 'relatives' ? '#7a4a3a' : '#a0503a'} />
          <Rect x={x - 12} y={y - 38} width={24} height={38} fill="#6a4028" />
          <Rect x={x - 40} y={y - 56} width={18} height={16} fill={win} />
          <Rect x={x + 22} y={y - 56} width={18} height={16} fill={win} />
          {dest === 'relatives' && <Path d={`M${x + 30} ${y - 100} v -20 h 10 v 26`} fill="#7a4a3a" />}
        </G>
      );
    }
  }
}

function Bus({ x, y, t }: { x: number; y: number; t: number }) {
  const b = Math.sin(t * 12) * 0.8;
  return (
    <G transform={`translate(${x} ${y + b})`}>
      <Rect x={-46} y={-44} width={92} height={38} rx={8} fill="#e8a030" />
      {[0, 1, 2, 3].map((k) => (
        <Rect key={k} x={-38 + k * 20} y={-38} width={14} height={13} rx={2} fill="#bfe6f4" />
      ))}
      <Circle cx={-26} cy={-5} r={8} fill="#2a2a2a" />
      <Circle cx={26} cy={-5} r={8} fill="#2a2a2a" />
      <Circle cx={-26} cy={-5} r={3} fill="#888" />
      <Circle cx={26} cy={-5} r={3} fill="#888" />
    </G>
  );
}

function road(dest: Dest, tod: Tod) {
  return function Road({ p, t, frac }: Ctx) {
    const [a, b, g] = SKY[tod];
    const ground = 620;
    const scroll = p * 260; // the world slides past as you go
    const arrived = sm(0.97, 1, p);
    const night = tod === 'night' || tod === 'sunset';
    const walkerX = 70 + 150 * sm(0, 1, p);
    const doorX = 268;
    return (
      <>
        <Sky a={a} b={b} />
        {tod === 'night' ? (
          <>
            {Array.from({ length: 30 }, (_, k) => (
              <Circle key={k} cx={rnd(k) * W} cy={200 + rnd(k + 1) * 260} r={1 + rnd(k + 2)} fill="#fff" opacity={0.5 + 0.4 * Math.sin(t * 2 + k)} />
            ))}
            <Circle cx={90} cy={330} r={18} fill="#fff6dc" />
            <Circle cx={98} cy={325} r={16} fill={a} />
          </>
        ) : (
          <Sun x={tod === 'sunset' ? 90 : 80} y={tod === 'sunset' ? 470 : 330} r={22} color={tod === 'sunset' ? '#ffb06a' : '#fff3c8'} glow={0.8} />
        )}
        {!night && <Clouds t={t} y={300} color="#ffffff" opacity={0.7} n={3} />}
        {/* far hills and houses drift by */}
        <G transform={`translate(${-scroll * 0.3} 0)`}>
          <Hills y={540} color={mix(g, '#ffffff', 0.25)} amp={30} />
        </G>
        <G transform={`translate(${-scroll} 0)`}>
          {Array.from({ length: 9 }, (_, k) => (
            <G key={k}>
              {k % 3 === 0 ? (
                <Tree
                  x={k * 70 + 20}
                  y={ground - 8}
                  s={0.9}
                  c1={mix('#3f8f45', '#1a2a20', night ? 0.6 : 0)}
                  c2={mix('#5fb35a', '#2a3a2a', night ? 0.6 : 0)}
                  sway={Math.sin(t + k) * 2}
                />
              ) : (
                <G>
                  <Rect x={k * 70} y={ground - 50 - (k % 2) * 16} width={44} height={50 + (k % 2) * 16} fill={mix('#c8b8a0', '#2a2a3a', night ? 0.6 : 0)} />
                  <Rect x={k * 70 + 8} y={ground - 40 - (k % 2) * 16} width={10} height={10} fill={night ? '#ffd77a' : '#8aa0b0'} />
                  <Rect x={k * 70 + 26} y={ground - 40 - (k % 2) * 16} width={10} height={10} fill={night ? '#ffd77a' : '#8aa0b0'} />
                </G>
              )}
            </G>
          ))}
          {/* the house you set out from */}
          <Building dest="home" x={30} y={ground - 6} lit={night ? 1 : 0} t={t} />
        </G>
        {/* the destination slides in from the right */}
        <G transform={`translate(${(1 - sm(0, 1, p)) * 200} 0)`}>
          <Building dest={dest} x={doorX + 20} y={ground - 6} lit={night ? 1 : arrived} t={t} />
        </G>
        <Rect x={0} y={ground - 6} width={W} height={H - ground + 6} fill={mix(g, '#000000', night ? 0.35 : 0)} />
        <Rect x={0} y={ground + 6} width={W} height={26} fill={mix('#8a8a90', '#2a2a30', night ? 0.5 : 0)} />
        {Array.from({ length: 8 }, (_, k) => (
          <Rect key={k} x={((k * 60 - scroll * 1.2) % 480) + (k * 60 - scroll * 1.2 < 0 ? 480 : 0) - 40} y={ground + 17} width={26} height={4} fill="#f0f0e0" opacity={0.8} />
        ))}
        {dest === 'trip' || dest === 'stop' ? (
          dest === 'trip' ? (
            <Bus x={walkerX} y={ground + 6} t={t} />
          ) : (
            <Walker x={walkerX} y={ground} s={0.9} swing={Math.sin(t * 8) * (p < 1 && frac > 0 ? 1 : 0.15)} />
          )
        ) : (
          <Walker x={walkerX} y={ground} s={0.9} swing={Math.sin(t * 8) * (p < 1 && frac > 0 ? 1 : 0.15)} />
        )}
        {arrived > 0 &&
          Array.from({ length: 10 }, (_, k) => {
            const a2 = (k / 10) * Math.PI * 2 + t;
            return (
              <Circle
                key={k}
                cx={walkerX + Math.cos(a2) * 34 * arrived}
                cy={ground - 60 + Math.sin(a2) * 34 * arrived}
                r={2.5}
                fill="#ffe9a8"
                opacity={arrived * (0.6 + 0.4 * Math.sin(t * 5 + k))}
              />
            );
          })}
      </>
    );
  };
}

// ───────────── the list ─────────────
type Audio = {
  surface: 'lava' | 'sea' | 'abyss' | 'dusk' | 'night' | 'desert' | 'river' | 'ice';
  weather?: 'none' | 'rain' | 'snow' | 'sand';
  particles: 'embers' | 'fireflies' | 'none';
};

export type Scene2D = { id: string; name: { en: string; bn: string; ar: string }; draw: (c: Ctx) => React.ReactNode; audio: Audio };

const S = (id: string, en: string, bn: string, ar: string, draw: (c: Ctx) => React.ReactNode, audio: Audio): Scene2D => ({ id, name: { en, bn, ar }, draw, audio });

/** the walk to a place, used by the story's scenes (not in the daily rotation) */
export const ROADS: Scene2D[] = (
  [
    ['work', 'morning', 'On the Way to Work', 'কাজে যাওয়ার পথে', 'في الطريق إلى العمل'],
    ['school', 'morning', 'On the Way to School', 'স্কুলে যাওয়ার পথে', 'في الطريق إلى المدرسة'],
    ['masjid', 'day', 'Walking to the Masjid', 'মসজিদের পথে', 'إلى المسجد'],
    ['market', 'day', 'Into the Market', 'বাজারের পথে', 'إلى السوق'],
    ['home', 'sunset', 'Coming Home', 'ঘরে ফেরা', 'العودة إلى البيت'],
    ['hospital', 'day', 'To Visit the Sick', 'অসুস্থকে দেখতে', 'لعيادة المريض'],
    ['relatives', 'night', 'To the Relatives', 'আত্মীয়ের বাড়ি', 'إلى الأقارب'],
    ['park', 'day', 'To the Park', 'পার্কের পথে', 'إلى الحديقة'],
    ['stop', 'morning', 'Out the Door', 'ঘর থেকে বের হওয়া', 'الخروج من البيت'],
    ['trip', 'morning', 'On the Road', 'পথে', 'على الطريق'],
  ] as [Dest, Tod, string, string, string][]
).map(([d, tod, en, bn, ar]) => S(`go_${d}`, en, bn, ar, road(d, tod), { surface: tod === 'night' ? 'night' : 'dusk', particles: 'none' }));

/** a still pond at dawn: pads float in, then lotus flowers open one by one */
function Lotus({ p, t }: Ctx) {
  const pads = [
    [110, 600, 1],
    [230, 585, 0.9],
    [170, 640, 1.2],
    [80, 660, 1.1],
    [280, 640, 1.05],
    [140, 560, 0.75],
    [250, 680, 1.25],
    [60, 590, 0.8],
    [300, 590, 0.85],
    [200, 700, 1.3],
  ] as const;
  return (
    <>
      <Sky a={mix('#3a3a5a', '#f2c6a8', p)} b={mix('#6a6080', '#fff0d8', p)} />
      <Sun x={250} y={480} r={22} color="#fff0d0" glow={0.3 + p * 0.7} />
      <Hills y={500} color={mix('#3a4a4a', '#7aa088', p)} amp={26} />
      <Sea y={520} color={mix('#2a3a52', '#7ab8c8', p)} t={t} sky={mix('#5a5a7a', '#ffe0c0', p)} />
      {pads.map(([x, y, s], k) => {
        const g = pop((p * 1.4 - k * 0.07) / 0.12);
        if (g <= 0.01) return null;
        const bob = Math.sin(t * 1.2 + k) * 1.5;
        const open = sm(0.35 + k * 0.06, 0.5 + k * 0.06, p);
        const r = 22 * s * g;
        return (
          <G key={k} transform={`translate(${x} ${y + bob})`}>
            <Ellipse cx={2} cy={3} rx={r * 1.05} ry={r * 0.36} fill="#000000" opacity={0.12} />
            <Path d={`M0 0 L ${r * 0.97} ${-r * 0.083} A ${r} ${r * 0.34} 0 1 0 ${r * 0.97} ${r * 0.083} Z`} fill="#4f9a4a" />
            <Path d={`M0 0 L ${-r * 0.8} ${-r * 0.2} M0 0 L ${-r * 0.6} ${r * 0.22} M0 0 L ${r * 0.1} ${-r * 0.32}`} stroke="#3c7a3a" strokeWidth={1} opacity={0.6} />
            {open > 0.01 && (
              <G transform={`translate(${-r * 0.1} ${-4 * s}) scale(${s})`}>
                {[-2, -1, 0, 1, 2].map((i) => (
                  <Path
                    key={i}
                    d="M0 0 C -6 -6 -5 -16 0 -22 C 5 -16 6 -6 0 0 Z"
                    fill={i === 0 ? '#ffd0e0' : '#f3a6c4'}
                    stroke="#e07ca2"
                    strokeWidth={0.6}
                    transform={`rotate(${i * 26 * open}) scale(${0.6 + 0.4 * open})`}
                  />
                ))}
                <Circle cx={0} cy={-6} r={3.2 * open} fill="#ffd34a" />
              </G>
            )}
          </G>
        );
      })}
      <Ripples x={170} y={620} w={70} t={t} />
      <Birds t={t} show={sm(0.85, 1, p)} y={360} />
    </>
  );
}

/** a kite climbs higher with every count, its tail streaming in the wind */
function Kite({ p, t }: Ctx) {
  const h = sm(0, 1, p);
  const kx = 150 + 60 * h + Math.sin(t * 1.3) * 10 * (0.4 + h);
  const ky = 600 - 330 * h + Math.cos(t * 1.7) * 6;
  const tilt = Math.sin(t * 1.3) * 10;
  const hand = { x: 92, y: 640 };
  const sag = 40 * (1 - h) + 18;
  return (
    <>
      <Sky a={mix('#8ec6e8', '#5aa8e0', p)} b="#eaf6ff" />
      <Sun x={290} y={250} r={20} color="#fff6d0" glow={0.6} />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.85} n={3} speed={9} />
      <Hills y={600} color="#8cc070" amp={36} />
      <Ground y={650} color="#76b25e" seed={7} />
      <Path d={`M${hand.x} ${hand.y} Q ${(hand.x + kx) / 2 - 10} ${(hand.y + ky) / 2 + sag} ${kx} ${ky + 26}`} stroke="#ffffff" strokeWidth={1.1} fill="none" opacity={0.85} />
      {/* tail: a row of bows swinging behind */}
      {Array.from({ length: 6 }, (_, k) => {
        const tx = kx - 6 - k * 9 + Math.sin(t * 3 + k * 0.9) * (4 + k);
        const ty = ky + 40 + k * 12;
        return (
          <Path
            key={k}
            d={`M${tx - 5} ${ty - 3} L ${tx} ${ty} L ${tx - 5} ${ty + 3} Z M${tx + 5} ${ty - 3} L ${tx} ${ty} L ${tx + 5} ${ty + 3} Z`}
            fill={k % 2 ? '#ffd34a' : '#ff6a5a'}
          />
        );
      })}
      <G transform={`translate(${kx} ${ky}) rotate(${tilt})`}>
        <Path d="M0 -26 L 20 0 L 0 26 L -20 0 Z" fill="#2fb3b0" />
        <Path d="M0 -26 L 20 0 L 0 0 Z" fill="#7fd8d0" />
        <Path d="M0 0 L -20 0 L 0 26 Z" fill="#1f8a88" />
        <Path d="M0 -26 L 0 26 M-20 0 L 20 0" stroke="#0f5a58" strokeWidth={1.2} />
      </G>
      {/* the one flying it, seen from behind on the hill */}
      <G transform={`translate(${hand.x - 10} 652)`}>
        <Ellipse cx={4} cy={2} rx={16} ry={4} fill="#000000" opacity={0.15} />
        <Path d="M-9 0 L -7 -30 L 7 -30 L 9 0 Z" fill="#e8e0cc" />
        <Circle cx={0} cy={-38} r={8} fill="#3a2a20" />
        <Path d="M6 -26 L 12 -14" stroke="#e8e0cc" strokeWidth={4} strokeLinecap="round" />
      </G>
      <Birds t={t} show={sm(0.6, 1, p)} y={330} />
    </>
  );
}

/** a nest on a branch: the eggs crack one by one, and at the end the mother comes home */
function Nest({ p, t, n }: Ctx) {
  const eggs = [
    [158, 0],
    [180, 1],
    [202, 2],
  ] as const;
  const back = sm(0.9, 1, p);
  return (
    <>
      <Sky a={mix('#c8d8e0', '#a8d8f2', p)} b="#f4f0e2" />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.6} n={2} />
      <Hills y={640} color="#a8c898" amp={24} />
      {/* the tree the nest sits in */}
      <Path d="M300 720 C 296 600 304 470 286 330 L 322 330 C 336 470 334 600 344 720 Z" fill="#5e4024" />
      <Path d="M306 720 C 304 600 310 470 296 340" stroke="#7a5634" strokeWidth={5} fill="none" opacity={0.6} />
      <Path d="M300 470 C 250 440 220 420 170 400" stroke="#5e4024" strokeWidth={9} fill="none" strokeLinecap="round" />
      <Path d="M296 400 C 330 370 350 350 372 330" stroke="#5e4024" strokeWidth={8} fill="none" strokeLinecap="round" />
      {Array.from({ length: 16 }, (_, k) => {
        const cx = 150 + rnd(k + 3) * 240;
        const cy = 300 + rnd(k + 13) * 150;
        return <Circle key={k} cx={cx} cy={cy} r={26 + rnd(k + 23) * 20} fill={k % 3 ? '#5e9c48' : '#4c8a3c'} opacity={0.95} />;
      })}
      {Array.from({ length: 10 }, (_, k) => (
        <Circle key={`h${k}`} cx={160 + rnd(k + 40) * 220} cy={290 + rnd(k + 50) * 120} r={12 + rnd(k) * 8} fill="#7ab85a" opacity={0.8} />
      ))}
      <Path d="M-10 640 C 60 620 120 615 180 612" stroke="#5e4024" strokeWidth={10} fill="none" />
      {/* nest */}
      <Ellipse cx={180} cy={600} rx={62} ry={22} fill="#7a5a36" />
      {Array.from({ length: 22 }, (_, k) => {
        const a = (k / 22) * Math.PI;
        return (
          <Path
            key={k}
            d={`M${180 - 62 + k * 5.8} ${598 + Math.sin(a * 3) * 3} q 14 ${8 - (k % 3) * 4} 26 ${-2 + (k % 2) * 4}`}
            stroke={k % 2 ? '#a07a48' : '#5e4226'}
            strokeWidth={2}
            fill="none"
          />
        );
      })}
      <Ellipse cx={180} cy={588} rx={48} ry={12} fill="#4a3420" />
      {eggs.map(([x, i]) => {
        const g = cl(p * 3 - i);
        const crack = sm(0, 0.7, g);
        const out = sm(0.75, 1, g);
        const hop = out > 0 ? Math.abs(Math.sin(t * 6 + i)) * 3 * out : 0;
        const wob = g > 0 && g < 0.75 ? Math.sin(t * 10 + i * 2 + n) * (2 + 6 * crack) : 0;
        return (
          <G key={i}>
            {out < 1 && (
              <G transform={`rotate(${wob} ${x} 590)`} opacity={1 - out}>
                <Ellipse cx={x} cy={578} rx={11} ry={14} fill="#dfe9ef" />
                <Ellipse cx={x - 3} cy={572} rx={3.5} ry={5} fill="#ffffff" opacity={0.7} />
                {crack > 0.05 && <Path d={`M${x - 10} 578 l 5 -4 l 4 5 l 5 -6 l 5 5`} stroke="#6a7a84" strokeWidth={1.2} fill="none" opacity={crack} />}
              </G>
            )}
            {out > 0 && (
              <G transform={`translate(${x} ${584 - hop}) scale(${0.6 + 0.4 * out})`}>
                <Ellipse cx={0} cy={0} rx={11} ry={10} fill="#f6d36a" />
                <Circle cx={0} cy={-12} r={7.5} fill="#f8dc7a" />
                <Circle cx={-2.5} cy={-13} r={1.4} fill="#2a2018" />
                <Circle cx={2.5} cy={-13} r={1.4} fill="#2a2018" />
                <Path d={`M-3 -9 L 0 ${-4 - Math.abs(Math.sin(t * 8 + i)) * 3} L 3 -9 Z`} fill="#ff8a3a" />
                <Path d="M-6 -4 L -12 -2 M6 -4 L 12 -2" stroke="#e8c050" strokeWidth={3} strokeLinecap="round" />
              </G>
            )}
          </G>
        );
      })}
      {/* the mother flies in with food */}
      {back > 0.01 && (
        <G transform={`translate(${380 - 150 * back} ${420 + 130 * back})`}>
          <Ellipse cx={0} cy={0} rx={18} ry={11} fill="#8a5a3a" />
          <Circle cx={14} cy={-8} r={8} fill="#8a5a3a" />
          <Ellipse cx={14} cy={-5} rx={5} ry={4} fill="#e8a070" />
          <Circle cx={16} cy={-10} r={1.6} fill="#1a1410" />
          <Path d="M21 -8 L 28 -6 L 21 -4 Z" fill="#e8a020" />
          <Path d={`M-4 -4 Q -18 ${-24 - Math.sin(t * 14) * 10} -32 -10`} stroke="#6a4028" strokeWidth={6} fill="none" strokeLinecap="round" />
        </G>
      )}
    </>
  );
}

/** an orchard tree: blossoms, green fruit, then ripe fruit gathered into a basket */
function Orchard({ p, t }: Ctx) {
  const fruits = Array.from({ length: 22 }, (_, k) => {
    const a = rnd(k + 40) * Math.PI * 2;
    const r = Math.sqrt(rnd(k + 41)) * 78;
    return { k, x: 180 + Math.cos(a) * r, y: 470 + Math.sin(a) * r * 0.75 };
  });
  const picked = Math.floor(sm(0.75, 1, p) * 10);
  return (
    <>
      <Sky a={mix('#b8d8ea', '#8fcbee', p)} b="#f6f4e4" />
      <Sun x={70} y={320} r={20} color="#fff3c8" glow={0.4 + p * 0.6} />
      <Clouds t={t} y={290} color="#ffffff" opacity={0.7} n={2} />
      <Hills y={590} color="#a6c890" amp={34} />
      <Ground y={630} color="#7db466" seed={9} />
      <Tree x={58} y={630} s={1} c1="#5e9c48" c2="#78b45a" sway={Math.sin(t) * 1.5} />
      <Tree x={312} y={636} s={1.1} c1="#5e9c48" c2="#78b45a" sway={Math.sin(t + 1) * 1.5} />
      {/* the big tree */}
      <Ellipse cx={186} cy={634} rx={70} ry={10} fill="#000000" opacity={0.15} />
      <Path d="M170 634 C 172 590 168 560 160 530 L 176 528 C 182 560 188 590 192 634 Z" fill="#6b4a2e" />
      <Path d="M176 560 C 196 540 214 530 236 520" stroke="#6b4a2e" strokeWidth={8} fill="none" strokeLinecap="round" />
      <Ellipse cx={184} cy={474} rx={98} ry={80} fill="#4e8a3e" />
      <Circle cx={146} cy={462} r={52} fill="#5e9c48" />
      <Circle cx={222} cy={466} r={54} fill="#5a9644" />
      <Circle cx={182} cy={430} r={46} fill="#6aaa52" />
      <Circle cx={162} cy={418} r={20} fill="#8cc472" opacity={0.6} />
      {fruits.map(({ k, x, y }) => {
        if (k < picked) return null;
        const bloom = Math.pow(cl((p - k * 0.006) / 0.08), 0.6);
        const grow = sm(0.2 + k * 0.01, 0.5 + k * 0.01, p);
        const ripe = sm(0.45 + k * 0.008, 0.72 + k * 0.008, p);
        if (bloom <= 0.01) return null;
        return grow < 0.05 ? (
          <G key={k}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Circle key={i} cx={x + Math.cos(i * 1.26) * 5 * bloom} cy={y + Math.sin(i * 1.26) * 5 * bloom} r={4.2 * bloom} fill="#ffe4ee" />
            ))}
            <Circle cx={x} cy={y} r={2.4 * bloom} fill="#f0b040" />
          </G>
        ) : (
          <G key={k}>
            <Circle cx={x} cy={y} r={3 + 5 * grow} fill={mix('#9acb50', '#e8402e', ripe)} />
            <Circle cx={x - 2 * grow} cy={y - 2 * grow} r={1.6 * grow} fill="#ffffff" opacity={0.5} />
            <Path d={`M${x} ${y - 3 - 5 * grow} l 2 -4`} stroke="#5a3a22" strokeWidth={1.2} />
          </G>
        );
      })}
      {/* basket fills as fruit is picked */}
      <G transform="translate(250 650)">
        <Ellipse cx={0} cy={14} rx={34} ry={6} fill="#000000" opacity={0.16} />
        {Array.from({ length: picked }, (_, i) => (
          <Circle key={i} cx={-20 + (i % 5) * 10} cy={-4 - Math.floor(i / 5) * 8} r={6} fill="#e0402e" />
        ))}
        <Path d="M-30 -4 L 30 -4 L 24 14 L -24 14 Z" fill="#b8864a" />
        <Path d="M-27 2 L 27 2 M-25 8 L 25 8" stroke="#8a6034" strokeWidth={1.5} />
        <Path d="M-26 -4 Q 0 -36 26 -4" stroke="#8a6034" strokeWidth={3} fill="none" />
      </G>
      <Birds t={t} show={sm(0.9, 1, p)} />
    </>
  );
}

/** a masjid rises brick by brick: walls, arches, the dome, the minaret, then its lamps */
function Masjid({ p, t }: Ctx) {
  const walls = sm(0, 0.5, p);
  const dome = sm(0.5, 0.72, p);
  const minaret = sm(0.62, 0.85, p);
  const lit = sm(0.88, 1, p);
  const rows = 12;
  const shown = walls * rows;
  const brick = 14;
  return (
    <>
      <Sky a={mix('#e8b890', '#24305a', lit)} b={mix('#fff0d8', '#f0a070', lit)} />
      <Sun x={70} y={360 + lit * 330} r={22} color="#ffe0a0" glow={0.6 - lit * 0.4} />
      {lit > 0.2 &&
        Array.from({ length: 14 }, (_, k) => (
          <Circle key={k} cx={rnd(k + 60) * W} cy={190 + rnd(k + 61) * 160} r={1 + rnd(k) * 1.2} fill="#ffffff" opacity={lit * (0.5 + 0.5 * Math.sin(t * 2 + k))} />
        ))}
      <Hills y={600} color={mix('#c8a878', '#3a3a50', lit)} amp={20} />
      <Ground y={640} color={mix('#d8c090', '#5a5060', lit)} tufts={6} seed={11} />
      {/* scaffold while it is being built */}
      {walls < 1 && <Path d="M88 640 L 88 470 M272 640 L 272 470 M84 560 L 276 560 M84 500 L 276 500" stroke="#8a6a44" strokeWidth={3} opacity={0.7 * (1 - dome)} />}
      {/* walls, row by row from the ground up */}
      {Array.from({ length: rows }, (_, r) => {
        const f = cl(shown - r);
        if (f <= 0) return null;
        const y = 640 - (r + 1) * brick;
        const n = 8;
        return (
          <G key={r}>
            {Array.from({ length: n }, (_, c) => {
              const bf = cl(f * n - c);
              if (bf <= 0) return null;
              const x = 100 + c * 20 - (r % 2) * 10;
              const x0 = Math.max(100, x);
              const x1 = Math.min(260, x + 20);
              if (x1 <= x0) return null;
              return <Rect key={c} x={x0} y={y + (1 - bf) * -8} width={x1 - x0 - 1.2} height={brick - 1.2} fill={(r + c) % 3 ? '#efe2c8' : '#e2d2b2'} opacity={bf} />;
            })}
          </G>
        );
      })}
      {/* door and windows show once the walls are up */}
      {walls > 0.55 && (
        <G opacity={sm(0.55, 0.8, walls)}>
          <Path d="M164 640 L 164 586 Q 180 562 196 586 L 196 640 Z" fill={mix('#6a4a30', '#ffcf6a', lit)} />
          {[124, 236].map((x) => (
            <Path key={x} d={`M${x - 10} 600 L ${x - 10} 574 Q ${x} 560 ${x + 10} 574 L ${x + 10} 600 Z`} fill={mix('#6a5a48', '#ffd27a', lit)} />
          ))}
        </G>
      )}
      {/* dome grows up from the roof */}
      {dome > 0.01 && (
        <G>
          <Rect x={96} y={466} width={168} height={8} fill="#d8c8a8" opacity={dome} />
          <Path d={`M120 466 C 120 ${466 - 80 * dome} 240 ${466 - 80 * dome} 240 466 Z`} fill="#e8eef0" />
          <Path d={`M180 ${466 - 60 * dome} C 210 ${466 - 58 * dome} 236 ${466 - 30 * dome} 240 466 L 210 466 Z`} fill="#c8d4da" opacity={0.6} />
          {dome > 0.9 && <Path d="M180 406 L 180 390" stroke="#d8b040" strokeWidth={2} />}
          {dome > 0.9 && <Path d="M186 386 A 6 6 0 1 1 186 376 A 4.5 4.5 0 1 0 186 386 Z" fill="#e8c050" />}
        </G>
      )}
      {/* minaret */}
      {minaret > 0.01 && (
        <G>
          <Rect x={274} y={640 - 200 * minaret} width={22} height={200 * minaret} fill="#efe2c8" />
          <Rect x={274} y={640 - 200 * minaret} width={7} height={200 * minaret} fill="#ffffff" opacity={0.35} />
          {minaret > 0.8 && (
            <G>
              <Rect x={268} y={440} width={34} height={8} fill="#d8c8a8" />
              <Path d="M276 440 Q 285 410 294 440 Z" fill="#e8eef0" />
              <Circle cx={285} cy={470} r={3} fill={mix('#6a5a48', '#ffd27a', lit)} />
            </G>
          )}
        </G>
      )}
      {/* lamps along the front at the end */}
      {lit > 0.01 &&
        Array.from({ length: 7 }, (_, k) => {
          const x = 70 + k * 37;
          const on = sm(k / 7, (k + 1) / 7, lit);
          return (
            <G key={k}>
              <Circle cx={x} cy={660} r={12} fill="#ffd27a" opacity={on * 0.25} />
              <Circle cx={x} cy={660} r={3.5} fill="#ffe8a8" opacity={on} />
            </G>
          );
        })}
    </>
  );
}

export const SCENES_2D: Scene2D[] = [
  S('bloom', 'A Flower Opens', 'একটি ফুল ফোটে', 'زهرة تتفتح', Bloom, { surface: 'river', particles: 'none' }),
  S('ashes', 'From Ashes to Green', 'ছাই থেকে সবুজ', 'من الرماد إلى الخضرة', Ashes, { surface: 'lava', particles: 'embers' }),
  S('pool', 'The Pool Fills', 'পুকুর ভরে ওঠে', 'البركة تمتلئ', Pool, { surface: 'river', particles: 'none' }),
  S('jars', 'Three Jars', 'তিনটি পাত্র', 'ثلاث جرار', Jars, { surface: 'river', particles: 'none' }),
  S('dig', 'Keep Digging', 'খুঁড়তে থাকো', 'واصل الحفر', Dig, { surface: 'abyss', particles: 'none' }),
  S('stars', 'A Sky of Stars', 'তারায় ভরা আকাশ', 'سماء من النجوم', Stars, { surface: 'night', particles: 'none' }),
  S('seed', 'From a Seed', 'একটি বীজ থেকে', 'من بذرة', Seed, { surface: 'dusk', particles: 'none' }),
  S('spring', 'A Spring in the Desert', 'মরুভূমির ঝর্ণা', 'نبع في الصحراء', Spring, { surface: 'desert', particles: 'none' }),
  S('sunrise', 'Before the Sunrise', 'সূর্যোদয়ের আগে', 'قبل الشروق', Sunrise, { surface: 'night', particles: 'none' }),
  S('lanterns', 'Strings of Light', 'আলোর মালা', 'حبال النور', Lanterns, { surface: 'dusk', particles: 'none' }),
  S('path', 'A Path of Flowers', 'ফুলের পথ', 'طريق الزهور', Path3, { surface: 'dusk', particles: 'none' }),
  S('rain', 'Rain on Dry Land', 'শুকনো মাটিতে বৃষ্টি', 'مطر على أرض عطشى', Rain, { surface: 'sea', weather: 'rain', particles: 'none' }),
  S('galaxy', 'From a Speck to the Heavens', 'বিন্দু থেকে আকাশ', 'من ذرة إلى السماوات', Galaxy, { surface: 'night', particles: 'none' }),
  S('bridge', 'Plank by Plank', 'তক্তায় তক্তায় সেতু', 'لوحًا بعد لوح', Bridge, { surface: 'river', particles: 'none' }),
  S('honey', 'The Honeycomb', 'মৌচাক', 'قرص العسل', Honey, { surface: 'dusk', particles: 'none' }),
  S('boat', 'Through the Storm', 'ঝড় পেরিয়ে', 'عبر العاصفة', Boat, { surface: 'sea', weather: 'rain', particles: 'none' }),
  S('mountain', 'Snow Becomes a River', 'বরফ থেকে নদী', 'الثلج يصير نهرًا', Mountain, { surface: 'ice', particles: 'none' }),
  S('fullmoon', 'The Moon Grows Full', 'চাঁদ পূর্ণ হয়', 'القمر يكتمل', FullMoon, { surface: 'night', particles: 'none' }),
  S('fireflies', 'A Forest of Fireflies', 'জোনাকির বন', 'غابة اليراعات', Fireflies, { surface: 'dusk', particles: 'fireflies' }),
  S('wheat', 'The Wheat Turns Gold', 'গম সোনালি হয়', 'القمح يصير ذهبًا', Wheat, { surface: 'desert', particles: 'none' }),
  S('butterflies', 'Out of the Cocoons', 'গুটি থেকে প্রজাপতি', 'من الشرانق', Butterflies, { surface: 'river', particles: 'none' }),
  S('waterfall', 'The Waterfall Wakes', 'জলপ্রপাত জেগে ওঠে', 'الشلال يستيقظ', Waterfall, { surface: 'river', particles: 'none' }),
  S('garden3', 'Three Flowers', 'তিনটি ফুল', 'ثلاث زهرات', Garden3, { surface: 'river', particles: 'none' }),
  S('lotus', 'The Lotus Pond', 'পদ্মপুকুর', 'بركة اللوتس', Lotus, { surface: 'river', particles: 'none' }),
  S('kite', 'The Kite Climbs', 'ঘুড়ি ওড়ে', 'الطائرة الورقية تعلو', Kite, { surface: 'dusk', particles: 'none' }),
  S('nest', 'The Nest Hatches', 'বাসায় ছানা ফোটে', 'العش يفقس', Nest, { surface: 'river', particles: 'none' }),
  S('orchard', 'The Orchard Ripens', 'ফলের বাগান পাকে', 'البستان ينضج', Orchard, { surface: 'desert', particles: 'none' }),
  S('masjid', 'A Masjid, Brick by Brick', 'ইটে ইটে মসজিদ', 'مسجد لبنة لبنة', Masjid, { surface: 'dusk', particles: 'none' }),
];
