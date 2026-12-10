/* eslint-disable react/no-unknown-property -- three.js JSX intrinsics (react-three-fiber) */
import { Canvas, useFrame, useThree } from '@react-three/fiber/native';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Theme } from '@/content/waqtGames';

export const STEP = 3.2;
const EYE = 1.6;
const HOP_TIME = 0.34;
/** seconds after the last dhikr before the camera lifts into the aerial view */
const FINALE_DELAY = 0.6;
const FINALE_TIME = 2.6;

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** A gently winding path of stones. */
const platformPos = (i: number, rise: number) =>
  new THREE.Vector3(Math.sin(i * 0.42) * 1.3 + (rand(i + 40) - 0.5) * 0.5, i * rise, -i * STEP);

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Hop = { t: number; count: number; fin: number };

// ───────────────────────── Surface shader ─────────────────────────
const SURFACE_MODE = { lava: 0, sea: 1, abyss: 2, dusk: 3, night: 4 } as const;

const vert = /* glsl */ `
  uniform float uTime; uniform float uP; uniform float uMode;
  varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    if (uMode > 0.5 && uMode < 1.5) {
      float calm = 1.0 - uP * 0.92;
      w.y += (sin(w.x * 0.35 + uTime * 1.6) + cos(w.z * 0.28 + uTime * 1.3)) * 0.32 * calm;
    }
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const frag = /* glsl */ `
  uniform float uTime; uniform float uP; uniform float uMode;
  uniform vec3 uA; uniform vec3 uB; uniform vec3 uPeace; uniform vec3 uFog;
  uniform float uFogNear; uniform float uFogFar;
  varying vec3 vW;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
  float cracks(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); float d1 = 8.0; float d2 = 8.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y)); vec2 r = g + hash2(i + g) - f; float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
    }
    return sqrt(d2) - sqrt(d1);
  }

  void main() {
    vec2 p = vW.xz;
    vec3 hz;
    if (uMode < 0.5) {
      // dark crust plates with glowing molten seams, like cooling lava
      float c = cracks(p * 0.42);
      float seam = 1.0 - smoothstep(0.0, 0.09, c);
      float halo = 1.0 - smoothstep(0.0, 0.32, c);
      float pulse = 0.75 + 0.25 * sin(uTime * 1.6 + fbm(p * 0.25) * 7.0);
      vec3 hot = mix(uB, vec3(1.0, 0.85, 0.35), seam * 0.6);
      hz = mix(uA, hot, seam * pulse) + uB * 0.35 * halo * pulse;
      hz += uB * 0.12 * fbm(p * 0.6 + uTime * 0.06);
    } else if (uMode < 1.5) {
      float w = fbm(p * 0.22 + vec2(uTime * 0.12, uTime * 0.07));
      float crest = smoothstep(0.62, 0.8, fbm(p * 0.55 - uTime * 0.18)) * (1.0 - uP);
      hz = mix(uA, uB, w) + vec3(crest * 0.55);
    } else if (uMode < 2.5) {
      hz = mix(uA, uB, fbm(p * 0.09 + uTime * 0.025));
    } else {
      hz = mix(uA, uB, fbm(p * 0.35));
    }
    // peace spreads from the far end of the path back towards the walker
    float t = smoothstep(0.55, 1.0, uP);
    float edge = fbm(p * 0.12) * 0.75 + 0.15;
    float grow = smoothstep(edge - 0.08, edge + 0.08, t * 1.05);
    vec3 peace = uPeace * (0.82 + 0.36 * fbm(p * 1.3));
    if (uMode > 0.5 && uMode < 1.5) peace += vec3(0.25) * smoothstep(0.78, 0.9, noise(p * 2.0 + uTime));
    vec3 col = mix(hz, peace, grow);
    float d = distance(vW, cameraPosition);
    col = mix(col, uFog, smoothstep(uFogNear, uFogFar, d));
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Surface({ theme, pRef, hopRef }: { theme: Theme; pRef: React.RefObject<number>; hopRef: React.RefObject<Hop> }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uP: { value: 0 },
      uMode: { value: SURFACE_MODE[theme.surface] },
      uA: { value: new THREE.Color(theme.hazardA) },
      uB: { value: new THREE.Color(theme.hazardB) },
      uPeace: { value: new THREE.Color(theme.peace) },
      uFog: { value: new THREE.Color(theme.fogFrom) },
      uFogNear: { value: 18 },
      uFogFar: { value: 70 },
    }),
    [theme],
  );
  const geo = useMemo(
    () => new THREE.PlaneGeometry(220, 220, theme.surface === 'sea' ? 90 : 1, theme.surface === 'sea' ? 90 : 1).rotateX(-Math.PI / 2),
    [theme],
  );
  const fogFrom = useMemo(() => new THREE.Color(theme.fogFrom), [theme]);
  const fogTo = useMemo(() => new THREE.Color(theme.fogTo), [theme]);

  useFrame(({ clock }) => {
    const m = mesh.current;
    const u = mat.current?.uniforms;
    if (!m || !u) return;
    const p = pRef.current ?? 0;
    const f = smooth(0, 1, (hopRef.current?.fin ?? 0) / FINALE_TIME);
    u.uTime.value = clock.elapsedTime;
    u.uP.value = p;
    (u.uFog.value as THREE.Color).copy(fogFrom).lerp(fogTo, smooth(0.2, 1, p));
    u.uFogNear.value = 18 + 40 * f;
    u.uFogFar.value = 70 + 110 * f;
    // the ground follows the walker (not the camera) so the aerial view still sees it below
    const h = hopRef.current;
    const at = platformPos(h?.count ?? 0, theme.rise);
    const below = theme.rise > 0 ? 7 : 0.75;
    m.position.set(at.x, at.y - below, at.z - 40);
  });

  return (
    <mesh ref={mesh} geometry={geo}>
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} />
    </mesh>
  );
}

