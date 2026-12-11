/* eslint-disable react/no-unknown-property -- three.js JSX intrinsics (react-three-fiber) */
import { useFrame } from '@react-three/fiber/native';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useRunnerModel } from './model';
import { dressAlem } from './outfit';
import type { Theme } from '@/content/waqtGames';
import { CROUCH, HOP_TIME, pathPos, type Hop } from './shared';

const SKIN = '#c99a73';
const THOBE = '#f1ece2';
const TROUSER = '#3b3f46';
const SHOE = '#f4f4f0';

/**
 * The walker, seen from behind: a faceless figure in a thobe and kufi.
 * Every tap is a leap to the next platform: crouch, spring with arms swinging, tuck,
 * and land with a little squash. At Dhuhr the leap is a climb, arms reaching up.
 */
function SimpleRunner({ theme, hopRef }: { theme: Theme; hopRef: React.RefObject<Hop> }) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const shin = useRef<(THREE.Group | null)[]>([]);
  const climb = theme.rise > 0;

  useFrame(({ clock }) => {
    const h = hopRef.current;
    const R = root.current;
    const B = body.current;
    if (!h || !R || !B || !legL.current || !legR.current || !armL.current || !armR.current) return;
    R.visible = h.fin < 1.2;
    R.position.set(...h.pos);
    // face along the path towards the next platform
    const a = pathPos(theme, h.count);
    const b = pathPos(theme, h.count + 1);
    const yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z));
    R.rotation.y += (yaw - R.rotation.y) * 0.2;

    const t = h.t; // 0 → 1 across the jump
    const jumping = t < 1;
    const crouch = jumping && t < 0.16 ? Math.sin((t / 0.16) * Math.PI) : 0;
    const air = jumping ? Math.sin(Math.PI * t) : 0;
    const since = h.age - HOP_TIME; // seconds since landing
    const squash = since > 0 && since < 0.18 ? Math.sin((since / 0.18) * Math.PI) : 0;
    const idle = jumping ? 0 : Math.sin(clock.elapsedTime * 2.4);
    const lead = h.count % 2 === 0 ? 1 : -1;

    B.position.y = -crouch * 0.12 - squash * 0.1 + idle * 0.01;
    B.scale.set(1 + squash * 0.06, 1 - squash * 0.08 + idle * 0.006, 1 + squash * 0.06);
    B.rotation.x = -(air * 0.28 + crouch * 0.15); // lean into the leap

    // legs: a long stride in the air, slightly bent at rest
    legL.current.rotation.x = lead * air * 0.95 + crouch * 0.3;
    legR.current.rotation.x = -lead * air * 0.75 + crouch * 0.3;
    shin.current.forEach((s, k) => {
      if (s) s.rotation.x = -(0.15 + (k === (lead > 0 ? 1 : 0) ? air * 1.1 : air * 0.35) + crouch * 0.5);
    });

    if (climb && jumping) {
      // reach up for the ledge
      armL.current.rotation.x = 2.6 * air + 0.2;
      armR.current.rotation.x = 2.3 * air + 0.2;
      armL.current.rotation.z = -0.15;
      armR.current.rotation.z = 0.15;
    } else {
      armL.current.rotation.x = -lead * air * 1.2 + idle * 0.04;
      armR.current.rotation.x = lead * air * 1.2 - idle * 0.04;
      armL.current.rotation.z = -0.12 - air * 0.35;
      armR.current.rotation.z = 0.12 + air * 0.35;
    }
  });

  const leg = (x: number, ref: React.RefObject<THREE.Group | null>, k: number) => (
    <group ref={ref} position={[x, 0.82, 0]}>
      <mesh position={[0, -0.2, 0]}>
        <capsuleGeometry args={[0.075, 0.28, 4, 8]} />
        <meshStandardMaterial color={TROUSER} roughness={1} />
      </mesh>
      <group
        ref={(g) => {
          shin.current[k] = g;
        }}
        position={[0, -0.42, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.065, 0.24, 4, 8]} />
          <meshStandardMaterial color={TROUSER} roughness={1} />
        </mesh>
        <mesh position={[0, -0.36, -0.06]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.65]}>
          <capsuleGeometry args={[0.07, 0.16, 4, 8]} />
          <meshStandardMaterial color={SHOE} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );

  const arm = (x: number, ref: React.RefObject<THREE.Group | null>) => (
    <group ref={ref} position={[x, 1.38, 0]}>
      <mesh position={[0, -0.27, 0]}>
        <capsuleGeometry args={[0.06, 0.4, 4, 8]} />
        <meshStandardMaterial color={THOBE} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.56, 0]}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshStandardMaterial color={SKIN} roughness={0.8} />
      </mesh>
    </group>
  );

  return (
    <group ref={root}>
      {/* soft contact shadow */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <group ref={body}>
        {leg(-0.11, legL, 0)}
        {leg(0.11, legR, 1)}
        {/* thobe: flares slightly from the shoulders to just below the knee */}
        <mesh position={[0, 0.98, 0]}>
          <cylinderGeometry args={[0.2, 0.27, 0.86, 14]} />
          <meshStandardMaterial color={THOBE} roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.42, 0]} scale={[1, 0.55, 0.85]}>
          <sphereGeometry args={[0.22, 14, 10]} />
          <meshStandardMaterial color={THOBE} roughness={0.85} />
        </mesh>
        {arm(-0.25, armL)}
        {arm(0.25, armR)}
        {/* head and kufi */}
        <mesh position={[0, 1.62, 0]}>
          <sphereGeometry args={[0.135, 16, 12]} />
          <meshStandardMaterial color={SKIN} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.68, 0]} scale={[1, 0.62, 1]}>
          <sphereGeometry args={[0.142, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#ffffff" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

const HEIGHT = 1.78;
const CLIPS = ['Idle_Loop', 'Sprint_Loop', 'Jump_Start', 'Jump_Loop', 'Jump_Land', 'Sitting_Idle_Loop'] as const;
/** seconds without a tap before the walker sits down on a stone to rest */
const REST_AFTER = 5;
type ClipName = (typeof CLIPS)[number];
type Weights = Record<ClipName, number>;

/*
 * Timings inside the mocap clips (seconds), measured from the foot bones:
 * Sprint_Loop (0.667 s): left foot planted 0–0.13, airborne 0.17–0.30 with the legs split,
 * right foot lands 0.335, planted to 0.45, airborne again, left lands 0.667 (= 0).
 * Jump_Start: crouch at 0, push-off by 0.07, legs tucked by 0.3. Jump_Land: impact squat at 0.13–0.2, standing by 0.8.
 */
const LEAP_R: [number, number] = [0.12, 0.335]; // push off the left foot, land on the right
const LEAP_L: [number, number] = [0.455, 0.667]; // push off the right, land on the left
const STANCE = 0.11; // contact → push-off, in clip time
const SPRINT_LEN = 0.6667;

/** hold a clip at an exact moment (its time scale is 0) */
function scrub(a: THREE.AnimationAction, t: number) {
  a.time = t;
}

/** The motion-captured runner; the simple figure stands in while it loads. */
export function Runner({ theme, hopRef }: { theme: Theme; hopRef: React.RefObject<Hop> }) {
  const gltf = useRunnerModel();
  // nothing for a moment rather than a flash of the old figure; it is only a fallback if loading stalls
  const [late, setLate] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 3000);
    return () => clearTimeout(t);
  }, []);
  if (!gltf) return late ? <SimpleRunner theme={theme} hopRef={hopRef} /> : null;
  return <MocapRunner gltf={gltf} theme={theme} hopRef={hopRef} />;
}

