import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';
import { litPath } from '@/lib/moon';

/**
 * A drawn moon: a textured face (seas, craters, rays, darker limb), the night side faintly
 * visible by earthshine, and a soft terminator. Everything is vector, so it stays sharp at any size.
 */

// the near side's main seas (in a 100-radius frame, north up), roughly where they really are
const MARIA: [number, number, number, number, number][] = [
  [-30, -38, 26, 20, -20], // Imbrium
  [8, -30, 15, 14, 0], // Serenitatis
  [24, -6, 20, 14, 20], // Tranquillitatis
  [52, -18, 10, 9, 0], // Crisium
  [48, 14, 10, 14, -10], // Fecunditatis
  [30, 24, 9, 8, 0], // Nectaris
  [-52, -6, 22, 40, 10], // Procellarum
  [-14, 30, 16, 11, 0], // Nubium
  [-38, 40, 10, 7, 0], // Humorum
  [-8, -62, 30, 7, 0], // Frigoris
  [0, 4, 9, 10, 0], // Vaporum / centre
];
const CRATERS: [number, number, number][] = [
  [-16, 64, 4.5], // Tycho
  [-28, -6, 3.2], // Copernicus
  [-62, 4, 2.4], // Kepler
  [-42, -44, 2.2], // Aristarchus-ish
  [32, 52, 3], [60, 40, 2.4], [-60, 50, 2.8], [12, 72, 3.2], [40, -54, 2.2], [-20, -76, 2.4], [70, -6, 2], [-74, -28, 2.2], [6, 46, 2.6],
];

function Face({ r, id }: { r: number; id: string }) {
  const k = r / 100;
  return (
    <G>
      <Circle cx={0} cy={0} r={r} fill={`url(#${id}base)`} />
      {MARIA.map(([x, y, a, b, rot], i) => (
        <Ellipse key={i} cx={x * k} cy={y * k} rx={a * k * 1.15} ry={b * k * 1.15} rotation={rot} originX={x * k} originY={y * k} fill={`url(#${id}mare)`} />
      ))}
      {MARIA.slice(0, 7).map(([x, y, a, b, rot], i) => (
        <Ellipse key={`s${i}`} cx={x * k + 2 * k} cy={y * k + 2 * k} rx={a * k * 0.6} ry={b * k * 0.6} rotation={rot} originX={x * k} originY={y * k} fill={`url(#${id}mare)`} opacity={0.6} />
      ))}
      {/* Tycho's rays */}
      {[0, 40, 85, 130, 175, 220, 265, 310].map((a) => (
        <Path
          key={a}
          d={`M ${-16 * k} ${64 * k} l ${Math.cos((a * Math.PI) / 180) * 24 * k} ${Math.sin((a * Math.PI) / 180) * 24 * k}`}
          stroke="#ffffff"
          strokeWidth={1.1 * k}
          opacity={0.18}
        />
      ))}
      {CRATERS.map(([x, y, cr], i) => (
        <G key={`c${i}`}>
          <Circle cx={x * k} cy={y * k} r={cr * k} fill="#9d978a" opacity={0.35} />
          <Circle cx={x * k - cr * k * 0.22} cy={y * k - cr * k * 0.22} r={cr * k * 0.7} fill="#fbf8f0" opacity={0.45} />
        </G>
      ))}
      {/* limb darkening */}
      <Circle cx={0} cy={0} r={r} fill={`url(#${id}limb)`} />
    </G>
  );
}

/** night-side layers: [shift of the terminator, opacity]; seven thin layers blend into a soft edge, about 89% dark together */
const SHADE: [number, number][] = [0.06, 0.04, 0.02, 0, -0.02, -0.04, -0.06].map((d) => [d, 0.27]);

type Props = {
  size: number;
  fraction: number;
  /** rotation of the lit side, degrees clockwise from "lit on the right" */
  litRotation: number;
  faceRotation: number;
  /** a unique id for gradients when several moons are on screen */
  id?: string;
  glow?: boolean;
};

function MoonViewImpl({ size, fraction, litRotation, faceRotation, id = 'm', glow = true }: Props) {
  const pad = glow ? size * 0.35 : 0;
  const W = size + pad * 2;
  const r = size / 2;
  const c = W / 2;
  // brightness of the halo follows how much is lit
  const halo = 0.15 + 0.55 * fraction;
  return (
    <Svg width={W} height={W} viewBox={`0 0 ${W} ${W}`}>
      <Defs>
        <RadialGradient id={`${id}base`} cx="45%" cy="40%" r="65%">
          <Stop offset="0" stopColor="#fbf8ef" />
          <Stop offset="0.7" stopColor="#e7e1d1" />
          <Stop offset="1" stopColor="#cfc7b4" />
        </RadialGradient>
        <RadialGradient id={`${id}limb`} cx="50%" cy="50%" r="50%">
          <Stop offset="0.72" stopColor="#000" stopOpacity={0} />
          <Stop offset="1" stopColor="#3a3426" stopOpacity={0.35} />
        </RadialGradient>
        <RadialGradient id={`${id}halo`} cx="50%" cy="50%" r="50%">
          <Stop offset="0.42" stopColor="#fff6dc" stopOpacity={halo} />
          <Stop offset="0.6" stopColor="#ffe9b0" stopOpacity={halo * 0.35} />
          <Stop offset="1" stopColor="#ffe9b0" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`${id}mare`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#7f7a6e" stopOpacity={0.55} />
          <Stop offset="0.65" stopColor="#8a8577" stopOpacity={0.4} />
          <Stop offset="1" stopColor="#8a8577" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      {glow && <Circle cx={c} cy={c} r={W / 2} fill={`url(#${id}halo)`} />}

      {/* the whole face in sunlight… */}
      <G transform={`translate(${c} ${c}) rotate(${faceRotation})`}>
        <Face r={r} id={id} />
      </G>
      {/* …then the night side over it, in three layers so the terminator is soft; earthshine shows through */}
      {SHADE.map(([df, op], i) => {
        const dark = 1 - fraction + df;
        return dark <= 0.002 || fraction > 0.99 ? null : (
          <Path key={i} d={litPath(c, c, r + 0.6, Math.min(1, dark), litRotation + 180)} fill="#0a0f1f" opacity={op} />
        );
      })}
      {/* small moons get a faint rim so a thin crescent still reads as a moon */}
      {!glow && <Circle cx={c} cy={c} r={r} fill="none" stroke="#c9cfe6" strokeOpacity={0.22} strokeWidth={1} />}
    </Svg>
  );
}

export const MoonView = memo(MoonViewImpl);
