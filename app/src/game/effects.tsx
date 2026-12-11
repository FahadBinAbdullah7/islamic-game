/* eslint-disable react/no-unknown-property -- three.js JSX intrinsics (react-three-fiber) */
import { useFrame } from '@react-three/fiber/native';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { HOP_TIME, LANTERN_LEAD, LANTERN_SIDE, pathPos, platformBob, platformTop, rand, smooth, type Hop, type SceneProps } from './shared';

// ───────────── soft round glowing points (per-point size, colour, alpha) ─────────────
const softVert = /* glsl */ `
  attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
  uniform float uScale;
  varying float vAlpha; varying vec3 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = max(1.0, aSize * uScale / -mv.z);
    vAlpha = aAlpha; vColor = aColor;
  }
`;
const softFrag = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha; varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = a * a * vAlpha * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

function useSoftPoints(n: number, additive: boolean) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: softVert,
        fragmentShader: softFrag,
        uniforms: { uScale: { value: 800 }, uOpacity: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    [additive],
  );
  return { geo, mat };
}

const softArrays = (pts: THREE.Points) => {
  const g = pts.geometry;
  return {
    pos: (g.getAttribute('position') as THREE.BufferAttribute).array as Float32Array,
    size: (g.getAttribute('aSize') as THREE.BufferAttribute).array as Float32Array,
    alpha: (g.getAttribute('aAlpha') as THREE.BufferAttribute).array as Float32Array,
    color: (g.getAttribute('aColor') as THREE.BufferAttribute).array as Float32Array,
  };
};

type FrameState = { size: { height: number }; viewport: { dpr: number }; camera: THREE.Camera };
function softCommit(pts: THREE.Points, state: FrameState, opacity: number) {
  const g = pts.geometry;
  for (const k of ['position', 'aSize', 'aAlpha', 'aColor']) (g.getAttribute(k) as THREE.BufferAttribute).needsUpdate = true;
  const m = pts.material as THREE.ShaderMaterial;
  const fov = (state.camera as THREE.PerspectiveCamera).fov ?? 60;
  m.uniforms.uScale.value = (state.size.height * state.viewport.dpr * 0.5) / Math.tan(((fov / 2) * Math.PI) / 180);
  m.uniforms.uOpacity.value = opacity;
}

const at = (h: Hop | null | undefined) => new THREE.Vector3(...(h?.pos ?? [0, 0, 0]));

// ───────────── ambient: embers over lava, fireflies at dusk ─────────────
export function Ambient({ kind, pRef, hopRef }: { kind: 'embers' | 'fireflies'; pRef: React.RefObject<number>; hopRef: React.RefObject<Hop> }) {
  const N = 160;
  const sp = useSoftPoints(N, true);
  const speed = useMemo(() => Float32Array.from({ length: N }, (_, k) => 0.6 + rand(k + 83) * 1.8), []);
  const pts = useRef<THREE.Points>(null);
  useEffect(() => {
    if (!pts.current) return;
    const { pos, size, color } = softArrays(pts.current);
    for (let k = 0; k < N; k++) {
      pos[k * 3] = (rand(k + 80) - 0.5) * 26;
      pos[k * 3 + 1] = rand(k + 81) * 9 - 1;
      pos[k * 3 + 2] = -rand(k + 82) * 34 + 3;
      size[k] = kind === 'embers' ? 0.05 + rand(k + 84) * 0.09 : 0.12 + rand(k + 84) * 0.08;
      const c = new THREE.Color(kind === 'embers' ? (rand(k + 85) > 0.5 ? '#ffc35a' : '#ff6a1a') : '#fff1a8');
      color.set([c.r, c.g, c.b], k * 3);
    }
  }, [sp, kind]);
  useFrame((state, dt) => {
    const P = pts.current;
    if (!P) return;
    const { pos, alpha } = softArrays(P);
    const t = state.clock.elapsedTime;
    for (let k = 0; k < N; k++) {
      if (kind === 'embers') {
        pos[k * 3 + 1] += speed[k] * dt;
        pos[k * 3] += Math.sin(t * 1.3 + k) * dt * 0.5;
        if (pos[k * 3 + 1] > 8) pos[k * 3 + 1] = -0.5;
        alpha[k] = (0.55 + 0.45 * Math.sin(t * 9 * speed[k] + k)) * (1 - pos[k * 3 + 1] / 9);
      } else {
        pos[k * 3 + 1] = 0.5 + rand(k + 81) * 3 + Math.sin(t * 0.7 * speed[k] + k) * 0.4;
        pos[k * 3] += Math.cos(t * 0.5 + k) * dt * 0.3;
        alpha[k] = 0.5 + 0.5 * Math.sin(t * 2 * speed[k] + k * 3);
      }
    }
    P.position.copy(at(hopRef.current));
    const p = pRef.current ?? 0;
    softCommit(P, state, kind === 'embers' ? 1 - smooth(0.6, 0.95, p) : 0.3 + 0.7 * smooth(0.2, 1, p));
  });
  return <points ref={pts} geometry={sp.geo} material={sp.mat} frustumCulled={false} />;
}

