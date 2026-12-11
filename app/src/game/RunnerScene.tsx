/* eslint-disable react/no-unknown-property -- three.js JSX intrinsics (react-three-fiber) */
import { Canvas, useFrame, useThree } from '@react-three/fiber/native';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Theme } from '@/content/waqtGames';
import { Ambient, Birds, Flames, Ripples, StepEffects, Weather } from './effects';
import { Platforms } from './platforms';
import { Runner } from './Runner';
import { Island, Lanterns, Meadow, Spires, Stars, Summit, Surface, Trees } from './scenery';
import { airTime, FINALE_DELAY, FINALE_TIME, HOP_TIME, newHop, pathPos, platformBob, platformTop, smooth, type Hop, type SceneProps } from './shared';

/** Camera behind and above the walker, like a runner game. */
const BACK = 4.6;
const HEIGHT = 2.9;
const AHEAD = 7;

function feetAt(theme: Theme, i: number, time: number, p: number) {
  const v = pathPos(theme, i);
  v.y += platformTop(theme) + platformBob(theme, i, time, p);
  return v;
}

function Rig({ theme, count, total, pRef, hopRef }: SceneProps) {
  const { camera } = useThree();
  const path = useRef({ from: 0, last: 0, startY: 0 });
  const skyFrom = useMemo(() => new THREE.Color(theme.skyFrom), [theme]);
  const skyTo = useMemo(() => new THREE.Color(theme.skyTo), [theme]);
  const fogFrom = useMemo(() => new THREE.Color(theme.fogFrom), [theme]);
  const fogTo = useMemo(() => new THREE.Color(theme.fogTo), [theme]);
  const white = useMemo(() => new THREE.Color('#dfe8ff'), []);
  const cam = useRef({ eye: new THREE.Vector3(0, HEIGHT, BACK), look: new THREE.Vector3(0, 0.9, -AHEAD), ground: new THREE.Vector3(), ready: false, flash: 0, nextFlash: 3 });
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sunL = useRef<THREE.DirectionalLight>(null);
  const glow = useRef<THREE.PointLight>(null);
  const bg = useRef<THREE.Color>(null);
  const fog = useRef<THREE.Fog>(null);

  useFrame(({ clock }, dt) => {
    const prev = hopRef.current ?? newHop();
    const r = path.current;
    const time = clock.elapsedTime;
    const h: Hop = { ...prev, time };
    if (count !== r.last) {
      r.from = r.last;
      r.last = count;
      h.count = count;
      h.t = 0;
      h.age = 0;
    }
    h.age += dt;
    h.t = Math.min(1, h.age / HOP_TIME);

    // smooth progress for all visual systems
    pRef.current = (pRef.current ?? 0) + (count / total - (pRef.current ?? 0)) * Math.min(1, dt * 2.5);
    const p = pRef.current;

    // the leap: from the platform you were on to the next, in an arc
    const a = feetAt(theme, r.from, time, p);
    const b = feetAt(theme, count, time, p);
    // a human leap: steady speed across, a parabola up and down (a crouch first on climbs)
    const ft = airTime(h.t, theme.rise > 0);
    const e = ft;
    const pos = a.clone().lerp(b, e);
    h.lift = 4 * ft * (1 - ft) * (theme.rise > 0 ? 0.85 : 0.62);
    pos.y += h.lift;
    h.pos = [pos.x, pos.y, pos.z];
    if (count >= total) h.fin += dt;
    hopRef.current = h;

    // camera follows the ground under the walker (not the arc), so the jump reads on screen
    const c = cam.current;
    const ground = b.clone().lerp(a, 1 - e);
    if (!c.ready) {
      c.ground.copy(ground);
      c.ready = true;
    }
    c.ground.lerp(ground, 1 - Math.exp(-dt * 7));
    const next = pathPos(theme, count + 2);
    const dir = new THREE.Vector3(next.x - c.ground.x, 0, next.z - c.ground.z).normalize();
    const since = h.age - HOP_TIME;
    const jolt = since > 0 && since < 0.22 ? Math.sin((since / 0.22) * Math.PI) * 0.09 : 0;
    const eye = c.ground.clone().addScaledVector(dir, -BACK).add(new THREE.Vector3(0, HEIGHT - jolt, 0));
    const look = c.ground.clone().addScaledVector(dir, AHEAD).add(new THREE.Vector3(0, 0.9 + theme.rise * 2, 0));
    c.eye.lerp(eye, 1 - Math.exp(-dt * 6));
    c.look.lerp(look, 1 - Math.exp(-dt * 6));

    // finale: lift up and back into an aerial view of the transformed land
    const f = smooth(0, 1, (h.fin - FINALE_DELAY) / FINALE_TIME);
    const outEye = c.eye.clone();
    const outLook = c.look.clone();
    if (f > 0) {
      outEye.lerp(new THREE.Vector3(pos.x + 6, pos.y + 30, pos.z + 26), f);
      outLook.lerp(new THREE.Vector3(pos.x, pos.y - 2, pos.z - 22), f);
    }
    camera.position.copy(outEye);
    camera.lookAt(outLook);

    // storm lightning over rain at sea, fading as it calms
    if (theme.weather === 'rain') {
      c.nextFlash -= dt;
      if (c.nextFlash < 0 && p < 0.55) {
        c.flash = 1;
        c.nextFlash = 3 + ((time * 7.3) % 4);
      }
      c.flash = Math.max(0, c.flash - dt * 5);
    }

    const s = smooth(0.15, 1, p);
    const flash = c.flash * (Math.sin(time * 60) > -0.3 ? 1 : 0.3);
    bg.current?.copy(skyFrom).lerp(skyTo, s).lerp(white, flash * 0.5);
    if (fog.current) {
      fog.current.color.copy(fogFrom).lerp(fogTo, s);
      fog.current.near = 16 + 40 * f;
      fog.current.far = 70 + 110 * f;
    }
    if (hemi.current) hemi.current.intensity = 1.3 + 1.7 * s + flash * 4;
    if (sunL.current) sunL.current.intensity = 1.6 + 2.4 * s;
    if (glow.current) {
      glow.current.position.set(pos.x, pos.y + 0.4, pos.z - 3);
      glow.current.intensity = 90 * (1 - s);
    }
  });

  return (
    <>
      <color ref={bg} attach="background" args={[theme.skyFrom]} />
      <fog ref={fog} attach="fog" args={[theme.fogFrom, 16, 70]} />
      <hemisphereLight ref={hemi} args={['#ffffff', '#5a4030', 1.3]} />
      <directionalLight ref={sunL} position={[6, 12, 4]} intensity={1.6} />
      {theme.surface === 'lava' && <pointLight ref={glow} color="#ff6a22" intensity={90} distance={30} decay={1.6} />}
    </>
  );
}

