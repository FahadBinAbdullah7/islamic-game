import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import type { Act, Scene } from '@/content/scenes';
import { SceneArt } from './SceneArt';

/**
 * A faceless character acts out the scene (walks in, then does the scene's action),
 * ends in dua pose, then calls onDone so the dua can be shown. Tap to skip.
 */
const H = 290; // stage height
const CH = 112; // character height
const GROUND = H - 22; // feet line

type Pose = { legA: number; legB: number; armA: number; armB: number };
const STAND: Pose = { legA: 0, legB: 0, armA: 8, armB: -8 };
const DUA: Pose = { legA: 0, legB: 0, armA: 125, armB: -125 }; // hands raised out in front
const SIT: Pose = { legA: -80, legB: -80, armA: -40, armB: 40 };
const WASH: Pose = { legA: 0, legB: 0, armA: -70, armB: 70 };

function Limb({ w, h, top, left, angle, color }: { w: number; h: number; top: number; left: number; angle: Animated.AnimatedInterpolation<string> | string; color: string }) {
  // rotate around the top end of the limb
  return (
    <Animated.View
      style={{
        position: 'absolute', top, left, width: w, height: h, borderRadius: w / 2, backgroundColor: color,
        transform: [{ translateY: -h / 2 }, { rotate: angle }, { translateY: h / 2 }],
      }}
    />
  );
}

function Character({ walk }: { walk: Animated.Value }) {
  // walk: looping 0..1 phase of the walk cycle
  const legSwing = walk.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '24deg', '0deg', '-24deg', '0deg'] });
  const legSwingB = walk.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '-24deg', '0deg', '24deg', '0deg'] });
  const armSwing = walk.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['8deg', '-18deg', '8deg', '28deg', '8deg'] });
  const armSwingB = walk.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['-8deg', '18deg', '-8deg', '-28deg', '-8deg'] });
  const bob = walk.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -3, 0, -3, 0] });
  return (
    <Animated.View style={{ width: 54, height: CH, transform: [{ translateY: bob }] }}>
      {/* legs */}
      <Limb w={10} h={36} top={74} left={16} angle={legSwing} color="#3a3a46" />
      <Limb w={10} h={36} top={74} left={28} angle={legSwingB} color="#2f2f3a" />
      {/* thobe */}
      <View style={{ position: 'absolute', top: 24, left: 9, width: 36, height: 58, borderRadius: 12, backgroundColor: '#f1ede4' }} />
      {/* arms */}
      <Limb w={9} h={34} top={30} left={4} angle={armSwing} color="#e6dfd0" />
      <Limb w={9} h={34} top={30} left={41} angle={armSwingB} color="#e6dfd0" />
      {/* head (no face) + kufi */}
      <View style={{ position: 'absolute', top: 0, left: 15, width: 24, height: 26, borderRadius: 12, backgroundColor: '#c99a72' }} />
      <View style={{ position: 'absolute', top: -1, left: 15, width: 24, height: 10, borderTopLeftRadius: 12, borderTopRightRadius: 12, backgroundColor: '#ffffff' }} />
    </Animated.View>
  );
}

/** Character whose limbs snap to a fixed pose (no walking). */
function PosedCharacter({ pose, sitDrop }: { pose: Pose; sitDrop?: number }) {
  return (
    <View style={{ width: 54, height: CH, transform: [{ translateY: sitDrop ?? 0 }] }}>
      <Limb w={10} h={36} top={74} left={16} angle={`${pose.legA}deg`} color="#3a3a46" />
      <Limb w={10} h={36} top={74} left={28} angle={`${pose.legB}deg`} color="#2f2f3a" />
      <View style={{ position: 'absolute', top: 24, left: 9, width: 36, height: 58, borderRadius: 12, backgroundColor: '#f1ede4' }} />
      <Limb w={9} h={34} top={30} left={4} angle={`${pose.armA}deg`} color="#e6dfd0" />
      <Limb w={9} h={34} top={30} left={41} angle={`${pose.armB}deg`} color="#e6dfd0" />
      <View style={{ position: 'absolute', top: 0, left: 15, width: 24, height: 26, borderRadius: 12, backgroundColor: '#c99a72' }} />
      <View style={{ position: 'absolute', top: -1, left: 15, width: 24, height: 10, borderTopLeftRadius: 12, borderTopRightRadius: 12, backgroundColor: '#ffffff' }} />
    </View>
  );
}