/** Flickering tongues of fire licking up from the lava on both sides of the path. */
export function Flames({ pRef, hopRef }: { pRef: React.RefObject<number>; hopRef: React.RefObject<Hop> }) {
  const N = 110;
  const sp = useSoftPoints(N, true);
  const stRef = useRef(Array.from({ length: N }, (_, k) => ({ life: rand(k + 200), rate: 1.2 + rand(k + 201) * 1.4, x: 0, z: 0, seed: k * 7.3 })));
  const pts = useRef<THREE.Points>(null);
  const hot = useMemo(() => new THREE.Color('#ffd36b'), []);
  const deep = useMemo(() => new THREE.Color('#e0300a'), []);
  const tmp = useMemo(() => new THREE.Color(), []);
  const spawn = (f: { x: number; z: number; seed: number }) => {
    f.seed += 1.37;
    const side = rand(f.seed) > 0.5 ? 1 : -1;
    f.x = side * (1.9 + rand(f.seed + 1) * 9);
    f.z = 4 - rand(f.seed + 2) * 36;
  };
  useFrame((state, dt) => {
    const P = pts.current;
    if (!P) return;
    const { pos, size, alpha, color } = softArrays(P);
    const o3 = at(hopRef.current);
    for (let k = 0; k < N; k++) {
      const f = stRef.current[k];
      f.life += dt * f.rate;
      if (f.life >= 1) {
        f.life -= 1;
        spawn(f);
      }
      if (f.x === 0) spawn(f);
      const t = f.life;
      pos[k * 3] = o3.x + f.x + Math.sin(t * 9 + k) * 0.06;
      pos[k * 3 + 1] = -0.7 + t * 1.5;
      pos[k * 3 + 2] = o3.z + f.z;
      size[k] = 0.95 * (1 - t) + 0.18;
      alpha[k] = Math.sin(Math.PI * Math.min(1, t * 1.4)) * 0.75;
      tmp.copy(hot).lerp(deep, t);
      color.set([tmp.r, tmp.g, tmp.b], k * 3);
    }
    const o = 1 - smooth(0.55, 0.9, pRef.current ?? 0);
    softCommit(P, state, o);
    P.visible = o > 0.01;
  });
  return <points ref={pts} geometry={sp.geo} material={sp.mat} frustumCulled={false} />;
}

// ───────────── one pool for everything that happens on a step ─────────────
type Spark = {
  life: number; age: number;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  g: number; drag: number;
  s0: number; s1: number; a: number;
  r: number; gg: number; b: number;
  /** if set, travel from start to here along a curve instead of by velocity */
  to?: [number, number, number]; from?: [number, number, number];
};

