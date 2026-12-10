/* eslint-disable react/no-unknown-property -- three.js JSX intrinsics (react-three-fiber) */
import { Canvas, useFrame, useThree } from '@react-three/fiber/native';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Theme } from '@/content/waqtGames';

export const STEP = 3.2;
const EYE = 1.55;
const HOP_TIME = 0.32;

const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const platformPos = (i: number, rise: number) =>
  new THREE.Vector3(Math.sin(i * 1.7) * 0.55, i * rise, -i * STEP);

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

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
      float c = cracks(p * 0.32);
      float glow = 1.0 - smoothstep(0.0, 0.13, c);
      float pulse = 0.7 + 0.3 * sin(uTime * 1.8 + fbm(p * 0.3) * 6.0);
      hz = mix(uA, uB, glow * pulse) + uB * 0.18 * fbm(p * 0.5 + uTime * 0.08);
    } else if (uMode < 1.5) {
      float w = fbm(p * 0.22 + vec2(uTime * 0.12, uTime * 0.07));
      float crest = smoothstep(0.62, 0.8, fbm(p * 0.55 - uTime * 0.18)) * (1.0 - uP);
      hz = mix(uA, uB, w) + vec3(crest * 0.55);
    } else if (uMode < 2.5) {
      hz = mix(uA, uB, fbm(p * 0.09 + uTime * 0.025));
    } else {
      hz = mix(uA, uB, fbm(p * 0.35));
    }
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

function Surface({ theme, pRef }: { theme: Theme; pRef: React.RefObject<number> }) {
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
  const geo = useMemo(() => new THREE.PlaneGeometry(160, 160, theme.surface === 'sea' ? 90 : 1, theme.surface === 'sea' ? 90 : 1).rotateX(-Math.PI / 2), [theme]);
  const fogFrom = useMemo(() => new THREE.Color(theme.fogFrom), [theme]);
  const fogTo = useMemo(() => new THREE.Color(theme.fogTo), [theme]);

  useFrame(({ camera, clock }) => {
    const m = mesh.current;
    const u = mat.current?.uniforms;
    if (!m || !u) return;
    const p = pRef.current ?? 0;
    u.uTime.value = clock.elapsedTime;
    u.uP.value = p;
    (u.uFog.value as THREE.Color).copy(fogFrom).lerp(fogTo, smooth(0.2, 1, p));
    const below = theme.rise > 0 ? 7 : 0.75;
    m.position.set(camera.position.x, camera.position.y - EYE - below, camera.position.z - 50);
  });

  return (
    <mesh ref={mesh} geometry={geo}>
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} />
    </mesh>
  );
}

// ───────────────────────── Stones ─────────────────────────
function Stones({ theme, count, total, pRef }: { theme: Theme; count: number; total: number; pRef: React.RefObject<number> }) {
  const geo = useMemo(() => {
    if (theme.surface === 'sea') return new THREE.BoxGeometry(2.2, 0.35, 1.9);
    return new THREE.CylinderGeometry(1.35, 1.1, 0.55, 8);
  }, [theme]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: theme.stone, flatShading: true, roughness: 0.95 }), [theme]);
  const group = useRef<THREE.Group>(null);
  const from = Math.max(0, count - 3);
  const to = Math.min(total, count + 16);
  const idx = [];
  for (let i = from; i <= to; i++) idx.push(i);

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const sink = smooth(0.85, 1, pRef.current ?? 0) * 0.45;
    g.children.forEach((c, k) => {
      const i = from + k;
      const base = platformPos(i, theme.rise);
      const bob = theme.surface === 'sea' ? Math.sin(clock.elapsedTime * 1.4 + i) * 0.08 * (1 - (pRef.current ?? 0)) : 0;
      c.position.set(base.x, base.y - 0.28 - sink + bob, base.z);
    });
  });

  return (
    <group ref={group}>
      {idx.map((i) => (
        <mesh
          key={i}
          geometry={geo}
          material={mat}
          rotation={[0, rand(i) * Math.PI, theme.surface === 'sea' ? 0 : (rand(i + 9) - 0.5) * 0.08]}
          scale={[0.9 + rand(i + 3) * 0.35, 1, 0.9 + rand(i + 5) * 0.35]}
        />
      ))}
    </group>
  );
}

