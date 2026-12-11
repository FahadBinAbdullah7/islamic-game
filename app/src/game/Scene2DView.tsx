import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import Svg from 'react-native-svg';
import { H, ROADS, SCENES_2D, VX, VY, W } from './scenes2d';

/**
 * Plays a flat dhikr scene. The count eases in over ~0.45 s after each tap (60 fps while
 * moving), and the gentle idle motion (clouds, water, twinkles) runs at a calm 20 fps.
 */
export function Scene2DView({ id, count, total, segments }: { id: string; count: number; total: number; segments: number[] }) {
  const scene = SCENES_2D.find((s) => s.id === id) ?? ROADS.find((s) => s.id === id) ?? SCENES_2D[0];
  const [clock, setClock] = useState({ t: 0, e: 0 });
  const ease = useRef({ from: 0, to: 0, at: 0 });

  useEffect(() => {
    const now = Date.now();
    const cur = ease.current;
    const k = Math.min(1, (now - cur.at) / 450);
    const shown = cur.from + (cur.to - cur.from) * (1 - Math.pow(1 - k, 3));
    ease.current = { from: shown, to: count, at: now };
  }, [count]);

  useEffect(() => {
    const start = Date.now();
    let raf = 0;
    let last = 0;
    const loop = () => {
      const now = Date.now();
      const cur = ease.current;
      const k = Math.min(1, (now - cur.at) / 450);
      const moving = k < 1;
      if (moving || now - last > 50) {
        last = now;
        setClock({ t: (now - start) / 1000, e: cur.from + (cur.to - cur.from) * (1 - Math.pow(1 - k, 3)) });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const e = Math.min(total, clock.e);
  // each dhikr segment's own progress
  const segs: number[] = [];
  for (let k = 0, start = 0; k < segments.length; start += segments[k], k++) segs.push(Math.min(1, Math.max(0, (e - start) / segments[k])));
  // within a tap: 0 → 1 while the count eases from the last number to the new one
  const frac = count > 0 && e < count ? 1 - (count - e) : 0;

  return (
    <Svg style={StyleSheet.absoluteFill} viewBox={`${VX} ${VY} ${W - 2 * VX} ${H - VY}`} preserveAspectRatio="xMidYMid slice">
      {scene.draw({ p: total ? e / total : 0, e, n: total, t: clock.t, segs, frac: Math.max(0, Math.min(1, frac)) })}
    </Svg>
  );
}
