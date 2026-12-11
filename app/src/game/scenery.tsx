/* eslint-disable react/no-unknown-property -- three.js JSX intrinsics (react-three-fiber) */
import { useFrame } from '@react-three/fiber/native';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { starPos } from './effects';
import { FINALE_TIME, HOP_TIME, LANTERN_LEAD, LANTERN_SIDE, pathPos, popIn, rand, smooth, STEP, type SceneProps } from './shared';

// ───────────── the ground: lava, storm sea, cloud abyss, dusk plain, night ─────────────
const SURFACE_MODE = { lava: 0, sea: 1, abyss: 2, dusk: 3, night: 4, desert: 5, river: 6, ice: 7 } as const;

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
      // dark crust plates floating on flowing molten rock
      vec2 flow = vec2(fbm(p * 0.18 + vec2(0.0, uTime * 0.05)), fbm(p * 0.18 + vec2(5.2, -uTime * 0.04)));
      vec2 q = p * 0.36 + flow * 1.4;
      float c = cracks(q);
      float seam = 1.0 - smoothstep(0.0, 0.17, c);
      float core = 1.0 - smoothstep(0.0, 0.06, c);
      float halo = 1.0 - smoothstep(0.0, 0.42, c);
      float river = smoothstep(0.52, 0.68, fbm(p * 0.07 + flow * 0.6 + vec2(0.0, uTime * 0.02)));
      float flick = 0.8 + 0.2 * sin(uTime * 2.3 + fbm(p * 0.4 + uTime * 0.3) * 8.0);
      float heat = clamp(max(seam, river) * flick, 0.0, 1.0);
      vec3 crust = uA * (0.65 + 0.7 * fbm(p * 1.4)) + vec3(0.32, 0.06, 0.0) * halo * flick;
      vec3 molten = mix(vec3(0.78, 0.13, 0.01), vec3(1.0, 0.55, 0.08), heat);
      molten = mix(molten, vec3(1.0, 0.86, 0.45), max(core, river * smoothstep(0.6, 0.9, fbm(p * 0.5 - uTime * 0.15))) * 0.85);
      hz = mix(crust, molten, heat);
    } else if (uMode < 1.5) {
      float w = fbm(p * 0.22 + vec2(uTime * 0.12, uTime * 0.07));
      float crest = smoothstep(0.62, 0.8, fbm(p * 0.55 - uTime * 0.18)) * (1.0 - uP);
      hz = mix(uA, uB, w) + vec3(crest * 0.55);
    } else if (uMode < 2.5) {
      hz = mix(uA, uB, fbm(p * 0.09 + uTime * 0.025));
    } else if (uMode < 3.5) {
      hz = mix(uA, uB, fbm(p * 0.35));
    } else if (uMode > 4.5 && uMode < 5.5) {
      // dunes: broad swells with wind ripples, sand drifting across them
      float dune = fbm(p * 0.045);
      float rip = sin(dot(p, vec2(0.8, 0.6)) * 3.2 + fbm(p * 0.3) * 6.0) * 0.5 + 0.5;
      float drift = smoothstep(0.55, 0.85, fbm(p * 0.6 + vec2(uTime * 0.6, 0.0))) * (1.0 - uP);
      hz = mix(uA, uB, dune * 0.85 + 0.15) * (0.9 + 0.14 * rip) + vec3(0.12, 0.1, 0.06) * drift;
    } else if (uMode > 5.5 && uMode < 6.5) {
      // a river flowing towards you: dark water, pale streaks, slower as it calms
      float sp = 1.0 - uP * 0.6;
      float w = fbm(p * 0.22 + vec2(0.0, uTime * 0.35 * sp));
      float streak = smoothstep(0.58, 0.82, fbm(vec2(p.x * 0.7, p.y * 0.09 + uTime * 0.7 * sp)));
      hz = mix(uA, uB, w) + vec3(0.22, 0.26, 0.26) * streak * (1.0 - uP * 0.5);
    } else if (uMode > 6.5) {
      // ice floes on black water, thawing as you go
      float c = cracks(p * 0.21 + vec2(0.0, uTime * 0.012));
      float ice = smoothstep(0.05, 0.13 + uP * 0.2, c);
      vec3 floe = uB * (0.86 + 0.24 * fbm(p * 0.8));
      hz = mix(uA + vec3(0.02, 0.04, 0.06) * fbm(p * 0.3 + uTime * 0.05), floe, ice);
    } else {
      // a slow sea of cloud far below the night path
      float c = fbm(p * 0.05 + vec2(uTime * 0.01, 0.0));
      hz = mix(uA, uB, smoothstep(0.35, 0.75, c)) + vec3(0.05, 0.07, 0.14) * smoothstep(0.6, 0.85, c);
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

export function Surface({ theme, pRef, hopRef }: SceneProps) {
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
    () => new THREE.PlaneGeometry(240, 240, theme.surface === 'sea' ? 90 : 1, theme.surface === 'sea' ? 90 : 1).rotateX(-Math.PI / 2),
    [theme],
  );
  const fogFrom = useMemo(() => new THREE.Color(theme.fogFrom), [theme]);
  const fogTo = useMemo(() => new THREE.Color(theme.fogTo), [theme]);

  useFrame(({ clock }) => {
    const m = mesh.current;
    const u = mat.current?.uniforms;
    const h = hopRef.current;
    if (!m || !u || !h) return;
    const p = pRef.current ?? 0;
    const f = smooth(0, 1, h.fin / FINALE_TIME);
    u.uTime.value = clock.elapsedTime;
    u.uP.value = p;
    (u.uFog.value as THREE.Color).copy(fogFrom).lerp(fogTo, smooth(0.2, 1, p));
    u.uFogNear.value = 18 + 40 * f;
    u.uFogFar.value = 70 + 110 * f;
    const at = pathPos(theme, h.count);
    const below = theme.rise > 0 ? 7 : theme.surface === 'night' ? 6 : theme.surface === 'sea' || theme.surface === 'river' || theme.surface === 'ice' ? 0.5 : 0.75;
    m.position.set(at.x, at.y - below, at.z - 40);
  });

  return (
    <mesh ref={mesh} geometry={geo}>
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} />
    </mesh>
  );
}