function makePool(n: number) {
  const list: Spark[] = Array.from({ length: n }, () => ({ life: 0, age: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s0: 0, s1: 0, a: 0, r: 1, gg: 1, b: 1 }));
  let next = 0;
  return {
    list,
    emit(s: Omit<Spark, 'age'>) {
      list[next] = { ...s, age: 0 };
      next = (next + 1) % n;
    },
  };
}

const C = (hex: string) => new THREE.Color(hex);

/**
 * Per-step events: dust where you land, plus the prayer's own moment:
 * Fajr: the stone cools with a hiss of steam; Maghrib: the lantern you pass bursts alight;
 * Isha: a spark streaks from you up to light a star; Asr: spray off the boat.
 * Every 10th dhikr a ring of light rises around you.
 */
export function StepEffects({ theme, total, hopRef }: SceneProps) {
  const glowPool = useRef(makePool(140));
  const dustPool = useRef(makePool(70));
  const glow = useSoftPoints(140, true);
  const dust = useSoftPoints(70, false);
  const gRef = useRef<THREE.Points>(null);
  const dRef = useRef<THREE.Points>(null);
  const seen = useRef({ count: 0, landed: 0 });

  useFrame((state, dt) => {
    const h = hopRef.current;
    const G = gRef.current;
    const D = dRef.current;
    if (!h || !G || !D) return;
    const S = seen.current;
    const gp = glowPool.current;
    const dp = dustPool.current;
    const landedNow = h.count > 0 && h.count !== S.landed && h.age >= HOP_TIME * 0.92;
    if (landedNow) {
      S.landed = h.count;
      const p = pathPos(theme, h.count);
      const top = p.y + platformTop(theme) + platformBob(theme, h.count, h.time, h.count / total);
      const dustC =
        theme.surface === 'night' || theme.surface === 'ice' ? C('#e8eeff')
        : theme.surface === 'sea' || theme.surface === 'river' ? C('#dff3ff')
        : theme.surface === 'desert' ? C('#e2c48e')
        : C('#c9c0b6');
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2 + rand(h.count * 31 + k) * 0.5;
        const v = 1.2 + rand(h.count * 17 + k) * 1.6;
        dp.emit({ life: 0.7, x: p.x + Math.cos(a) * 0.4, y: top + 0.05, z: p.z + Math.sin(a) * 0.4, vx: Math.cos(a) * v, vy: 0.3 + rand(k + h.count) * 0.8, vz: Math.sin(a) * v * 0.8, g: -0.6, drag: 4, s0: 0.18, s1: 0.6, a: 0.45, r: dustC.r, gg: dustC.g, b: dustC.b });
      }
      if (theme.surface === 'lava') {
        // the stone cools: a soft column of steam and a few last sparks
        for (let k = 0; k < 14; k++) {
          const rx = (rand(h.count * 7 + k) - 0.5) * 1.6;
          const rz = (rand(h.count * 9 + k) - 0.5) * 1.2;
          dp.emit({ life: 1.6, x: p.x + rx, y: top + 0.1, z: p.z + rz, vx: rx * 0.15, vy: 1.1 + rand(k) * 0.6, vz: 0, g: 0, drag: 0.8, s0: 0.25, s1: 1.3, a: 0.35, r: 0.95, gg: 0.93, b: 0.9 });
        }
        for (let k = 0; k < 10; k++) {
          const a = rand(h.count * 3 + k) * Math.PI * 2;
          gp.emit({ life: 0.6, x: p.x, y: top + 0.1, z: p.z, vx: Math.cos(a) * 2.5, vy: 2.5 + rand(k) * 2, vz: Math.sin(a) * 2.5, g: -9, drag: 0.5, s0: 0.08, s1: 0.03, a: 1, r: 1, gg: 0.62, b: 0.2 });
        }
      } else if (theme.surface === 'dusk') {
        const li = h.count + LANTERN_LEAD;
        const lp = pathPos(theme, li);
        const side = li % 2 === 0 ? -1 : 1;
        const lx = lp.x + side * LANTERN_SIDE;
        for (let k = 0; k < 22; k++) {
          const a = (k / 22) * Math.PI * 2;
          const v = 1.4 + rand(h.count + k) * 1.2;
          gp.emit({ life: 0.9, x: lx, y: 1.85, z: lp.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: (rand(k * 3) - 0.5) * v, g: -1.5, drag: 2.5, s0: 0.22, s1: 0.04, a: 1, r: 1, gg: 0.78, b: 0.35 });
        }
      } else if (theme.surface === 'night') {
        const [cx, cy, cz] = h.pos;
        const star = starPos(h.count - 1);
        gp.emit({ life: 1.0, x: cx, y: cy + 1.2, z: cz, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s0: 0.55, s1: 2.2, a: 1, r: 1, gg: 0.96, b: 0.8, from: [cx, cy + 1.2, cz], to: [star[0] + cx, star[1], star[2] + cz] });
        for (let k = 0; k < 8; k++) {
          gp.emit({ life: 0.7, x: cx, y: cy + 1.2, z: cz, vx: (rand(k + h.count) - 0.5) * 2, vy: 1 + rand(k) * 2, vz: (rand(k * 5) - 0.5) * 2, g: -2, drag: 2, s0: 0.12, s1: 0.02, a: 0.9, r: 0.85, gg: 0.9, b: 1 });
        }
      } else if (theme.surface === 'ice') {
        // chips of ice glint as you land
        for (let k = 0; k < 14; k++) {
          const a = rand(h.count * 5 + k) * Math.PI * 2;
          gp.emit({ life: 0.6, x: p.x, y: top + 0.1, z: p.z, vx: Math.cos(a) * 2, vy: 1.5 + rand(k) * 1.5, vz: Math.sin(a) * 2, g: -7, drag: 0.8, s0: 0.1, s1: 0.03, a: 1, r: 0.85, gg: 0.95, b: 1 });
        }
      } else if (theme.surface === 'sea' || theme.surface === 'river') {
        for (let k = 0; k < 18; k++) {
          const a = (k / 18) * Math.PI * 2;
          dp.emit({ life: 0.8, x: p.x + Math.cos(a) * 1.2, y: top - 0.2, z: p.z + Math.sin(a) * 1.0, vx: Math.cos(a) * 1.5, vy: 2 + rand(k + h.count) * 1.5, vz: Math.sin(a) * 1.5, g: -8, drag: 0.6, s0: 0.12, s1: 0.06, a: 0.7, r: 0.9, gg: 0.97, b: 1 });
        }
      }
      // every tenth dhikr: a ring of golden light rises around you
      if (h.count % 10 === 0) {
        for (let k = 0; k < 36; k++) {
          const a = (k / 36) * Math.PI * 2;
          gp.emit({ life: 1.4, x: p.x + Math.cos(a) * 0.6, y: top + 0.2, z: p.z + Math.sin(a) * 0.6, vx: Math.cos(a) * 1.8, vy: 1.6, vz: Math.sin(a) * 1.8, g: 0, drag: 1.6, s0: 0.22, s1: 0.05, a: 1, r: 1, gg: 0.86, b: 0.45 });
        }
      }
    }
    S.count = h.count;

    for (const [P, pool] of [
      [G, gp],
      [D, dp],
    ] as const) {
      const { pos, size, alpha, color } = softArrays(P);
      pool.list.forEach((s, k) => {
        s.age += dt;
        const u = s.life > 0 ? Math.min(1, s.age / s.life) : 1;
        if (s.to && s.from) {
          const e = u * u * (3 - 2 * u);
          s.x = s.from[0] + (s.to[0] - s.from[0]) * e;
          s.y = s.from[1] + (s.to[1] - s.from[1]) * e + Math.sin(Math.PI * u) * 3;
          s.z = s.from[2] + (s.to[2] - s.from[2]) * e;
        } else {
          const damp = Math.exp(-s.drag * dt);
          s.vx *= damp;
          s.vz *= damp;
          s.vy = s.vy * damp + s.g * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.z += s.vz * dt;
        }
        pos[k * 3] = s.x;
        pos[k * 3 + 1] = s.y;
        pos[k * 3 + 2] = s.z;
        size[k] = s.s0 + (s.s1 - s.s0) * u;
        alpha[k] = u >= 1 ? 0 : s.a * (1 - u) * Math.min(1, u * 8 + 0.2);
        color.set([s.r, s.gg, s.b], k * 3);
      });
      softCommit(P, state, 1);
    }
  });

  return (
    <>
      <points ref={dRef} geometry={dust.geo} material={dust.mat} frustumCulled={false} />
      <points ref={gRef} geometry={glow.geo} material={glow.mat} frustumCulled={false} />
    </>
  );
}