const endPose = (act: Act): Pose => (act === 'sit' ? SIT : act === 'wash' ? WASH : DUA);

export function StoryStage({ scene, onDone }: { scene: Scene; onDone: () => void }) {
  const [w, setW] = useState(0);
  const [phase, setPhase] = useState<'walk' | 'act' | 'done'>('walk');
  const x = useState(() => new Animated.Value(-80))[0];
  const walk = useState(() => new Animated.Value(0))[0];
  const fade = useState(() => new Animated.Value(1))[0];
  const lie = useState(() => new Animated.Value(scene.act === 'wake' ? 1 : 0))[0];
  const done = useRef(false);
  const act = scene.act;

  const finish = useMemo(
    () => () => {
      if (done.current) return;
      done.current = true;
      setPhase('done');
      onDone();
    },
    [onDone],
  );

  useEffect(() => {
    if (!w) return;
    const target = scene.at * w - 27;
    const loop = Animated.loop(Animated.timing(walk, { toValue: 1, duration: 520, easing: Easing.linear, useNativeDriver: true }));
    const seq: Animated.CompositeAnimation[] = [];
    if (act === 'wake') {
      // start lying on the bed, sit up, stand, walk a little
      x.setValue(target);
      seq.push(Animated.delay(500), Animated.timing(lie, { toValue: 0, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }), Animated.delay(250));
    } else {
      loop.start();
      seq.push(Animated.timing(x, { toValue: target, duration: 2300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }));
    }
    const actAnims: Animated.CompositeAnimation[] = [];
    if (act === 'enter' || act === 'board') actAnims.push(Animated.timing(fade, { toValue: 0, duration: 600, useNativeDriver: true }));
    if (act === 'lie') actAnims.push(Animated.timing(lie, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }));
    const anim = Animated.sequence([...seq, Animated.delay(80)]);
    anim.start(({ finished }) => {
      loop.stop();
      walk.setValue(0);
      if (!finished) return;
      setPhase('act');
      Animated.sequence([...actAnims, Animated.delay(900)]).start(({ finished: f }) => f && finish());
    });
    return () => {
      anim.stop();
      loop.stop();
    };
  }, [w, scene.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const skip = () => {
    if (done.current || !w) return;
    x.stopAnimation();
    x.setValue(scene.at * w - 27);
    walk.setValue(0);
    if (act === 'enter' || act === 'board') fade.setValue(0);
    lie.setValue(act === 'lie' ? 1 : 0);
    finish();
  };

  const lieRot = lie.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-90deg'] });
  const lieDrop = lie.interpolate({ inputRange: [0, 1], outputRange: [0, 34] });

  return (
    <Pressable onPress={skip} onLayout={(e) => setW(e.nativeEvent.layout.width)} style={st.stage} accessibilityHint="Tap to skip">
      <View style={StyleSheet.absoluteFill}>
        <SceneArt kind={scene.art} time={scene.time} />
      </View>
      {w > 0 && (
        <Animated.View
          style={{
            position: 'absolute', left: 0, top: GROUND - CH, opacity: fade,
            transform: [{ translateX: x }, { translateY: lieDrop }, { rotate: lieRot }],
          }}
        >
          {phase === 'walk' ? (
            <Character walk={walk} />
          ) : (
            <PosedCharacter pose={act === 'lie' || act === 'enter' || act === 'board' ? STAND : endPose(act)} sitDrop={act === 'sit' ? 22 : 0} />
          )}
        </Animated.View>
      )}
    </Pressable>
  );
}

const st = StyleSheet.create({
  stage: { height: H, borderRadius: 18, overflow: 'hidden', backgroundColor: '#1a1f22' },
});
