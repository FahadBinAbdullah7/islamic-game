import { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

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
          <Stop offset="1" stopColor={b} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={W} height={H} fill="url(#sky)" />
    </>
  );
}

function Sun({ x, y, r, color, glow }: { x: number; y: number; r: number; color: string; glow: number }) {
  return (
    <>
      <Defs>
        <RadialGradient id="sunglow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={color} stopOpacity={0.55 * glow} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={x} cy={y} r={r * 3.2} fill="url(#sunglow)" />
      <Circle cx={x} cy={y} r={r} fill={color} />
    </>
  );
}

function Clouds({ t, y, color, opacity = 0.9, n = 3, speed = 6 }: { t: number; y: number; color: string; opacity?: number; n?: number; speed?: number }) {
  return (
    <G opacity={opacity}>
      {Array.from({ length: n }, (_, k) => {
        const x = ((rnd(k + 3) * 420 + t * speed * (0.6 + rnd(k) * 0.8)) % 460) - 50;
        const yy = y + rnd(k + 9) * 60;
        const s = 0.7 + rnd(k + 5) * 0.6;
        return (
          <G key={k}>
            <Ellipse cx={x} cy={yy} rx={34 * s} ry={13 * s} fill={color} />
            <Ellipse cx={x - 18 * s} cy={yy + 3} rx={20 * s} ry={10 * s} fill={color} />
            <Ellipse cx={x + 14 * s} cy={yy - 7 * s} rx={20 * s} ry={13 * s} fill={color} />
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
  return <Path d={d} fill={color} />;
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
    <G transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
      <Rect x={-3} y={-30} width={6} height={30} fill="#6b4a2e" />
      <Circle cx={0} cy={-42} r={20} fill={c1} />
      <Circle cx={-12} cy={-34} r={13} fill={c2} />
      <Circle cx={12} cy={-36} r={14} fill={c2} />
    </G>
  );
}

function Palm({ x, y, s, t }: { x: number; y: number; s: number; t: number }) {
  if (s <= 0.01) return null;
  const sw = Math.sin(t * 1.3 + x) * 4;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M0 0 Q 4 -30 2 -60" stroke="#8a6440" strokeWidth={5} fill="none" />
      {[-60, -25, 15, 50, 85].map((a, k) => (
        <Path
          key={k}
          d={`M2 -60 q ${Math.cos(((a + sw) * Math.PI) / 180) * 30} ${-12 + Math.abs(a) / 5} ${Math.cos(((a + sw) * Math.PI) / 180) * 38} ${12}`}
          stroke="#3f8a3a"
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </G>
  );
}

function Flower({ x, y, s, color, stem = 18 }: { x: number; y: number; s: number; color: string; stem?: number }) {
  if (s <= 0.01) return null;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Line x1={0} y1={0} x2={0} y2={-stem} stroke="#4c8a35" strokeWidth={2} />
      {[0, 1, 2, 3, 4].map((k) => (
        <Circle key={k} cx={Math.cos((k / 5) * Math.PI * 2) * 4.5} cy={-stem + Math.sin((k / 5) * Math.PI * 2) * 4.5} r={3.6} fill={color} />
      ))}
      <Circle cx={0} cy={-stem} r={2.6} fill="#f6c445" />
    </G>
  );
}

const PETALS = ['#ffffff', '#ffd6e6', '#fff1a6', '#d8c8ff', '#ffc9a8'];

/** a simple stick figure, for the few scenes with someone in them */
function Walker({ x, y, s = 1, swing = 0, tool }: { x: number; y: number; s?: number; swing?: number; tool?: 'pick' | 'oar' }) {
  const c = '#f3efe6';
  const a = swing * 0.6;
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Circle cx={0} cy={-46} r={7} fill={c} />
      <Line x1={0} y1={-39} x2={0} y2={-18} stroke={c} strokeWidth={4} strokeLinecap="round" />
      <Line x1={0} y1={-18} x2={-7 + a * 6} y2={0} stroke={c} strokeWidth={4} strokeLinecap="round" />
      <Line x1={0} y1={-18} x2={7 - a * 6} y2={0} stroke={c} strokeWidth={4} strokeLinecap="round" />
      <Line x1={0} y1={-34} x2={-9} y2={-22 - swing * 8} stroke={c} strokeWidth={3.5} strokeLinecap="round" />
      <Line x1={0} y1={-34} x2={10} y2={-24 - swing * 10} stroke={c} strokeWidth={3.5} strokeLinecap="round" />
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
  const ground = mix('#3a2724', '#5fae5a', sm(0.1, 0.8, p));
  return (
    <>
      <Sky a={mix('#2a1214', '#8fcff0', p)} b={mix('#6a2a1a', '#e6f6e0', p)} />
      <Sun x={260} y={360} r={20} color={mix('#ff7a3a', '#fff2c2', p)} glow={0.6} />
      <Clouds t={t} y={310} color={mix('#4a3030', '#ffffff', p)} opacity={0.6} />
      <Hills y={540} color={mix('#4a2e2a', '#7fb2c8', p)} amp={60} />
      <Hills y={600} color={mix('#3a2420', '#6fb26a', p)} amp={30} seed={4} />
      <Rect x={0} y={630} width={W} height={90} fill={ground} />
      {/* a river finds its way once the fire is gone */}
      <Path d="M180 600 C 150 640 230 660 170 720" stroke="#6fc6e8" strokeWidth={4 + 22 * sm(0.5, 1, p)} fill="none" strokeLinecap="round" opacity={sm(0.45, 0.6, p)} />
      {Array.from({ length: 10 }, (_, k) => {
        const x = 24 + k * 35 + rnd(k) * 10;
        const y = 640 + rnd(k + 3) * 60;
        return <Tree key={`t${k}`} x={x} y={y} s={pop((p - 0.2 - rnd(k + 8) * 0.55) / 0.12) * (0.7 + rnd(k) * 0.5)} c1="#3f8f45" c2="#5fb35a" sway={Math.sin(t + k) * 2} />;
      })}
      {Array.from({ length: 11 }, (_, k) => {
        const x = 18 + k * 33;
        const y = 650 + rnd(k + 20) * 50;
        const s = (1 - sm(0, 0.75, p - rnd(k) * 0.15)) * (0.8 + 0.25 * Math.sin(t * 9 + k * 3));
        if (s <= 0.02) return null;
        return (
          <G key={`f${k}`} transform={`translate(${x} ${y}) scale(${s})`}>
            <Path d="M0 0 C -16 -10 -6 -30 0 -48 C 6 -30 16 -10 0 0 Z" fill="#ff6a1a" />
            <Path d="M0 0 C -8 -6 -3 -18 0 -28 C 3 -18 8 -6 0 0 Z" fill="#ffd23a" />
          </G>
        );
      })}
      {Array.from({ length: 14 }, (_, k) => (
        <Flower key={`fl${k}`} x={rnd(k + 40) * W} y={660 + rnd(k + 41) * 55} s={pop((p - 0.55 - rnd(k + 42) * 0.4) / 0.08)} color={PETALS[k % 5]} />
      ))}
      <Birds t={t} show={sm(0.8, 1, p)} />
    </>
  );
}

function Pool({ p, t, frac }: Ctx) {
  const level = 640 - 54 * sm(0, 1, p);
  const dropY = 300 + frac * (level - 300);
  return (
    <>
      <Sky a={mix('#cfe3d8', '#9fd8f5', p)} b="#f2f6e2" />
      <Sun x={80} y={330} r={20} color="#fff3c8" glow={0.5 + p * 0.5} />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.7} />
      <Hills y={560} color="#9cc48a" amp={50} />
      <Hills y={610} color="#7db66c" amp={25} seed={3} />
      <Ellipse cx={180} cy={640} rx={130} ry={40} fill="#8a8478" />
      <Ellipse cx={180} cy={636} rx={116} ry={32} fill="#5a5048" />
      <Ellipse cx={180} cy={Math.max(level, 610)} rx={112 * (0.3 + 0.7 * sm(0, 0.3, p))} ry={28 * (0.3 + 0.7 * sm(0, 0.3, p))} fill="#56b8d8" opacity={p > 0.01 ? 0.95 : 0} />
      <Ellipse cx={180 + Math.sin(t) * 20} cy={Math.max(level, 610) - 4} rx={40} ry={5} fill="#bfeaf6" opacity={p > 0.1 ? 0.6 : 0} />
      <Path d="M50 640 Q 180 700 310 640 L 310 660 Q 180 720 50 660 Z" fill="#a39a8a" />
      {frac > 0.02 && frac < 0.98 && (
        <Path d={`M180 ${dropY - 10} C 174 ${dropY} 176 ${dropY + 6} 180 ${dropY + 6} C 184 ${dropY + 6} 186 ${dropY} 180 ${dropY - 10} Z`} fill="#6fc6e8" />
      )}
      {Array.from({ length: 16 }, (_, k) => {
        const a = (k / 16) * Math.PI * 2;
        return <Flower key={k} x={180 + Math.cos(a) * 148} y={650 + Math.sin(a) * 52} s={pop((p - (k / 16) * 0.9) / 0.08)} color={PETALS[k % 5]} />;
      })}
      {/* overflow: a stream runs away at the end */}
      <Path d="M300 650 C 330 670 320 700 350 720" stroke="#6fc6e8" strokeWidth={10} fill="none" opacity={sm(0.92, 1, p)} />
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
      <Rect x={0} y={640} width={W} height={80} fill="#1e2a28" />
      <Rect x={50} y={430} width={260} height={10} rx={5} fill="#8a9a5a" />
      {[0, 1, 2].map((i) => {
        const x = 100 + i * 80;
        const f = fills[i];
        const top = 520;
        const h = 110;
        return (
          <G key={i}>
            <Rect x={x - 5} y={440} width={10} height={22} fill="#8a9a5a" />
            {i === active && frac > 0.02 && frac < 0.98 && <Rect x={x - 3} y={462} width={6} height={top + h - 462 - f * h} fill="#6fc6e8" opacity={0.85} />}
            <Rect x={x - 34} y={top} width={68} height={h} rx={10} fill="#0e1a1e" stroke="#9fb0a8" strokeWidth={3} />
            <Rect x={x - 31} y={top + h - f * (h - 3) - 2} width={62} height={f * (h - 3)} rx={8} fill="#4aa8c8" />
            {f > 0.02 && <Ellipse cx={x + Math.sin(t * 2 + i) * 10} cy={top + h - f * (h - 3) + 2} rx={18} ry={3} fill="#a8e2f4" opacity={0.6} />}
            {f >= 1 && <Circle cx={x} cy={top - 18} r={6 + Math.sin(t * 3 + i) * 1.5} fill="#f3dfb0" />}
            <Path d={`M${x - 36} ${top - 4} Q ${x} ${top - 34} ${x + 36} ${top - 4}`} stroke="#6a7a72" strokeWidth={3} fill="none" />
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
      <Rect x={150} y={392} width={60} height={depth} fill="#1e1612" />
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
        return <Circle key={k} cx={x} cy={y} r={1.2 + rnd(k + 3) * 1.8} fill="#fff6dc" opacity={tw} />;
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
      <Path d="M0 640 Q 90 600 180 640 Q 270 680 360 630 L360 720 L0 720 Z" fill="#05060c" />
      <Path d="M0 680 Q 120 650 240 690 Q 300 700 360 680 L360 720 L0 720 Z" fill="#020306" />
    </>
  );
}

function Seed({ p, t }: Ctx) {
  const h = 230 * sm(0.03, 0.75, p);
  const sway = Math.sin(t * 0.9) * 1.5;
  const leaves = Math.floor(28 * sm(0.15, 0.9, p));
  return (
    <>
      <Sky a={mix('#d8e6c8', '#9fd6f2', p)} b="#f4f2dc" />
      <Sun x={70} y={340} r={22} color="#fff1b8" glow={0.4 + p * 0.6} />
      <Clouds t={t} y={300} color="#ffffff" opacity={0.7} n={2} />
      <Hills y={620} color="#a8c890" amp={25} />
      <Ellipse cx={180} cy={668} rx={120} ry={26} fill="#7a5a3a" />
      <Rect x={0} y={668} width={W} height={60} fill="#7a5a3a" />
      {p < 0.04 && <Ellipse cx={180} cy={660} rx={7} ry={5} fill="#c49a5a" />}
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
  const water = sm(0.05, 0.6, p);
  return (
    <>
      <Sky a={mix('#f0b070', '#9fd6f0', p)} b={mix('#f8dca0', '#f2f6e0', p)} />
      <Sun x={280} y={330} r={26} color={mix('#ffe08a', '#fff6d0', p)} glow={1 - p * 0.4} />
      <Path d="M0 560 Q 90 510 180 560 Q 270 610 360 540 L360 720 L0 720 Z" fill={mix('#e0b070', '#c8d890', p)} />
      <Path d="M0 620 Q 120 580 240 630 Q 300 650 360 610 L360 720 L0 720 Z" fill={mix('#d09a58', '#8cc66a', sm(0.3, 1, p))} />
      <Ellipse cx={180} cy={600} rx={20 + 50 * water} ry={6 + 14 * water} fill="#5ab8d8" opacity={water > 0.01 ? 1 : 0} />
      <Path d="M180 606 C 140 640 230 660 160 720" stroke="#5ab8d8" strokeWidth={22 * sm(0.3, 0.9, p)} fill="none" strokeLinecap="round" opacity={sm(0.3, 0.4, p)} />
      <Circle cx={180} cy={598 - 6 * Math.abs(Math.sin(t * 4))} r={3 * water} fill="#bfeaf6" />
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
  const sunY = 640 - 220 * sm(0, 1, p);
  return (
    <>
      <Sky a={mix('#070a1a', '#7ec4ec', sm(0.2, 1, p))} b={mix('#1a1430', '#ffd6a0', sm(0, 0.8, p))} />
      {Array.from({ length: 40 }, (_, k) => (
        <Circle key={k} cx={rnd(k) * W} cy={260 + rnd(k + 1) * 300} r={1 + rnd(k + 2)} fill="#fff" opacity={(1 - sm(0.1, 0.6, p)) * (0.5 + 0.5 * Math.sin(t * 2 + k))} />
      ))}
      <Sun x={180} y={sunY} r={34} color={mix('#ff8a4a', '#fff2c0', p)} glow={0.3 + p * 0.7} />
      <Clouds t={t} y={330} color={mix('#3a2a4a', '#ffe8d8', p)} opacity={0.75} n={3} speed={4} />
      <Rect x={0} y={600} width={W} height={120} fill={mix('#0a1020', '#3a8ab0', sm(0.1, 1, p))} />
      {Array.from({ length: 7 }, (_, k) => (
        <Rect
          key={`r${k}`}
          x={180 - (30 - k * 3) * (0.4 + p)}
          y={610 + k * 14}
          width={(60 - k * 6) * (0.4 + p)}
          height={3}
          rx={1.5}
          fill="#ffe6b0"
          opacity={sm(0.2, 0.6, p) * (0.8 - k * 0.08)}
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
      <Path
        d="M0 640 L 0 600 L 40 600 L 40 560 L 70 540 L 100 560 L 100 600 L 160 600 L 160 520 Q 190 480 220 520 L 220 600 L 280 600 L 280 570 L 310 550 L 340 570 L 340 600 L 360 600 L 360 720 L 0 720 Z"
        fill="#0e0a18"
      />
      {[0, 1, 2].map((row) => {
        const y0 = 340 + row * 80;
        const sag = 40;
        return (
          <G key={row}>
            <Path d={`M-10 ${y0} Q 180 ${y0 + sag * 2} 370 ${y0}`} stroke="#3a3040" strokeWidth={1.5} fill="none" />
            {Array.from({ length: 7 }, (_, j) => {
              const k = row * 7 + j;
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
      <Rect x={0} y={470} width={W} height={250} fill="#7fb66a" />
      <Path d="M170 470 L 190 470 L 300 720 L 60 720 Z" fill="#d8c08a" />
      {Array.from({ length: max }, (_, k) => {
        const on = e >= (k + 1) * per - 0.001;
        const side = k % 2 ? 1 : -1;
        const z = 1 - Math.floor(k / 2) / (max / 2); // near first, then away
        const y = 470 + 250 * z * z;
        const half = 10 + 120 * z * z;
        const x = 180 + side * (half + 14 + 20 * z);
        const s = (0.35 + 1.1 * z * z) * pop(on ? cl((e - (k + 1) * per) / per + 1) : 0);
        return <Flower key={k} x={x} y={y} s={s} color={PETALS[k % 5]} stem={14} />;
      })}
      <Birds t={t} show={sm(0.85, 1, p)} y={360} />
    </>
  );
}

function Rain({ p, t }: Ctx) {
  const rain = sm(0.1, 0.25, p) * (1 - sm(0.8, 0.95, p));
  return (
    <>
      <Sky a={mix('#c8a070', '#8fcff0', sm(0.85, 1, p))} b={mix('#e8c890', '#e8f4e8', p)} />
      <Clouds t={t} y={290} color={mix('#8a8a96', '#ffffff', sm(0.8, 1, p))} opacity={sm(0, 0.25, p)} n={5} speed={3} />
      <Rect x={0} y={560} width={W} height={160} fill={mix('#b88a5a', '#6fae5a', sm(0.3, 0.9, p))} />
      {Array.from({ length: 12 }, (_, k) => (
        <Path
          key={`c${k}`}
          d={`M${rnd(k) * W} ${580 + rnd(k + 1) * 120} l ${15 - rnd(k + 2) * 30} ${8} l ${10} ${-6}`}
          stroke="#7a5a34"
          strokeWidth={1.5}
          fill="none"
          opacity={1 - sm(0.2, 0.5, p)}
        />
      ))}
      {rain > 0.01 &&
        Array.from({ length: 40 }, (_, k) => {
          const x = rnd(k) * W;
          const y = 320 + ((rnd(k + 1) * 400 + t * 520) % 400);
          return <Line key={`r${k}`} x1={x} y1={y} x2={x - 3} y2={y + 12} stroke="#8ab8d8" strokeWidth={1.4} opacity={rain * 0.8} />;
        })}
      {Array.from({ length: 70 }, (_, k) => {
        const g = sm(0.25 + rnd(k + 5) * 0.5, 0.4 + rnd(k + 5) * 0.5, p);
        if (g <= 0) return null;
        const x = rnd(k + 7) * W;
        const y = 570 + rnd(k + 8) * 150;
        return <Path key={`g${k}`} d={`M${x} ${y} q 2 ${-8 * g} ${4 + Math.sin(t + k) * 2} ${-14 * g}`} stroke="#3f8a3a" strokeWidth={2} fill="none" />;
      })}
      {Array.from({ length: 10 }, (_, k) => (
        <Flower key={`f${k}`} x={rnd(k + 60) * W} y={590 + rnd(k + 61) * 120} s={pop((p - 0.75 - rnd(k) * 0.2) / 0.06)} color={PETALS[k % 5]} />
      ))}
      <G opacity={sm(0.85, 1, p) * 0.7}>
        {['#ff6a6a', '#ffb04a', '#ffe66a', '#6ad06a', '#6ab0ff', '#9a7aff'].map((c, k) => (
          <Path key={k} d={`M20 560 A 160 160 0 0 1 340 560`} stroke={c} strokeWidth={6} fill="none" transform={`translate(${k * 6} ${k * 6}) scale(${1 - k * 0.035})`} />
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
      <Rect x={0} y={640} width={W} height={80} fill="#3a8ab0" />
      {Array.from({ length: 6 }, (_, k) => (
        <Line key={k} x1={((k * 70 + t * 30) % 400) - 20} y1={660 + k * 9} x2={((k * 70 + t * 30) % 400) + 10} y2={660 + k * 9} stroke="#bfe6f4" strokeWidth={2} opacity={0.6} />
      ))}
      <Path d="M0 540 L 100 540 L 90 720 L 0 720 Z" fill="#6a5a4a" />
      <Path d="M260 540 L 360 540 L 360 720 L 270 720 Z" fill="#6a5a4a" />
      <Rect x={0} y={530} width={100} height={12} fill="#5fae5a" />
      <Rect x={260} y={530} width={100} height={12} fill="#5fae5a" />
      <Line x1={x0} y1={526} x2={x1} y2={526} stroke="#8a6a44" strokeWidth={1.5} opacity={0.8} />
      {Array.from({ length: laid }, (_, k) => {
        const drop = k === laid - 1 ? (1 - frac) * 0 : 0;
        return <Rect key={k} x={x0 + k * step + 1} y={538 + drop} width={step - 2} height={7} rx={1.5} fill={k % 2 ? '#a07a4a' : '#b08a56'} />;
      })}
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
      {cells.map((c, k) => {
        const f = cl((e - k * per) / per);
        return (
          <G key={k}>
            <Polygon points={hexPts(c.x, c.y, 24)} fill="#4a3412" stroke="#c89a3a" strokeWidth={2} />
            {f > 0 && <Polygon points={hexPts(c.x, c.y, 21 * f)} fill="#f2b632" opacity={0.95} />}
          </G>
        );
      })}
      {[0, 1, 2].map((k) => {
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
      <G opacity={sm(0.5, 0.9, p)}>
        <Ellipse cx={300} cy={600} rx={60} ry={16} fill="#d8c08a" />
        <Palm x={300} y={596} s={0.8} t={t} />
      </G>
      <Rect x={0} y={600} width={W} height={120} fill={mix('#1a3040', '#3aa0c0', p)} />
      {Array.from({ length: 5 }, (_, row) => {
        const y = 612 + row * 22;
        const amp = 4 + 10 * calm;
        let d = `M0 ${y}`;
        for (let x = 0; x <= W; x += 30) d += ` Q ${x + 15} ${y - amp * Math.sin(t * 2 + x * 0.05 + row)} ${x + 30} ${y}`;
        return <Path key={row} d={d} stroke={mix('#5a7080', '#bfe6f4', p)} strokeWidth={2} fill="none" opacity={0.6} />;
      })}
      <G transform={`translate(${bx} ${by}) rotate(${tilt})`}>
        <Path d="M-36 0 L 36 0 L 26 14 L -26 14 Z" fill="#8a5a34" />
        <Walker x={0} y={0} s={0.55} swing={Math.sin(t * 2.5)} />
        <Line x1={10} y1={-14} x2={34 + Math.sin(t * 2.5) * 6} y2={18} stroke="#c8a070" strokeWidth={2.5} />
      </G>
    </>
  );
}

function Mountain({ p, t }: Ctx) {
  const melt = sm(0.05, 0.75, p);
  return (
    <>
      <Sky a={mix('#a8b8d0', '#8fcff0', p)} b="#eef4f0" />
      <Sun x={290} y={320} r={20} color="#fff3c8" glow={0.4 + p * 0.6} />
      <Path d="M20 620 L 180 330 L 340 620 Z" fill="#7a8a9a" />
      <Path
        d={`M${180 - 70 * (1 - melt * 0.6)} ${330 + 125 * (1 - melt * 0.6)} L 180 330 L ${180 + 70 * (1 - melt * 0.6)} ${330 + 125 * (1 - melt * 0.6)} Q 180 ${350 + 110 * (1 - melt * 0.6)} ${180 - 70 * (1 - melt * 0.6)} ${330 + 125 * (1 - melt * 0.6)} Z`}
        fill="#f6faff"
      />
      <Path
        d="M180 400 C 160 460 210 500 180 560 C 160 600 200 620 180 640"
        stroke="#6fc6e8"
        strokeWidth={3 + 7 * melt}
        fill="none"
        strokeDasharray={`${320 * melt} 400`}
        strokeLinecap="round"
      />
      <Hills y={610} color={mix('#8a9a80', '#6fb26a', sm(0.3, 1, p))} amp={20} />
      <Ellipse cx={180} cy={660} rx={20 + 100 * sm(0.6, 1, p)} ry={6 + 22 * sm(0.6, 1, p)} fill="#56b8d8" opacity={sm(0.55, 0.65, p)} />
      {Array.from({ length: 8 }, (_, k) => (
        <Tree key={k} x={30 + k * 42 + (k > 3 ? 20 : 0)} y={650 + rnd(k) * 40} s={pop((p - 0.45 - k * 0.05) / 0.1) * 0.8} c1="#3f8f45" c2="#5fb35a" sway={Math.sin(t + k) * 2} />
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
      <Rect x={0} y={640} width={W} height={80} fill="#7fb66a" />
      {parts.map((g, i) => {
        const x = 110 + i * 70;
        const h = 170 * sm(0, 0.7, g);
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
  const k = sm(0, 1, p);
  const cut = 70 * (1 - k);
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
      {k < 0.999 && <Circle cx={180 - 4 - cut * 1.6} cy={450} r={62} fill={mix('#0e1838', '#1e2c5a', p)} opacity={1 - k * 0.15} />}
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
      {Array.from({ length: 9 }, (_, k) => (
        <G key={k}>
          <Rect x={10 + k * 40 + rnd(k) * 12} y={330 + rnd(k + 1) * 60} width={8 + rnd(k + 2) * 6} height={420} fill="#04090a" />
          <Circle cx={14 + k * 40 + rnd(k) * 12} cy={330 + rnd(k + 1) * 60} r={34 + rnd(k + 3) * 16} fill="#06100c" />
        </G>
      ))}
      <Rect x={0} y={640} width={W} height={80} fill="#040806" />
      {Array.from({ length: shown }, (_, k) => {
        const x = 40 + rnd(k + 10) * 280 + Math.sin(t * 0.7 + k) * 14;
        const y = 380 + rnd(k + 11) * 260 + Math.cos(t * 0.9 + k * 2) * 10;
        const glow = 0.5 + 0.5 * Math.sin(t * 3 + k * 1.7);
        return (
          <G key={k}>
            <Circle cx={x} cy={y} r={7} fill="#d6ff7a" opacity={0.18 * glow} />
            <Circle cx={x} cy={y} r={2} fill="#f2ffb8" opacity={0.5 + 0.5 * glow} />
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
      <Rect x={0} y={540} width={W} height={180} fill={mix('#7a5a3a', '#c89a48', ripe)} />
      {Array.from({ length: 60 }, (_, k) => {
        const row = Math.floor(k / 12);
        const x = 30 + (k % 12) * 26 + (row % 2) * 13;
        const y = 560 + row * 36;
        const h = (20 + row * 8) * sm(0, 0.6, p - rnd(k) * 0.15);
        if (h < 1) return null;
        const sway = Math.sin(t * 1.4 + x * 0.05) * 4 * (h / 50);
        const c = mix('#6aa84a', '#e8c060', ripe);
        return (
          <G key={k}>
            <Path d={`M${x} ${y} q ${sway / 2} ${-h / 2} ${sway} ${-h}`} stroke={c} strokeWidth={2} fill="none" />
            {h > 18 && <Ellipse cx={x + sway} cy={y - h} rx={3} ry={7} fill={c} transform={`rotate(${sway * 3} ${x + sway} ${y - h})`} />}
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
      <Rect x={0} y={630} width={W} height={90} fill="#6fae5a" />
      <G transform="translate(0 110)">
        <Path d="M40 330 Q 180 300 320 340" stroke="#6b4a2e" strokeWidth={8} fill="none" strokeLinecap="round" />
        {Array.from({ length: 12 }, (_, k) => (
          <Ellipse
            key={`l${k}`}
            cx={60 + k * 23}
            cy={322 + Math.sin(k) * 10}
            rx={10}
            ry={5}
            fill="#5c9c3e"
            transform={`rotate(${k * 30} ${60 + k * 23} ${322 + Math.sin(k) * 10})`}
          />
        ))}
      </G>
      {Array.from({ length: N }, (_, k) => {
        const x0 = 70 + k * 28;
        const y0 = 450 + Math.abs(Math.sin(k)) * 8;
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
  return (
    <>
      <Sky a={mix('#8aa8b8', '#8fd0f0', p)} b="#eef4ea" />
      <Path d="M0 360 L 120 330 L 140 600 L 0 620 Z" fill="#5a6a64" />
      <Path d="M360 360 L 230 330 L 210 600 L 360 620 Z" fill="#5a6a64" />
      <Path d="M0 360 L 120 330 L 125 345 L 0 375 Z" fill="#6fae5a" />
      <Path d="M360 360 L 230 330 L 226 345 L 360 375 Z" fill="#6fae5a" />
      <Rect x={130} y={335} width={90 * 0.9} height={(600 - 335) * flow} fill="#7ccbe8" opacity={0.9} />
      {flow > 0 &&
        Array.from({ length: 8 }, (_, k) => {
          const y = 340 + ((t * 160 + k * 37) % (260 * flow));
          return <Line key={k} x1={138 + k * 9} y1={y} x2={138 + k * 9} y2={y + 22} stroke="#e6f8ff" strokeWidth={2} opacity={0.7} />;
        })}
      <Ellipse cx={175} cy={610} rx={40 + 120 * sm(0.3, 1, p)} ry={10 + 20 * sm(0.3, 1, p)} fill="#56b8d8" opacity={sm(0.2, 0.35, p)} />
      <Circle cx={175} cy={600} r={20 * flow} fill="#ffffff" opacity={0.35 * flow} />
      <Rect x={0} y={630} width={W} height={90} fill={mix('#6a7a64', '#6fae5a', p)} />
      <G opacity={sm(0.75, 1, p) * 0.6}>
        {['#ff6a6a', '#ffb04a', '#ffe66a', '#6ad06a', '#6ab0ff', '#9a7aff'].map((c, k) => (
          <Path key={k} d={`M${60 + k * 5} 620 A ${115 - k * 5} ${115 - k * 5} 0 0 1 ${290 - k * 5} 620`} stroke={c} strokeWidth={5} fill="none" />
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
];
