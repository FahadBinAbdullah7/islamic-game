import SunCalc from 'suncalc';
import type { MoonView } from './store';

export type MoonPhaseId = 'new' | 'waxing_crescent' | 'first_quarter' | 'waxing_gibbous' | 'full' | 'waning_gibbous' | 'last_quarter' | 'waning_crescent';

export type MoonInfo = {
  /** share of the disc that is lit, 0..1 */
  fraction: number;
  /** 0 new → 0.5 full → 1 new */
  phase: number;
  waxing: boolean;
  id: MoonPhaseId;
  /** screen rotation (degrees, clockwise) that turns a "lit on the right" drawing into what you see */
  litRotation: number;
  /** screen rotation of the moon's face (its seas and craters) */
  faceRotation: number;
  daysToFull: number;
  daysToNew: number;
};

const SYNODIC = 29.530588;
const deg = (r: number) => (r * 180) / Math.PI;

function phaseId(p: number): MoonPhaseId {
  if (p < 0.025 || p > 0.975) return 'new';
  if (p < 0.225) return 'waxing_crescent';
  if (p < 0.275) return 'first_quarter';
  if (p < 0.475) return 'waxing_gibbous';
  if (p < 0.525) return 'full';
  if (p < 0.725) return 'waning_gibbous';
  if (p < 0.775) return 'last_quarter';
  return 'waning_crescent';
}

/**
 * The moon at a moment. With a location it is tilted exactly as it hangs in that sky
 * (the bright limb's angle from the zenith); otherwise it is drawn upright for a hemisphere:
 * in the north a waxing moon is lit on the right, in the south on the left and upside down.
 */
export function moonAt(date: Date, view: MoonView, loc: { lat: number; lng: number } | null): MoonInfo {
  const il = SunCalc.getMoonIllumination(date);
  const waxing = il.phase < 0.5;
  let litRotation: number;
  let faceRotation: number;
  if (view === 'location' && loc) {
    const q = SunCalc.getMoonPosition(date, loc.lat, loc.lng).parallacticAngle;
    const z = il.angle - q; // bright limb, measured from the zenith towards the east (screen left)
    litRotation = -deg(z) - 90;
    faceRotation = -deg(q);
  } else {
    const south = view === 'south';
    litRotation = (waxing ? 0 : 180) + (south ? 180 : 0);
    faceRotation = south ? 180 : 0;
  }
  return {
    fraction: il.fraction,
    phase: il.phase,
    waxing,
    id: phaseId(il.phase),
    litRotation,
    faceRotation,
    daysToFull: ((il.phase < 0.5 ? 0.5 : 1.5) - il.phase) * SYNODIC,
    daysToNew: (1 - il.phase) * SYNODIC,
  };
}

/**
 * The lit part of a disc of radius r centred at (cx, cy), lit side turned by `rot` degrees:
 * a half circle on the bright side closed by the terminator, a half ellipse.
 */
export function litPath(cx: number, cy: number, r: number, fraction: number, rot: number) {
  const f = Math.min(1, Math.max(0, fraction));
  const a = (rot * Math.PI) / 180;
  const pt = (x: number, y: number) => `${(cx + x * Math.cos(a) - y * Math.sin(a)).toFixed(2)} ${(cy + x * Math.sin(a) + y * Math.cos(a)).toFixed(2)}`;
  const rx = Math.max(0.01, r * Math.abs(1 - 2 * f));
  const sweep = f < 0.5 ? 0 : 1;
  return `M ${pt(0, -r)} A ${r} ${r} 0 0 1 ${pt(0, r)} A ${rx.toFixed(2)} ${r} ${rot.toFixed(2)} 0 ${sweep} ${pt(0, -r)} Z`;
}