function MocapRunner({ gltf, theme, hopRef }: { gltf: NonNullable<ReturnType<typeof useRunnerModel>>; theme: Theme; hopRef: React.RefObject<Hop> }) {
  const root = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const seat = useRef<THREE.Mesh>(null);
  const climb = theme.rise > 0;

  // our own copy of the skinned model, dressed: white thobe-like body, warm trim, a kufi
  const rig = useMemo(() => {
    const model = cloneSkinned(gltf.scene) as THREE.Group;
    dressAlem(model);
    const box = new THREE.Box3().setFromObject(model);
    const s = HEIGHT / Math.max(0.01, box.max.y - box.min.y);
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;
    // every clip runs all the time; each frame we set its weight and, except idle, its exact time
    const mixer = new THREE.AnimationMixer(model);
    const actions = {} as Record<ClipName, THREE.AnimationAction>;
    for (const name of CLIPS) {
      const clip = gltf.animations.find((c) => c.name === name);
      if (!clip) continue;
      const a = mixer.clipAction(clip);
      const free = name === 'Idle_Loop' || name === 'Sitting_Idle_Loop'; // these play on their own
      a.setEffectiveTimeScale(free ? 1 : 0).setEffectiveWeight(name === 'Idle_Loop' ? 1 : 0).play();
      actions[name] = a;
    }
    return { model, mixer, actions };
  }, [gltf]);

  const w = useRef<Weights>({ Idle_Loop: 1, Sprint_Loop: 0, Jump_Start: 0, Jump_Loop: 0, Jump_Land: 0, Sitting_Idle_Loop: 0 });

  useEffect(() => {
    const { mixer, model } = rig;
    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    };
  }, [rig]);

  useFrame((_, dtRaw) => {
    const h = hopRef.current;
    const R = root.current;
    if (!h || !R) return;
    const dt = Math.min(dtRaw, 0.05);
    R.visible = h.fin < 1.2;
    R.position.set(...h.pos);
    const a = pathPos(theme, h.count);
    const b = pathPos(theme, h.count + 1);
    const yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z));
    R.rotation.y += (yaw - R.rotation.y) * 0.2;

    // shadow stays on the ground and softens while airborne
    const sh = shadow.current;
    if (sh) {
      sh.position.y = 0.02 - h.lift;
      sh.scale.setScalar(1 - h.lift * 0.5);
      (sh.material as THREE.MeshBasicMaterial).opacity = 0.28 * (1 - h.lift * 0.9);
    }

    const since = h.age - HOP_TIME; // seconds since landing
    const air = h.count > 0 && h.t < 1;
    const tgt: Weights = { Idle_Loop: 0, Sprint_Loop: 0, Jump_Start: 0, Jump_Loop: 0, Jump_Land: 0, Sitting_Idle_Loop: 0 };
    const T: Partial<Record<ClipName, number>> = {};
    let rate = 14; // how fast weights follow (per second)

    if (h.count === 0 || (!air && since > (climb ? 0.75 : 0.32))) {
      // standing; left alone for a while he sits on a stone and rests, and springs up at the next tap
      const resting = h.count > 0 && since > REST_AFTER && h.fin < 0.01;
      tgt.Idle_Loop = resting ? 0 : 1;
      tgt.Sitting_Idle_Loop = resting ? 1 : 0;
      rate = resting ? 1.6 : 5;
    } else if (!climb) {
      // a running bound: push off one foot, legs split in the air, land on the other foot
      const [s0, s1] = h.count % 2 ? LEAP_R : LEAP_L;
      if (air) {
        const t = h.t;
        // quick push, the split held through the middle of the flight, quick reach for the ground
        const f = t + (0.55 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
        T.Sprint_Loop = s0 + (s1 - s0) * f;
        tgt.Sprint_Loop = 1;
      } else {
        // planted: roll through the stance towards the next push-off, knees soaking up the landing
        T.Sprint_Loop = (s1 + Math.min(since, STANCE)) % SPRINT_LEN;
        const absorb = Math.sin(Math.PI * Math.min(1, since / 0.24));
        tgt.Sprint_Loop = 1 - 0.3 * absorb;
        tgt.Jump_Land = 0.3 * absorb;
        T.Jump_Land = 0.15;
        rate = 30;
      }
    } else if (air) {
      // a climb: crouch, spring up with the legs tucked, reach down for the ledge
      const t = h.t;
      if (t < CROUCH) {
        tgt.Jump_Land = 1;
        T.Jump_Land = 0.04 + (t / CROUCH) * 0.08; // sinking into the crouch
        rate = 30;
      } else {
        const ft = (t - CROUCH) / (1 - CROUCH);
        T.Jump_Start = 0.05 + Math.min(1, ft / 0.6) * 0.3;
        T.Jump_Loop = 1.0;
        tgt.Jump_Start = ft < 0.6 ? 1 : 0;
        tgt.Jump_Loop = ft < 0.6 ? 0 : 1;
        rate = 22;
      }
    } else {
      // landing on the ledge: impact squat, then stand up
      tgt.Jump_Land = 1;
      T.Jump_Land = Math.min(0.9, 0.06 + since * 1.3);
      rate = 26;
    }

    // ease the weights, keep them summing to one, apply
    const cur = w.current;
    const k = 1 - Math.exp(-dt * rate);
    let sum = 0;
    for (const n of CLIPS) {
      cur[n] += (tgt[n] - cur[n]) * k;
      sum += cur[n];
    }
    for (const n of CLIPS) {
      const act = rig.actions[n];
      if (!act) continue;
      act.setEffectiveWeight(sum > 0 ? cur[n] / sum : n === 'Idle_Loop' ? 1 : 0);
      const tt = T[n];
      if (tt !== undefined) scrub(act, tt);
    }
    rig.mixer.update(dt);
    // a stone rises under him while he rests
    const st = seat.current;
    if (st) {
      const k2 = Math.min(1, cur.Sitting_Idle_Loop * 1.4);
      st.visible = k2 > 0.02;
      st.scale.set(k2, k2 * 0.85, k2);
    }
  });

  return (
    <group ref={root}>
      <mesh ref={shadow} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <mesh ref={seat} position={[0, 0.24, 0.36]} visible={false}>
        <dodecahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color={theme.stone} roughness={0.95} flatShading />
      </mesh>
      {/* glTF characters face +Z; the path runs towards -Z */}
      <primitive object={rig.model} rotation={[0, Math.PI, 0]} />
    </group>
  );
}
