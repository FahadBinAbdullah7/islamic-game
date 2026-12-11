/* eslint-disable react/no-unknown-property -- three.js JSX intrinsics (react-three-fiber) */
import { Canvas, useFrame } from '@react-three/fiber/native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { View, type Animated, type StyleProp, type ViewStyle } from 'react-native';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useRunnerModel } from './model';
import { dressAlem } from './outfit';

/**
 * The story's actor: the same motion-captured, faceless figure as the prayer games, dressed
 * in a thobe and kufi, on a transparent canvas so it stands inside any 2D scene.
 * Real mocap for walking, standing and sitting; the arms are posed on top of that for
 * raising the hands in dua and for washing in wudu.
 */
export type ActorMode = 'walk' | 'idle' | 'dua' | 'sit' | 'wash' | 'lie' | 'dress' | 'eat' | 'type' | 'sitdua';

const HEIGHT = 1.75;
const CLIPS = ['Idle_Loop', 'Walk_Loop', 'Sitting_Idle_Loop'] as const;
type Clip = (typeof CLIPS)[number];

const CLIP_FOR: Record<ActorMode, Clip> = {
  walk: 'Walk_Loop',
  idle: 'Idle_Loop',
  dua: 'Idle_Loop',
  sit: 'Sitting_Idle_Loop',
  wash: 'Idle_Loop',
  lie: 'Idle_Loop',
  dress: 'Idle_Loop',
  eat: 'Sitting_Idle_Loop',
  type: 'Sitting_Idle_Loop',
  sitdua: 'Sitting_Idle_Loop',
};

type Rig = {
  model: THREE.Group;
  mixer: THREE.AnimationMixer;
  actions: Record<Clip, THREE.AnimationAction>;
  bones: Record<string, THREE.Object3D | undefined>;
  /** model-space directions: forward, and outward for the left arm */
  F: THREE.Vector3;
  S: THREE.Vector3;
  baseYaw: number;
};

const Y = new THREE.Vector3(0, 1, 0);
const tq = new THREE.Quaternion();
const tq2 = new THREE.Quaternion();
const tv = new THREE.Vector3();

/** turn a bone so it points along a world direction (bones run along their local +Y) */
function aim(bone: THREE.Object3D | undefined, world: THREE.Vector3, k: number) {
  if (!bone?.parent || k <= 0.001) return;
  bone.parent.getWorldQuaternion(tq).invert();
  tv.copy(world).normalize().applyQuaternion(tq);
  tq2.setFromUnitVectors(Y, tv);
  bone.quaternion.slerp(tq2, k);
  bone.updateMatrixWorld(true);
}

function buildRig(gltf: NonNullable<ReturnType<typeof useRunnerModel>>): Rig {
  const model = cloneSkinned(gltf.scene) as THREE.Group;
  dressAlem(model);
  const box = new THREE.Box3().setFromObject(model);
  const s = HEIGHT / Math.max(0.01, box.max.y - box.min.y);
  model.scale.setScalar(s);
  model.position.y = -box.min.y * s;
  model.updateMatrixWorld(true);

  // three.js drops the dots from node names (DEF-upper_arm.L → DEF-upper_armL)
  const bone = (n: string) => model.getObjectByName(n) ?? undefined;
  const bones = {
    upL: bone('DEF-upper_armL'),
    upR: bone('DEF-upper_armR'),
    foreL: bone('DEF-forearmL'),
    foreR: bone('DEF-forearmR'),
    handL: bone('DEF-handL'),
    handR: bone('DEF-handR'),
  };

  const mixer = new THREE.AnimationMixer(model);
  const actions = {} as Record<Clip, THREE.AnimationAction>;
  for (const name of CLIPS) {
    const clip = gltf.animations.find((c) => c.name === name);
    if (!clip) continue;
    const a = mixer.clipAction(clip);
    a.setEffectiveWeight(name === 'Idle_Loop' ? 1 : 0).play();
    actions[name] = a;
  }
  mixer.update(0.01);
  model.updateMatrixWorld(true);

  // the mannequin faces +Z with its left side towards +X (checked against its toes and shoulders)
  const F = new THREE.Vector3(0, 0, 1);
  const S = new THREE.Vector3(1, 0, 0);
  return { model, mixer, actions, bones, F, S, baseYaw: 0 };
}