// ───────────────────────── Props ─────────────────────────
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
      <group key={i} position={[p.x + side * 2.1, 0, p.z]}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 2.2, 5]} />
          <meshStandardMaterial color="#2b1d14" />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color={lit ? '#ffcf6b' : '#3a2a20'}
            emissive={lit ? '#ffb347' : '#000000'}
            emissiveIntensity={lit ? 2.2 : 0}
          />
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
function Rig({ theme, count, total, pRef }: { theme: Theme; count: number; total: number; pRef: React.RefObject<number> }) {
  const { camera } = useThree();
  const hop = useRef({ from: platformPos(0, theme.rise), to: platformPos(0, theme.rise), t: 1, last: 0 });
  const skyFrom = useMemo(() => new THREE.Color(theme.skyFrom), [theme]);
  const skyTo = useMemo(() => new THREE.Color(theme.skyTo), [theme]);
  const fogFrom = useMemo(() => new THREE.Color(theme.fogFrom), [theme]);
  const fogTo = useMemo(() => new THREE.Color(theme.fogTo), [theme]);
  const look = useMemo(() => new THREE.Vector3(), []);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sunL = useRef<THREE.DirectionalLight>(null);
  const glow = useRef<THREE.PointLight>(null);

  const bg = useRef<THREE.Color>(null);
  const fog = useRef<THREE.Fog>(null);

  useFrame((_, dt) => {
    const h = hop.current;
    if (count !== h.last) {
      const cur = h.from.clone().lerp(h.to, Math.min(1, h.t));
      h.from = cur;
      h.to = platformPos(count, theme.rise);
      h.t = 0;
      h.last = count;
    }
    h.t = Math.min(1, h.t + dt / HOP_TIME);
    const e = 1 - Math.pow(1 - h.t, 3);
    const pos = h.from.clone().lerp(h.to, e);
    const arc = Math.sin(Math.PI * h.t) * 0.45;
    camera.position.set(pos.x, pos.y + EYE + arc, pos.z);
    const ahead = platformPos(Math.min(count + 4, total + 4), theme.rise);
    look.set(ahead.x * 0.5, pos.y + EYE - 0.9 + theme.rise * 3, ahead.z);
    camera.lookAt(look);

    // smooth progress for all visual systems
    const target = count / total;
    pRef.current = (pRef.current ?? 0) + (target - (pRef.current ?? 0)) * Math.min(1, dt * 2.5);
    const p = pRef.current;
    const s = smooth(0.15, 1, p);
    bg.current?.copy(skyFrom).lerp(skyTo, s);
    fog.current?.color.copy(fogFrom).lerp(fogTo, s);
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
  return (
    <Canvas camera={{ fov: 70, near: 0.1, far: 220, position: [0, EYE, 0] }} style={{ flex: 1 }}>
      <Rig theme={theme} count={count} total={total} pRef={pRef} />
      <Surface theme={theme} pRef={pRef} />
      <Stones theme={theme} count={count} total={total} pRef={pRef} />
      {theme.props === 'trees' && <Trees total={total} pRef={pRef} rise={theme.rise} />}
      {theme.props === 'island' && <Island total={total} pRef={pRef} />}
      {theme.props === 'lanterns' && <Lanterns count={count} total={total} />}
      {theme.props === 'stars' && <Stars count={count} total={total} pRef={pRef} />}
      {theme.props === 'summit' && <Summit total={total} rise={theme.rise} pRef={pRef} />}
    </Canvas>
  );
}