// ───────────── canyon spires ─────────────
export function Spires({ theme, total, pRef }: SceneProps) {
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
      const x = side * (4.6 + rand(k + 61) * 9);
      const h = 5 + rand(k + 62) * 14;
      const w = 1 + rand(k + 63) * 1.8;
      q.setFromEuler(new THREE.Euler((rand(k + 64) - 0.5) * 0.15, rand(k + 65) * Math.PI, (rand(k + 66) - 0.5) * 0.2));
      mat.compose(new THREE.Vector3(x, i * theme.rise + h / 2 - (theme.rise > 0 ? 6 : 1.5), -i * STEP), q, new THREE.Vector3(w, h, w));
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

// ───────────── trees growing along the way as the land heals ─────────────
export function Trees({ theme, total, pRef }: SceneProps) {
  const N = 90;
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(
    () =>
      Array.from({ length: N }, (_, k) => {
        const i = rand(k + 1) * (total + 12);
        const side = k % 2 === 0 ? -1 : 1;
        return { x: side * (3.5 + rand(k + 2) * 14), y: i * theme.rise, z: -i * STEP, s: 0.8 + rand(k + 4) * 0.9, th: 0.5 + rand(k + 7) * 0.42 };
      }),
    [total, theme],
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
export function Meadow({ theme, total, pRef }: SceneProps) {
  const g = useRef<THREE.Group>(null);
  const end = pathPos(theme, total);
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

export function Island({ total, pRef }: SceneProps) {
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

// ───────────── Maghrib: a lantern beside every tile, lit as you land ─────────────
export function Lanterns({ theme, count, total, hopRef }: SceneProps) {
  const from = Math.max(0, count - 4);
  const to = Math.min(total + 1, count + 16);
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = group.current;
    const h = hopRef.current;
    if (!g || !h) return;
    const since = h.age - HOP_TIME;
    g.children.forEach((c, k) => {
      const i = from + k;
      const head = c.children[1] as THREE.Mesh | undefined;
      if (!head) return;
      const lc = h.count + LANTERN_LEAD;
      const lit = h.count >= 1 && (i < lc || (i === lc && since >= 0));
      const m = head.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = lit ? 2.4 : 0;
      m.color.set(lit ? '#ffcf6b' : '#3a2a20');
      head.scale.setScalar(i === lc && since >= 0 ? popIn(since / 0.35) : 1);
    });
  });
  const items = [];
  for (let i = from; i < to; i++) {
    const p = pathPos(theme, i);
    const side = i % 2 === 0 ? -1 : 1;
    items.push(
      <group key={i} position={[p.x + side * LANTERN_SIDE, 0, p.z]}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 2.2, 5]} />
          <meshStandardMaterial color="#2b1d14" />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color="#3a2a20" emissive="#ffb347" emissiveIntensity={0} />
        </mesh>
      </group>,
    );
  }
  return <group ref={group}>{items}</group>;
}

// ───────────── Isha: each salawat lights a star ─────────────
export function Stars({ total, pRef, hopRef }: SceneProps) {
  const geo = useMemo(() => {
    const pos = new Float32Array(total * 3);
    for (let k = 0; k < total; k++) pos.set(starPos(k), k * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setDrawRange(0, 0);
    return g;
  }, [total]);
  // a faint field of distant stars, so the sky is never empty
  const field = useMemo(() => {
    const pos = new Float32Array(260 * 3);
    for (let k = 0; k < 260; k++) {
      const a = rand(k + 501) * Math.PI * 2;
      const e = 0.03 + rand(k + 502) * 1.2;
      pos.set([Math.cos(a) * Math.cos(e) * 90, Math.sin(e) * 90, Math.sin(a) * Math.cos(e) * 90], k * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const pts = useRef<THREE.Points>(null);
  const moon = useRef<THREE.Mesh>(null);
  const sky = useRef<THREE.Group>(null);
  useFrame(() => {
    const h = hopRef.current;
    if (!h) return;
    // a star appears when the spark that flew up from you reaches it
    const arriving = h.age < HOP_TIME + 1.0 ? 1 : 0;
    pts.current?.geometry.setDrawRange(0, Math.max(0, h.count - arriving));
    if (moon.current) moon.current.scale.setScalar(smooth(0.9, 1, pRef.current ?? 0) * 4 + 0.001);
    if (sky.current) sky.current.position.set(h.pos[0], 0, h.pos[2]);
  });
  return (
    <group ref={sky}>
      <points ref={pts} geometry={geo}>
        <pointsMaterial color="#fff6d8" size={9} sizeAttenuation={false} fog={false} />
      </points>
      <points geometry={field}>
        <pointsMaterial color="#9fb0e8" size={2.5} sizeAttenuation={false} fog={false} transparent opacity={0.7} />
      </points>
      <mesh ref={moon} position={[-22, 17, -75]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#fff3c4" fog={false} />
      </mesh>
    </group>
  );
}

// ───────────── Dhuhr: peaks around the climb, and a sun that rises over the summit ─────────────
export function Summit({ theme, total, pRef }: SceneProps) {
  const rise = theme.rise;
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