function Figure({
  gltf,
  mode,
  facing,
  onShown,
  lie,
}: {
  gltf: NonNullable<ReturnType<typeof useRunnerModel>>;
  mode: ActorMode;
  facing: 1 | -1;
  onShown: () => void;
  lie?: Animated.Value;
}) {
  // when the scene drives lying down (sleep, waking), follow its value exactly
  const lieRef = useRef<number | null>(null);
  useEffect(() => {
    if (!lie) return;
    const id = lie.addListener(({ value }) => (lieRef.current = value));
    return () => lie.removeListener(id);
  }, [lie]);
  const frames = useRef(0);
  const rig = useMemo(() => buildRig(gltf), [gltf]);
  const turn = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const seat = useRef<THREE.Group>(null);
  const weights = useRef<Record<Clip, number>>({ Idle_Loop: 1, Walk_Loop: 0, Sitting_Idle_Loop: 0 });
  const arms = useRef({ dua: 0, wash: 0, lie: 0, dress: 0, eat: 0, type: 0 });

  useEffect(() => {
    const { mixer, model } = rig;
    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    };
  }, [rig]);

  const dW = new THREE.Vector3();
  const tmp = new THREE.Vector3();

  useFrame(({ clock }, dtRaw) => {
    // tell the screen once the figure has really been drawn, so the stand-in can go
    if (frames.current < 30 && ++frames.current === 30) onShown();
    const dt = Math.min(dtRaw, 0.05);
    const { mixer, actions, bones, F, S, baseYaw, model } = rig;
    // ease each clip towards the one this mode wants
    const want = CLIP_FOR[mode];
    for (const c of CLIPS) {
      const w = weights.current;
      w[c] += ((c === want ? 1 : 0) - w[c]) * Math.min(1, dt * 6);
      actions[c]?.setEffectiveWeight(w[c]);
    }
    mixer.update(dt);

    // face right (or left), turned a little towards the viewer
    const T = turn.current;
    if (T) T.rotation.y = Math.atan2(facing * 1, 0.55) - baseYaw;
    // the sitting clip leans the hips back; slide forward onto the seat
    if (seat.current) seat.current.position.z = weights.current.Sitting_Idle_Loop * 0.32;

    // lying down: the whole body turns onto its back, slowly
    const a = arms.current;
    a.dua += ((mode === 'dua' || mode === 'sitdua' ? 1 : 0) - a.dua) * Math.min(1, dt * 4);
    a.dress += ((mode === 'dress' ? 1 : 0) - a.dress) * Math.min(1, dt * 4);
    a.eat += ((mode === 'eat' ? 1 : 0) - a.eat) * Math.min(1, dt * 4);
    a.type += ((mode === 'type' ? 1 : 0) - a.type) * Math.min(1, dt * 4);
    a.wash += ((mode === 'wash' ? 1 : 0) - a.wash) * Math.min(1, dt * 4);
    a.lie = lieRef.current ?? a.lie + ((mode === 'lie' ? 1 : 0) - a.lie) * Math.min(1, dt * 2.2);
    const L = tilt.current;
    if (L) {
      L.rotation.z = ((a.lie * Math.PI) / 2) * facing;
      L.position.set(facing * a.lie * 0.88, a.lie * 0.13, 0);
    }

    model.updateMatrixWorld(true);
    model.getWorldQuaternion(tq2);
    const q = tq2.clone();
    const W = (u: number, f: number, s: number, side: 1 | -1) =>
      dW
        .copy(Y)
        .multiplyScalar(u)
        .add(tmp.copy(F).multiplyScalar(f))
        .add(tmp.copy(S).multiplyScalar(s * side))
        .applyQuaternion(q)
        .clone();

    // hands raised in dua: elbows by the sides, forearms up and forward, palms open to the sky
    if (a.dua > 0.01) {
      const sway = Math.sin(clock.elapsedTime * 1.3) * 0.03;
      for (const side of [1, -1] as const) {
        const up = side === 1 ? bones.upL : bones.upR;
        const fo = side === 1 ? bones.foreL : bones.foreR;
        const ha = side === 1 ? bones.handL : bones.handR;
        aim(up, W(-0.86, 0.45, 0.2, side), a.dua);
        aim(fo, W(0.72 + sway, 0.68, -0.24, side), a.dua);
        aim(ha, W(0.45, 0.88, 0.02, side), a.dua);
      }
    }
    const el = clock.elapsedTime;
    // putting on a shirt: both arms go up through the sleeves and come down, again and again
    if (a.dress > 0.01) {
      const up = 0.5 - 0.5 * Math.cos(el * 3.2);
      for (const side of [1, -1] as const) {
        aim(side === 1 ? bones.upL : bones.upR, W(0.9, 0.2, 0.3, side), a.dress * up);
        aim(side === 1 ? bones.foreL : bones.foreR, W(0.95, 0.1, -0.15, side), a.dress * up);
      }
    }
    // eating: the right hand goes from the plate to the mouth; the left rests on the table
    if (a.eat > 0.01) {
      const bite = 0.5 - 0.5 * Math.cos(el * 2.6);
      aim(bones.upR, W(-0.65, 0.7, 0.15, -1), a.eat);
      aim(bones.foreR, W(-0.25 + 1.2 * bite, 0.9 - 0.6 * bite, -0.35 * bite, -1), a.eat);
      aim(bones.upL, W(-0.8, 0.55, 0.12, 1), a.eat);
      aim(bones.foreL, W(-0.15, 0.95, -0.25, 1), a.eat);
    }
    // working at a desk: forearms on the desk, fingers tapping
    if (a.type > 0.01) {
      for (const side of [1, -1] as const) {
        const tap = Math.max(0, Math.sin(el * 11 + (side === 1 ? 0 : Math.PI))) * 0.12;
        aim(side === 1 ? bones.upL : bones.upR, W(-0.75, 0.6, 0.14, side), a.type);
        aim(side === 1 ? bones.foreL : bones.foreR, W(-0.08 + tap, 0.95, -0.2, side), a.type);
      }
    }
    // washing in wudu: forearms forward, hands meeting and rubbing
    if (a.wash > 0.01) {
      const rub = Math.sin(clock.elapsedTime * 9) * 0.12;
      for (const side of [1, -1] as const) {
        const up = side === 1 ? bones.upL : bones.upR;
        const fo = side === 1 ? bones.foreL : bones.foreR;
        const ha = side === 1 ? bones.handL : bones.handR;
        aim(up, W(-0.85, 0.45, 0.18, side), a.wash);
        aim(fo, W(0.05 + rub * side, 0.85, -0.5, side), a.wash);
        aim(ha, W(0.1, 0.8, -0.55, side), a.wash);
      }
    }
  });

  return (
    <group ref={tilt}>
      <group ref={turn}>
        <group ref={seat}>
          <primitive object={rig.model} />
        </group>
      </group>
    </group>
  );
}