// ───────────────────────── Stones ─────────────────────────
/** Streaky grey rock: patched into the standard material so it still gets proper lighting. */
const ROCK_GLSL = /* glsl */ `
  varying vec3 vRockP;
  float rh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float rn(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(rh(i), rh(i + vec2(1.0, 0.0)), u.x), mix(rh(i + vec2(0.0, 1.0)), rh(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float rf(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * rn(p); p *= 2.1; a *= 0.5; } return v; }
`;
function rockify(mat: THREE.MeshStandardMaterial) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRockP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRockP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + ROCK_GLSL)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 rp = vRockP.xz + vRockP.y * 0.7;
        float warp = rf(rp * 0.9) * 2.2;
        float streak = rf(vec2(rp.x * 0.8 + warp, rp.y * 5.5 + warp * 0.6));
        float grit = rn(rp * 22.0);
        diffuseColor.rgb *= 0.5 + 0.8 * streak + 0.12 * grit;`,
      );
  };
  return mat;
}

function Stones({ theme, count, total, pRef }: { theme: Theme; count: number; total: number; pRef: React.RefObject<number> }) {
  const sea = theme.surface === 'sea';
  const topGeo = useMemo(
    () => (sea ? new THREE.BoxGeometry(2.6, 0.32, 2.1) : new THREE.CylinderGeometry(1.5, 1.42, 0.34, 9)),
    [sea],
  );
  const baseGeo = useMemo(
    () => (sea ? new THREE.BoxGeometry(2.4, 0.3, 1.9) : new THREE.CylinderGeometry(1.4, 0.95, 0.75, 9)),
    [sea],
  );
  const topMat = useMemo(
    () =>
      rockify(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(theme.stone),
          flatShading: true,
          roughness: 0.92,
        }),
      ),
    [theme],
  );
  const baseMat = useMemo(
    () =>
      rockify(new THREE.MeshStandardMaterial({ color: new THREE.Color(theme.stone).lerp(new THREE.Color('#3a2a22'), 0.5), flatShading: true, roughness: 1 })),
    [theme],
  );
  const group = useRef<THREE.Group>(null);
  const from = Math.max(0, count - 3);
  const to = Math.min(total, count + 18);
  const idx = [];
  for (let i = from; i <= to; i++) idx.push(i);

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const p = pRef.current ?? 0;
    const sink = smooth(0.85, 1, p) * 0.45;
    g.children.forEach((c, k) => {
      const i = from + k;
      const base = platformPos(i, theme.rise);
      const bob = sea ? Math.sin(clock.elapsedTime * 1.4 + i) * 0.08 * (1 - p) : 0;
      // the stone you land on dips a touch, like the video
      const press = i === count ? 0.05 : 0;
      c.position.set(base.x, base.y - 0.17 - sink + bob - press, base.z);
    });
  });

  return (
    <group ref={group}>
      {idx.map((i) => (
        <group
          key={i}
          rotation={[(rand(i + 9) - 0.5) * 0.06, rand(i) * Math.PI, (rand(i + 19) - 0.5) * 0.06]}
          scale={[1.05 + rand(i + 3) * 0.35, 1, 0.85 + rand(i + 5) * 0.25]}>
          <mesh geometry={topGeo} material={topMat} />
          <mesh geometry={baseGeo} material={baseMat} position={[0, -0.52, 0]} />
        </group>
      ))}
    </group>
  );
}

// ───────────────────────── The walker's own feet ─────────────────────────
function Feet({ hopRef }: { hopRef: React.RefObject<Hop> }) {
  const { camera } = useThree();
  const g = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const root = g.current;
    const h = hopRef.current;
    if (!root || !h || !left.current || !right.current) return;
    root.position.copy(camera.position);
    root.quaternion.copy(camera.quaternion);
    root.visible = h.fin < 0.25;
    const air = Math.sin(Math.PI * Math.min(1, h.t)); // 0 on stone, 1 mid-jump
    const lead = h.count % 2 === 0 ? left.current : right.current;
    const trail = lead === left.current ? right.current : left.current;
    const idle = Math.sin(clock.elapsedTime * 2.2) * 0.008 * (1 - air);
    // the leading foot swings forward and up out of sight, the other tucks under
    lead.position.set(lead.userData.x, -0.5 + air * 0.16 + idle, -1.05 - air * 0.28);
    lead.rotation.set(-0.15 - air * 0.5, 0, 0);
    trail.position.set(trail.userData.x, -0.53 - air * 0.12 + idle, -1.0 + air * 0.12);
    trail.rotation.set(-0.15 + air * 0.35, 0, 0);
  });

  const foot = (x: number, ref: React.RefObject<THREE.Group | null>) => (
    <group ref={ref} userData={{ x }} position={[x, -0.5, -1.05]} scale={0.8}>
      {/* leg rising out of frame */}
      <mesh position={[0, -0.18, 0.3]} rotation={[0.95, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.62, 8]} />
        <meshStandardMaterial color="#2a2e33" roughness={1} />
      </mesh>
      {/* sneaker, lying flat and pointing forward */}
      <mesh position={[0, 0.02, -0.08]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.72]}>
        <capsuleGeometry args={[0.06, 0.17, 4, 10]} />
        <meshStandardMaterial color="#ecebe6" roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.02, -0.08]} rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 1.04, 0.4]}>
        <capsuleGeometry args={[0.06, 0.17, 4, 10]} />
        <meshStandardMaterial color="#9d9c96" roughness={0.9} />
      </mesh>
    </group>
  );

  return (
    <group ref={g}>
      {foot(-0.11, left)}
      {foot(0.11, right)}
    </group>
  );
}

// ───────────────────────── Scenery ─────────────────────────
/** Tall rock spires lining the canyon on both sides. */
function Spires({ theme, total, pRef }: { theme: Theme; total: number; pRef: React.RefObject<number> }) {
  const N = 110;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const color = useMemo(() => new THREE.Color(theme.walls), [theme]);
  const green = useMemo(() => new THREE.Color(theme.walls).lerp(new THREE.Color(theme.peace), 0.45), [theme]);
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const mat = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let k = 0; k < N; k++) {
      const i = (k / N) * (total + 14) - 4 + rand(k + 60) * 2;
      const side = k % 2 === 0 ? -1 : 1;
      const x = side * (4.2 + rand(k + 61) * 9);
      const h = 5 + rand(k + 62) * 14;
      const w = 1 + rand(k + 63) * 1.8;
      q.setFromEuler(new THREE.Euler((rand(k + 64) - 0.5) * 0.15, rand(k + 65) * Math.PI, (rand(k + 66) - 0.5) * 0.2));
      mat.compose(new THREE.Vector3(x, i * theme.rise + h / 2 - 1.5, -i * STEP), q, new THREE.Vector3(w, h, w));
      m.setMatrixAt(k, mat);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [theme, total]);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (mat.current) mat.current.color.copy(color).lerp(green, smooth(0.6, 1, pRef.current ?? 0));
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, N]}>
      <cylinderGeometry args={[0.12, 0.55, 1, 5]} />
      <meshStandardMaterial ref={mat} color={theme.walls} flatShading roughness={0.9} />
    </instancedMesh>
  );
}

/** Embers rising from lava, or fireflies at dusk. Drawn around the walker. */
function Particles({ kind, pRef, hopRef, rise }: { kind: 'embers' | 'fireflies'; pRef: React.RefObject<number>; hopRef: React.RefObject<Hop>; rise: number }) {
  const N = 140;
  const { geo, speed } = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const sp = new Float32Array(N);
    for (let k = 0; k < N; k++) {
      pos[k * 3] = (rand(k + 80) - 0.5) * 26;
      pos[k * 3 + 1] = rand(k + 81) * 9 - 1;
      pos[k * 3 + 2] = -rand(k + 82) * 34 + 3;
      sp[k] = 0.6 + rand(k + 83) * 1.6;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo: g, speed: sp };
  }, []);
  const pts = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  useFrame(({ clock }, dt) => {
    const a = geo.getAttribute('position') as THREE.BufferAttribute;
    const arr = a.array as Float32Array;
    const t = clock.elapsedTime;
    for (let k = 0; k < N; k++) {
      if (kind === 'embers') {
        arr[k * 3 + 1] += speed[k] * dt;
        arr[k * 3] += Math.sin(t * 1.3 + k) * dt * 0.4;
        if (arr[k * 3 + 1] > 8) arr[k * 3 + 1] = -0.5;
      } else {
        arr[k * 3 + 1] = 0.5 + (rand(k + 81) * 3) + Math.sin(t * 0.7 * speed[k] + k) * 0.4;
        arr[k * 3] += Math.cos(t * 0.5 + k) * dt * 0.3;
      }
    }
    a.needsUpdate = true;
    const h = hopRef.current;
    const at = platformPos(h?.count ?? 0, rise);
    if (pts.current) pts.current.position.set(at.x, at.y, at.z);
    if (mat.current) {
      const p = pRef.current ?? 0;
      mat.current.opacity = kind === 'embers' ? 0.9 * (1 - smooth(0.6, 0.95, p)) : 0.25 + 0.7 * smooth(0.2, 1, p);
    }
  });
  return (
    <points ref={pts} geometry={geo}>
      <pointsMaterial
        ref={mat}
        color={kind === 'embers' ? '#ffb04a' : '#fff1a8'}
        size={kind === 'embers' ? 0.13 : 0.16}
        sizeAttenuation
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function Trees({ total, pRef, rise }: { total: number; pRef: React.RefObject<number>; rise: number }) {
  const N = 90;
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(
    () =>
      Array.from({ length: N }, (_, k) => {
        const i = rand(k + 1) * (total + 12);
        const side = k % 2 === 0 ? -1 : 1;
        return {
          x: side * (3.5 + rand(k + 2) * 14),
          y: i * rise,
          z: -i * STEP,
          s: 0.8 + rand(k + 4) * 0.9,
          th: 0.5 + rand(k + 7) * 0.42,
        };
      }),
    [total, rise],
  );
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  useFrame(() => {
    const p = pRef.current ?? 0;
    if (!trunks.current || !crowns.current) return;
    data.forEach((d, k) => {
      const g = smooth(d.th, d.th + 0.08, p) * d.s;
      m.compose(new THREE.Vector3(d.x, d.y - 0.6 + 0.6 * g, d.z), q, new THREE.Vector3(g, g, g));
      trunks.current!.setMatrixAt(k, m);
      m.compose(new THREE.Vector3(d.x, d.y - 0.6 + 2.1 * g, d.z), q, new THREE.Vector3(g, g, g));
      crowns.current!.setMatrixAt(k, m);
    });
    trunks.current.instanceMatrix.needsUpdate = true;
    crowns.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={trunks} args={[undefined, undefined, N]}>
        <cylinderGeometry args={[0.16, 0.22, 1.3, 6]} />
        <meshStandardMaterial color="#6b4a2e" flatShading />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, N]}>
        <icosahedronGeometry args={[1.15, 0]} />
        <meshStandardMaterial color="#4f8f3a" flatShading />
      </instancedMesh>
    </>
  );
}

/** The green land waiting at the end of the path: it rises into view as you near it. */
function Meadow({ theme, total, pRef }: { theme: Theme; total: number; pRef: React.RefObject<number> }) {
  const g = useRef<THREE.Group>(null);
  const end = platformPos(total, theme.rise);
  const z = end.z - 15;
  useFrame(() => {
    if (g.current) g.current.position.y = end.y - 9 + 9 * smooth(0.5, 0.9, pRef.current ?? 0);
  });
  const trees = useMemo(
    () => Array.from({ length: 16 }, (_, k) => ({ a: rand(k + 90) * Math.PI * 2, r: 4 + rand(k + 91) * 9, s: 0.8 + rand(k + 92) * 0.8 })),
    [],
  );
  return (
    <group ref={g} position={[end.x, end.y - 9, z]}>
      <mesh position={[0, -2.2, 0]}>
        <cylinderGeometry args={[15, 11, 4, 12]} />
        <meshStandardMaterial color="#7a5a3e" flatShading />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[15.2, 15, 0.5, 12]} />
        <meshStandardMaterial color={theme.peace} flatShading />
      </mesh>
      {/* a little stream */}
      <mesh position={[2, 0.22, 2]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <planeGeometry args={[1.3, 26]} />
        <meshStandardMaterial color="#6fc3d8" emissive="#2a6f84" emissiveIntensity={0.4} />
      </mesh>
      {trees.map((t, k) => (
        <group key={k} position={[Math.cos(t.a) * t.r, 0, Math.sin(t.a) * t.r]} scale={t.s}>
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.18, 0.26, 2.2, 6]} />
            <meshStandardMaterial color="#6b4a2e" flatShading />
          </mesh>
          <mesh position={[0, 2.8, 0]} scale={[1.5, 1.1, 1.5]}>
            <icosahedronGeometry args={[1.2, 0]} />
            <meshStandardMaterial color={k % 3 === 0 ? '#5d9a3f' : '#4a8a3a'} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Island({ total, pRef }: { total: number; pRef: React.RefObject<number> }) {
  const g = useRef<THREE.Group>(null);
  const z = -(total + 6) * STEP;
  useFrame(() => {
    if (g.current) g.current.position.y = -7 + 7 * smooth(0.45, 0.95, pRef.current ?? 0);
  });
  return (
    <group ref={g} position={[0, -7, z]}>
      <mesh scale={[14, 3, 10]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#e2cf98" flatShading />
      </mesh>
      <mesh position={[0, 1.2, 0]} scale={[10, 2.4, 7]}>
        <sphereGeometry args={[1, 10, 6]} />
        <meshStandardMaterial color="#5c9a48" flatShading />
      </mesh>
      {[-5, -2, 2.5, 5.5].map((x, k) => (
        <group key={k} position={[x, 3, (k % 2) * 2 - 1]}>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.15, 0.22, 3, 5]} />
            <meshStandardMaterial color="#7a5636" flatShading />
          </mesh>
          <mesh position={[0, 3.2, 0]} scale={[1.8, 0.5, 1.8]}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#3f8a3a" flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Lanterns({ count, total }: { count: number; total: number }) {
  const from = Math.max(0, count - 4);
  const to = Math.min(total, count + 14);
  const items = [];
  for (let i = from; i < to; i++) {
    const p = platformPos(i, 0);
    const side = i % 2 === 0 ? -1 : 1;
    const lit = i < count;
    items.push(
      <group key={i} position={[p.x + side * 2.3, 0, p.z]}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 2.2, 5]} />
          <meshStandardMaterial color="#2b1d14" />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color={lit ? '#ffcf6b' : '#3a2a20'} emissive={lit ? '#ffb347' : '#000000'} emissiveIntensity={lit ? 2.2 : 0} />
        </mesh>
      </group>,
    );
  }
  return <>{items}</>;
}

function Stars({ count, total, pRef }: { count: number; total: number; pRef: React.RefObject<number> }) {
  const geo = useMemo(() => {
    const pos = new Float32Array(total * 3);
    for (let k = 0; k < total; k++) {
      const a = rand(k + 11) * Math.PI * 2;
      const e = 0.15 + rand(k + 13) * 1.2;
      const r = 80;
      pos[k * 3] = Math.cos(a) * Math.cos(e) * r;
      pos[k * 3 + 1] = Math.sin(e) * r;
      pos[k * 3 + 2] = Math.sin(a) * Math.cos(e) * r - 20;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [total]);
  useEffect(() => {
    geo.setDrawRange(0, count);
  }, [geo, count]);
  const moon = useRef<THREE.Mesh>(null);
  const sky = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    if (moon.current) moon.current.scale.setScalar(smooth(0.9, 1, pRef.current ?? 0) * 4 + 0.001);
    if (sky.current) sky.current.position.set(camera.position.x, 0, camera.position.z);
  });
  return (
    <group ref={sky}>
      <points geometry={geo}>
        <pointsMaterial color="#fff6d8" size={1.6} sizeAttenuation fog={false} />
      </points>
      <mesh ref={moon} position={[-25, 40, -70]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#fff3c4" fog={false} />
      </mesh>
    </group>
  );
}

function Summit({ total, rise, pRef }: { total: number; rise: number; pRef: React.RefObject<number> }) {
  const peaks = useMemo(
    () =>
      Array.from({ length: 14 }, (_, k) => {
        const i = rand(k + 21) * total;
        const side = k % 2 === 0 ? -1 : 1;
        return { x: side * (12 + rand(k + 22) * 25), y: i * rise - 8, z: -i * STEP - 10, h: 14 + rand(k + 23) * 18 };
      }),
    [total, rise],
  );
  const sun = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (sun.current) sun.current.position.y = total * rise - 10 + smooth(0.6, 1, pRef.current ?? 0) * 40;
  });
  return (
    <>
      {peaks.map((p, k) => (
        <mesh key={k} position={[p.x, p.y + p.h / 2, p.z]}>
          <coneGeometry args={[p.h * 0.45, p.h, 6]} />
          <meshStandardMaterial color="#6e6a64" flatShading />
        </mesh>
      ))}
      <mesh ref={sun} position={[18, 0, -total * STEP - 60]}>
        <sphereGeometry args={[5, 16, 12]} />
        <meshBasicMaterial color="#fff1b8" fog={false} />
      </mesh>
    </>
  );
}

// ───────────────────────── Camera & atmosphere ─────────────────────────
function Rig({ theme, count, total, pRef, hopRef }: { theme: Theme; count: number; total: number; pRef: React.RefObject<number>; hopRef: React.RefObject<Hop> }) {
  const { camera } = useThree();
  const path = useRef({ from: platformPos(0, theme.rise), to: platformPos(0, theme.rise), last: 0 });
  const skyFrom = useMemo(() => new THREE.Color(theme.skyFrom), [theme]);
  const skyTo = useMemo(() => new THREE.Color(theme.skyTo), [theme]);
  const fogFrom = useMemo(() => new THREE.Color(theme.fogFrom), [theme]);
  const fogTo = useMemo(() => new THREE.Color(theme.fogTo), [theme]);
  const look = useMemo(() => new THREE.Vector3(), []);
  const eye = useMemo(() => new THREE.Vector3(), []);
  const air = useMemo(() => new THREE.Vector3(), []);
  const airLook = useMemo(() => new THREE.Vector3(), []);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sunL = useRef<THREE.DirectionalLight>(null);
  const glow = useRef<THREE.PointLight>(null);
  const bg = useRef<THREE.Color>(null);
  const fog = useRef<THREE.Fog>(null);

  useFrame(({ clock }, dt) => {
    const prev = hopRef.current!;
    const r = path.current;
    const h = { ...prev };
    if (count !== r.last) {
      r.from = r.from.clone().lerp(r.to, 1 - Math.pow(1 - Math.min(1, h.t), 3));
      r.to = platformPos(count, theme.rise);
      h.t = 0;
      r.last = count;
      h.count = count;
    }
    h.t = Math.min(1, h.t + dt / HOP_TIME);
    const e = 1 - Math.pow(1 - h.t, 3);
    const pos = r.from.clone().lerp(r.to, e);
    // jump arc, a small dip on landing, and a gentle breathing sway while standing
    const arc = Math.sin(Math.PI * h.t) * 0.55;
    const land = h.t > 0.85 && h.t < 1 ? -Math.sin(((h.t - 0.85) / 0.15) * Math.PI) * 0.09 : 0;
    const breathe = Math.sin(clock.elapsedTime * 2.2) * 0.012;
    eye.set(pos.x, pos.y + EYE + arc + land + breathe, pos.z);
    const ahead = platformPos(Math.min(count + 3, total + 3), theme.rise);
    look.set(pos.x * 0.45 + ahead.x * 0.55, pos.y + EYE - 3.1 + theme.rise * 3, ahead.z);

    // finale: lift up and back into an aerial view of the transformed land
    if (count >= total) h.fin += dt;
    hopRef.current = h;
    const f = smooth(0, 1, (h.fin - FINALE_DELAY) / FINALE_TIME);
    if (f > 0) {
      air.set(pos.x + 6, pos.y + 30, pos.z + 26);
      airLook.set(pos.x, pos.y - 2, pos.z - 22);
      eye.lerp(air, f);
      look.lerp(airLook, f);
    }
    camera.position.copy(eye);
    camera.lookAt(look);
    camera.rotateZ(Math.sin(Math.PI * h.t) * (count % 2 === 0 ? 0.018 : -0.018) * (1 - f));

    // smooth progress for all visual systems
    const target = count / total;
    pRef.current = (pRef.current ?? 0) + (target - (pRef.current ?? 0)) * Math.min(1, dt * 2.5);
    const p = pRef.current;
    const s = smooth(0.15, 1, p);
    bg.current?.copy(skyFrom).lerp(skyTo, s);
    if (fog.current) {
      fog.current.color.copy(fogFrom).lerp(fogTo, s);
      fog.current.near = 16 + 40 * f;
      fog.current.far = 70 + 110 * f;
    }
    if (hemi.current) hemi.current.intensity = 1.3 + 1.7 * s;
    if (sunL.current) sunL.current.intensity = 1.6 + 2.4 * s;
    if (glow.current) {
      glow.current.position.set(pos.x, pos.y - 0.2, pos.z - 5);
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
  const hopRef = useRef<Hop>({ t: 1, count: 0, fin: 0 });
  return (
    <Canvas camera={{ fov: 68, near: 0.05, far: 260, position: [0, EYE, 0] }} style={{ flex: 1 }}>
      <Rig theme={theme} count={count} total={total} pRef={pRef} hopRef={hopRef} />
      <Surface theme={theme} pRef={pRef} hopRef={hopRef} />
      <Spires theme={theme} total={total} pRef={pRef} />
      <Stones theme={theme} count={count} total={total} pRef={pRef} />
      {theme.particles !== 'none' && <Particles kind={theme.particles} pRef={pRef} hopRef={hopRef} rise={theme.rise} />}
      {theme.props === 'trees' && <Trees total={total} pRef={pRef} rise={theme.rise} />}
      {theme.props === 'island' ? <Island total={total} pRef={pRef} /> : <Meadow theme={theme} total={total} pRef={pRef} />}
      {theme.props === 'lanterns' && <Lanterns count={count} total={total} />}
      {theme.props === 'stars' && <Stars count={count} total={total} pRef={pRef} />}
      {theme.props === 'summit' && <Summit total={total} rise={theme.rise} pRef={pRef} />}
      <Feet hopRef={hopRef} />
    </Canvas>
  );
}