/** Where the k-th star of Isha sits in the sky (relative to the walker). */
export function starPos(k: number): [number, number, number] {
  const a = -Math.PI / 2 + (rand(k + 11) - 0.5) * Math.PI * 0.55;
  const e = 0.06 + rand(k + 13) * 0.42;
  const r = 80;
  return [Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r];
}

// ───────────── Asr: rain that thins, ripples that calm ─────────────
/** Weather over the path: rain, snow or blown sand. It thins with every dhikr and is gone before the end. */
export function Weather({ kind, pRef, hopRef }: { kind: 'rain' | 'snow' | 'sand'; pRef: React.RefObject<number>; hopRef: React.RefObject<Hop> }) {
  const N = kind === 'sand' ? 260 : 420;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 6);
    for (let k = 0; k < N; k++) {
      const x = (rand(k + 500) - 0.5) * 30;
      const y = kind === 'sand' ? rand(k + 501) * 4 : rand(k + 501) * 14;
      const z = -rand(k + 502) * 40 + 6;
      const d = kind === 'rain' ? [0.12, 0.9, 0] : kind === 'snow' ? [0.03, 0.08, 0] : [0.9, 0.04, 0];
      pos.set([x, y, z, x + d[0], y + d[1], z + d[2]], k * 6);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [N, kind]);
  const lines = useRef<THREE.LineSegments>(null);
  useFrame(({ clock }, dt) => {
    const L = lines.current;
    if (!L) return;
    const arr = (L.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array;
    const t = clock.elapsedTime;
    for (let k = 0; k < N; k++) {
      const o = k * 6;
      if (kind === 'sand') {
        const v = (9 + (k % 5)) * dt;
        arr[o] += v;
        arr[o + 3] += v;
        if (arr[o] > 15) {
          arr[o] -= 30;
          arr[o + 3] -= 30;
        }
      } else {
        const v = (kind === 'rain' ? 18 + (k % 7) : 1.6 + (k % 5) * 0.25) * dt;
        const sway = kind === 'snow' ? Math.sin(t * 1.3 + k) * 0.4 * dt : 0;
        arr[o + 1] -= v;
        arr[o + 4] -= v;
        arr[o] += sway;
        arr[o + 3] += sway;
        if (arr[o + 1] < -1) {
          arr[o + 1] += 15;
          arr[o + 4] += 15;
        }
      }
    }
    (L.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    const p = pRef.current ?? 0;
    L.geometry.setDrawRange(0, Math.floor(N * 2 * (1 - smooth(0.05, 0.8, p))));
    L.position.copy(at(hopRef.current));
    (L.material as THREE.LineBasicMaterial).opacity = (kind === 'snow' ? 0.9 : kind === 'sand' ? 0.35 : 0.45) * (1 - smooth(0.6, 0.85, p));
  });
  const color = kind === 'rain' ? '#a9bccf' : kind === 'snow' ? '#ffffff' : '#e0c08a';
  return (
    <lineSegments ref={lines} geometry={geo} frustumCulled={false}>
      <lineBasicMaterial color={color} transparent opacity={0.45} />
    </lineSegments>
  );
}

/** A calm ring spreads across the water from every boat you land on. */
export function Ripples({ theme, total, hopRef }: SceneProps) {
  const R = 5;
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const born = useRef<{ x: number; y: number; z: number; age: number }[]>(Array.from({ length: R }, () => ({ x: 0, y: 0, z: 0, age: 9 })));
  const last = useRef(0);
  const geo = useMemo(() => new THREE.RingGeometry(0.9, 1.05, 40).rotateX(-Math.PI / 2), []);
  useFrame((_, dt) => {
    const h = hopRef.current;
    if (!h) return;
    if (h.count > 0 && h.count !== last.current && h.age >= HOP_TIME * 0.92) {
      last.current = h.count;
      const p = pathPos(theme, h.count);
      born.current[h.count % R] = { x: p.x, y: p.y - 0.55 + platformBob(theme, h.count, h.time, h.count / total) * 0.3, z: p.z, age: 0 };
    }
    born.current.forEach((b, k) => {
      b.age += dt;
      const m = rings.current[k];
      if (!m) return;
      const u = Math.min(1, b.age / 2.2);
      m.visible = u < 1;
      m.position.set(b.x, b.y, b.z);
      m.scale.setScalar(1 + u * 5);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - u);
    });
  });
  return (
    <>
      {Array.from({ length: R }, (_, k) => (
        <mesh
          key={k}
          ref={(m) => {
            rings.current[k] = m;
          }}
          geometry={geo}
          visible={false}>
          <meshBasicMaterial color="#e9fbff" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

// ───────────── Dhuhr: a bird takes off from the next ledge on every step ─────────────
export function Birds({ theme, hopRef }: SceneProps) {
  const B = 6;
  const groups = useRef<(THREE.Group | null)[]>([]);
  const flock = useRef(Array.from({ length: B }, () => ({ x: 0, y: 0, z: 0, age: 9, dir: 1, seed: 0 })));
  const last = useRef(0);
  const wing = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, -0.12, 0, 0, 0.12, 0.45, 0.02, 0]), 3));
    g.computeVertexNormals();
    return g;
  }, []);
  useFrame((_, dt) => {
    const h = hopRef.current;
    if (!h) return;
    if (h.count > 0 && h.count !== last.current && h.age >= HOP_TIME * 0.6) {
      last.current = h.count;
      const p = pathPos(theme, h.count + 1);
      flock.current[h.count % B] = { x: p.x, y: p.y + 0.3, z: p.z, age: 0, dir: h.count % 2 === 0 ? -1 : 1, seed: h.count };
    }
    flock.current.forEach((b, k) => {
      b.age += dt;
      const g = groups.current[k];
      if (!g) return;
      const u = b.age;
      g.visible = u < 3;
      // a startled hop, then a climbing glide out over the valley
      g.position.set(b.x + b.dir * (u * 3.5 + u * u * 1.2), b.y + u * 2.4 + Math.sin(u * 3) * 0.2, b.z - u * 2);
      g.rotation.set(0, b.dir > 0 ? -0.9 : 0.9 + Math.PI, 0);
      const flap = Math.sin(u * 22 + b.seed) * 0.9;
      const [l, r] = g.children;
      if (l) l.rotation.z = flap;
      if (r) r.rotation.z = -flap;
    });
  });
  return (
    <>
      {Array.from({ length: B }, (_, k) => (
        <group
          key={k}
          ref={(g) => {
            groups.current[k] = g;
          }}
          visible={false}
          scale={0.9}>
          <mesh geometry={wing}>
            <meshStandardMaterial color="#f4f1ea" side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={wing} scale={[-1, 1, 1]}>
            <meshStandardMaterial color="#f4f1ea" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </>
  );
}