/** a soft round shadow under the feet */
function Shadow({ mode }: { mode: ActorMode }) {
  const m = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (m.current) m.current.scale.x = mode === 'lie' ? 2.6 : 1;
  });
  return (
    <mesh ref={m} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
      <circleGeometry args={[0.36, 24]} />
      <meshBasicMaterial color="#000000" transparent opacity={0.22} depthWrite={false} />
    </mesh>
  );
}

type Props = {
  mode: ActorMode;
  /** 1 looks right, -1 looks left */
  facing?: 1 | -1;
  /** what shows until the 3D model is ready (or if it cannot load) */
  fallback?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** warm light for sunset and lamps, cool for night */
  light?: 'day' | 'warm' | 'night';
  shadow?: boolean;
  /** a 0..1 value for lying down that the scene animates (JS-driven) */
  lie?: Animated.Value;
  /** called once the 3D figure is on screen */
  onReady?: () => void;
};

const LIGHT = {
  day: { sky: '#fff6e8', ground: '#6a7a6a', key: '#fff1d8', keyI: 2.1, amb: 0.9 },
  warm: { sky: '#ffd9b0', ground: '#5a3a3a', key: '#ffc890', keyI: 2.0, amb: 0.75 },
  night: { sky: '#9fb4ff', ground: '#1a1a2a', key: '#c8d4ff', keyI: 1.3, amb: 0.55 },
};

export function Actor3D({ mode, facing = 1, fallback, style, light = 'day', shadow = true, onReady, lie }: Props) {
  const gltf = useRunnerModel();
  const [shown, setShown] = useState(false);
  // the old drawn figure is only a last resort: it appears if the 3D one is still not there after 2.5 s
  const [late, setLate] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 2500);
    return () => clearTimeout(t);
  }, []);
  const L = LIGHT[light];
  return (
    <View style={style} pointerEvents="none">
      {/* the drawn stand-in stays until the 3D figure's first frames are on screen */}
      {!shown && late && <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 1 }}>{fallback}</View>}
      {gltf && (
        <Canvas
          style={{ flex: 1 }}
          gl={{ alpha: true, antialias: true }}
          camera={{ fov: 28, near: 0.1, far: 50, position: [0, 1.0, 4.6] }}
          onCreated={({ gl, camera }) => {
            gl.setClearColor(0x000000, 0);
            camera.lookAt(0, 0.92, 0);
          }}
        >
          <hemisphereLight args={[L.sky, L.ground, L.amb]} />
          <directionalLight color={L.key} intensity={L.keyI} position={[2.5, 4, 3]} />
          <directionalLight color="#ffffff" intensity={0.35} position={[-3, 2, -2]} />
          {shadow && <Shadow mode={mode} />}
          <Figure
            gltf={gltf}
            mode={mode}
            facing={facing}
            lie={lie}
            onShown={() => {
              // if the stand-in was showing, it stays a moment so there is no gap; otherwise nothing to hide
              setTimeout(() => setShown(true), late ? 600 : 0);
              onReady?.();
            }}
          />
        </Canvas>
      )}
    </View>
  );
}