export function RunnerScene({ theme, count, total }: { theme: Theme; count: number; total: number }) {
  const pRef = useRef(0);
  const hopRef = useRef<Hop>(newHop());
  const props: SceneProps = { theme, count, total, pRef, hopRef };
  const s = theme.surface;
  return (
    <Canvas camera={{ fov: 60, near: 0.1, far: 260, position: [0, 3, 5] }} style={{ flex: 1 }}>
      <Rig {...props} />
      <Surface {...props} />
      {s !== 'night' && <Spires {...props} />}
      <Platforms {...props} />
      <Runner theme={theme} hopRef={hopRef} />
      <StepEffects {...props} />
      {theme.particles !== 'none' && <Ambient kind={theme.particles} pRef={pRef} hopRef={hopRef} />}
      {s === 'lava' && <Flames pRef={pRef} hopRef={hopRef} />}
      {theme.weather && theme.weather !== 'none' && <Weather kind={theme.weather} pRef={pRef} hopRef={hopRef} />}
      {(s === 'sea' || s === 'river') && <Ripples {...props} />}
      {theme.rise > 0 && <Birds {...props} />}
      {theme.props === 'trees' && <Trees {...props} />}
      {theme.props === 'island' ? <Island {...props} /> : <Meadow {...props} />}
      {theme.props === 'lanterns' && <Lanterns {...props} />}
      {theme.props === 'stars' && <Stars {...props} />}
      {theme.props === 'summit' && <Summit {...props} />}
    </Canvas>
  );
}
