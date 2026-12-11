import * as THREE from 'three';
import type { Theme } from '@/content/waqtGames';

export const STEP = 3.2;
/** seconds from tap to landing */
export const HOP_TIME = 0.42;
/** after the last dhikr: pause, then the camera lifts into an aerial view */
export const FINALE_DELAY = 0.6;
export const FINALE_TIME = 2.6;

export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** overshooting ease for things that pop into existence */
export const popIn = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

/**
 * Per-frame state of the walker, written by the camera rig and read by everything else.
 * `t`: jump progress 0..1 (1 = standing), `age`: seconds since the last tap,
 * `fin`: seconds since the last dhikr of the journey, `pos`: where the walker's feet are.
 */
export type Hop = { t: number; count: number; fin: number; age: number; pos: [number, number, number]; time: number; lift: number };
export const newHop = (): Hop => ({ t: 1, count: 0, fin: 0, age: 9, pos: [0, 0, 0], time: 0, lift: 0 });

/** on climbs the walker crouches for this share of the jump before leaving the ground */
export const CROUCH = 0.16;
/** the share of the jump actually in the air */
export const airTime = (t: number, climb: boolean) => (climb ? Math.max(0, (t - CROUCH) / (1 - CROUCH)) : t);

export type SceneProps = {
  theme: Theme;
  count: number;
  total: number;
  pRef: React.RefObject<number>;
  hopRef: React.RefObject<Hop>;
};

/** The winding path every game follows. */
export function pathPos(theme: Theme, i: number) {
  const wind = theme.path?.wind ?? (theme.surface === 'dusk' ? 0.7 : theme.surface === 'night' ? 1.8 : 1.3);
  const freq = theme.path?.freq ?? 0.42;
  const zig = theme.path?.zig ?? 0;
  // the first steps stay near the start so the camera settles before the path swings away
  const ease = Math.min(1, i / 6);
  const x = Math.sin(i * freq) * wind + (i % 2 === 0 ? -1 : 1) * zig * ease + (rand(i + 40) - 0.5) * 0.5;
  return new THREE.Vector3(x, i * theme.rise, -i * STEP);
}

/** Boats and clouds drift; stones and ledges stay put. Calms as the journey nears its end. */
export function platformBob(theme: Theme, i: number, time: number, p: number) {
  if (theme.surface === 'sea') return Math.sin(time * 1.4 + i) * 0.16 * (1 - p * 0.85);
  if (theme.surface === 'night') return Math.sin(time * 0.9 + i * 1.7) * 0.1;
  if (theme.surface === 'ice') return Math.sin(time * 1.1 + i * 2.3) * 0.05 * (1 - p * 0.8);
  return 0;
}

/** Height of the platform's walkable top above its path point. */
export function platformTop(theme: Theme) {
  switch (theme.surface) {
    case 'sea':
      return 0.42;
    case 'night':
      return 0.32;
    case 'dusk':
      return 0.06;
    case 'river':
    case 'ice':
      return 0.1;
    default:
      return 0.0;
  }
}

/** Maghrib: each step lights the lantern this many steps ahead (one beside you would be off-screen). */
export const LANTERN_LEAD = 3;
export const LANTERN_SIDE = 1.75;
