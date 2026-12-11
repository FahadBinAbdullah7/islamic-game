/* eslint-disable react/no-unknown-property -- three.js JSX intrinsics (react-three-fiber) */
import { useFrame } from '@react-three/fiber/native';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { HOP_TIME, pathPos, platformBob, popIn, rand, smooth, type SceneProps } from './shared';

// ───────────── streaky rock, optionally glowing hot from inside ─────────────
const ROCK_GLSL = /* glsl */ `
  varying vec3 vRockP;
  uniform float uHeat;
  float rh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float rn(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(rh(i), rh(i + vec2(1.0, 0.0)), u.x), mix(rh(i + vec2(0.0, 1.0)), rh(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float rf(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * rn(p); p *= 2.1; a *= 0.5; } return v; }
`;

export function rockify(mat: THREE.MeshStandardMaterial, heat: { value: number } = { value: 0 }) {
  mat.userData.heat = heat;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uHeat = heat;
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
        diffuseColor.rgb *= (0.5 + 0.8 * streak + 0.12 * grit) * mix(1.0, 0.42, uHeat);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float vein = smoothstep(0.5, 0.72, streak) + 0.35 * smoothstep(0.62, 0.9, grit);
        totalEmissiveRadiance += vec3(1.0, 0.33, 0.06) * uHeat * (0.25 + 1.4 * vein);`,
      );
  };
  return mat;
}

const SLOTS = 24; // stones in view at once never exceed this, so index % SLOTS is unique

const FLOWER_COLORS = ['#ffffff', '#ffd6e6', '#fff1a6', '#d8c8ff', '#ffc9a8'];

function Flower({ i }: { i: number }) {
  const petal = FLOWER_COLORS[i % FLOWER_COLORS.length];
  return (
    <group>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 0.32, 5]} />
        <meshStandardMaterial color="#4c8a35" />
      </mesh>
      <mesh position={[0.07, 0.1, 0]} rotation={[0, 0, -0.9]} scale={[1, 0.35, 0.6]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <meshStandardMaterial color="#5c9c3e" />
      </mesh>
      {[0, 1, 2, 3, 4].map((k) => (
        <mesh key={k} position={[Math.cos((k / 5) * Math.PI * 2) * 0.07, 0.33, Math.sin((k / 5) * Math.PI * 2) * 0.07]} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[0.055, 8, 6]} />
          <meshStandardMaterial color={petal} />
        </mesh>
      ))}
      <mesh position={[0, 0.345, 0]}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <meshStandardMaterial color="#f6c445" emissive="#a86b00" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

/** The platforms you leap between. Their look, and what each landing does, depends on the prayer. */
export function Platforms({ theme, count, total, pRef, hopRef }: SceneProps) {
  const kind = theme.surface;
  const geos = useMemo(() => {
    switch (kind) {
      case 'abyss':
        return { top: new THREE.BoxGeometry(2.7, 0.45, 2.3, 1, 1, 1), base: new THREE.CylinderGeometry(1.0, 0.35, 7, 7) };
      case 'sea':
        return { top: new THREE.BoxGeometry(1.5, 0.5, 2.7), base: new THREE.CylinderGeometry(0.04, 0.05, 1.9, 5) };
      case 'dusk':
        return { top: new THREE.CylinderGeometry(1.3, 1.36, 0.14, 8), base: new THREE.CylinderGeometry(1.1, 0.9, 0.3, 8) };
      case 'night':
        return { top: new THREE.SphereGeometry(0.95, 14, 10), base: new THREE.SphereGeometry(0.7, 12, 8) };
      case 'desert': // sandstone pillars, like the ruins of an old road
        return { top: new THREE.CylinderGeometry(1.3, 1.42, 0.5, 6), base: new THREE.CylinderGeometry(1.36, 1.05, 1.5, 6) };
      case 'river': // round mossy stepping stones
        return { top: new THREE.SphereGeometry(1.25, 12, 8), base: new THREE.CylinderGeometry(1.1, 1.25, 0.5, 10) };
      case 'ice': // flat floes
        return { top: new THREE.CylinderGeometry(1.5, 1.58, 0.3, 7), base: new THREE.CylinderGeometry(1.58, 1.4, 0.5, 7) };
      default:
        return { top: new THREE.CylinderGeometry(1.5, 1.42, 0.34, 9), base: new THREE.CylinderGeometry(1.4, 0.95, 0.75, 9) };
    }
  }, [kind]);

  // one top material per slot so each lava stone can cool on its own
  const heats = useMemo(() => Array.from({ length: SLOTS }, () => ({ value: kind === 'lava' ? 1 : 0 })), [kind]);
  const topMats = useMemo(() => {
    if (kind === 'sea') return Array.from({ length: SLOTS }, () => new THREE.MeshStandardMaterial({ color: '#7a5636', flatShading: true, roughness: 0.9 }));
    if (kind === 'night') return Array.from({ length: SLOTS }, () => new THREE.MeshStandardMaterial({ color: '#e3e9ff', emissive: '#55629e', emissiveIntensity: 0.45, roughness: 1 }));
    if (kind === 'ice') return Array.from({ length: SLOTS }, () => new THREE.MeshStandardMaterial({ color: theme.stone, emissive: '#5a7a9a', emissiveIntensity: 0.18, roughness: 0.35, flatShading: true }));
    const color = kind === 'dusk' ? '#c8a77e' : theme.stone;
    return heats.map((h) => rockify(new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.92 }), h));
  }, [kind, theme, heats]);
  const baseMat = useMemo(() => {
    if (kind === 'sea') return new THREE.MeshStandardMaterial({ color: '#5a3d24' });
    if (kind === 'night') return new THREE.MeshStandardMaterial({ color: '#c9d2f4', emissive: '#3c4680', emissiveIntensity: 0.35, roughness: 1 });
    if (kind === 'ice') return new THREE.MeshStandardMaterial({ color: '#8ab8d6', roughness: 0.5, flatShading: true });
    if (kind === 'river') return rockify(new THREE.MeshStandardMaterial({ color: '#4f6a3e', flatShading: true, roughness: 1 }));
    return rockify(new THREE.MeshStandardMaterial({ color: new THREE.Color(theme.stone).lerp(new THREE.Color('#3a2a22'), 0.5), flatShading: true, roughness: 1 }));
  }, [kind, theme]);
  // under the climbs (Dhuhr) every platform stands on a tall column
  const pillar = useMemo(() => new THREE.CylinderGeometry(0.9, 0.35, 7, 7), []);
  const sail = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.3, 0.05, 0, 1.75, 0.05, 0, 0.35, -1.0]), 3));
    g.computeVertexNormals();
    return g;
  }, []);

  const group = useRef<THREE.Group>(null);
  const from = Math.max(0, count - 3);
  const to = Math.min(total, count + 18);
  const idx: number[] = [];
  for (let i = from; i <= to; i++) idx.push(i);

  useFrame(({ clock }) => {
    const g = group.current;
    const h = hopRef.current;
    if (!g || !h) return;
    const p = pRef.current ?? 0;
    const time = clock.elapsedTime;
    const sink = kind === 'lava' ? smooth(0.85, 1, p) * 0.45 : 0;
    const since = h.age - HOP_TIME;
    g.children.forEach((c, k) => {
      const i = from + k;
      const base = pathPos(theme, i);
      const bob = platformBob(theme, i, time, p);
      const press = i === h.count && since > 0 && since < 0.25 ? Math.sin((since / 0.25) * Math.PI) * 0.07 : 0;
      c.position.set(base.x, base.y - sink + bob - press, base.z);
      if (kind === 'sea') c.rotation.z = Math.sin(time * 1.1 + i * 2.1) * 0.09 * (1 - p * 0.85);
      if (kind === 'lava') {
        // hot until you land on it, then it cools over a moment
        const heat = i < h.count || i === 0 ? 0 : i === h.count ? 1 - smooth(0, 0.9, since) : 1;
        const topMesh = c.children[0] as THREE.Mesh;
        const u = (topMesh.material as THREE.Material).userData.heat as { value: number } | undefined;
        if (u) u.value = heat * (1 - smooth(0.7, 0.95, p));
      }
      if (theme.props === 'trees') {
        // Fajr: a flower opens on every stone you have stood on
        const flower = c.children[2];
        if (flower) {
          const grow = i === 0 || i > h.count ? 0 : i < h.count ? 1 : popIn((since - 0.25) / 0.5);
          flower.visible = grow > 0.001;
          flower.scale.setScalar(Math.max(0.001, grow));
        }
      }
    });
  });

  const piece = (i: number) => {
    const top = topMats[i % SLOTS];
    switch (kind) {
      case 'abyss':
        return (
          <>
            <mesh geometry={geos.top} material={top} position={[0, -0.22, 0]} />
            <mesh geometry={geos.base} material={baseMat} position={[0, -3.9, 0]} />
          </>
        );
      case 'sea':
        return (
          <>
            <mesh geometry={geos.top} material={top} position={[0, 0.17, 0]} />
            <mesh geometry={geos.base} material={baseMat} position={[0.35, 1.3, 0.2]} />
            <mesh geometry={sail} position={[0.35, 0.3, 0.6]}>
              <meshStandardMaterial color="#efe6d2" side={THREE.DoubleSide} />
            </mesh>
          </>
        );
      case 'dusk':
        return (
          <>
            <mesh geometry={geos.top} material={top} position={[0, -0.01, 0]} />
            <mesh geometry={geos.base} material={baseMat} position={[0, -0.22, 0]} />
          </>
        );
      case 'night':
        return (
          <>
            <mesh geometry={geos.top} material={top} position={[0, -0.12, 0]} scale={[1.2, 0.45, 1.05]} />
            <mesh geometry={geos.base} material={baseMat} position={[-0.75, -0.2, 0.2]} scale={[1, 0.6, 1]} />
            <mesh geometry={geos.base} material={baseMat} position={[0.8, -0.18, -0.25]} scale={[0.9, 0.55, 0.9]} />
          </>
        );
      case 'desert':
      case 'river':
      case 'ice': {
        const y = kind === 'desert' ? -0.25 : kind === 'river' ? -0.32 : -0.05;
        return (
          <>
            <mesh geometry={geos.top} material={top} position={[0, y, 0]} scale={kind === 'river' ? [1, 0.34, 0.92] : 1} />
            <mesh geometry={geos.base} material={baseMat} position={[0, kind === 'desert' ? -1.2 : kind === 'river' ? -0.55 : -0.4, 0]} />
            <group position={[0.55 * (rand(i + 70) - 0.5), kind === 'desert' ? 0 : 0.08, 0.5 * (rand(i + 71) - 0.5)]} visible={false}>
              <Flower i={i} />
            </group>
            {theme.rise > 0 && <mesh geometry={pillar} material={baseMat} position={[0, -4.2, 0]} />}
          </>
        );
      }
      default:
        return (
          <>
            <mesh geometry={geos.top} material={top} position={[0, -0.17, 0]} />
            <mesh geometry={geos.base} material={baseMat} position={[0, -0.69, 0]} />
            <group position={[0.55 * (rand(i + 70) - 0.5), 0, 0.5 * (rand(i + 71) - 0.5)]} visible={false}>
              <Flower i={i} />
            </group>
          </>
        );
    }
  };

  return (
    <group ref={group}>
      {idx.map((i) => (
        <group
          key={i}
          rotation={[0, kind === 'sea' || kind === 'abyss' ? (rand(i) - 0.5) * 0.4 : rand(i) * Math.PI, 0]}
          scale={kind === 'sea' ? 1 : [1.05 + rand(i + 3) * 0.3, 1, 0.88 + rand(i + 5) * 0.22]}>
          {piece(i)}
        </group>
      ))}
    </group>
  );
}
