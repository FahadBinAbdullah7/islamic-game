import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '@/components/ui';
import { useT, type StrKey } from '@/lib/i18n';

export type TourStep = {
  /** which anchor on the screen to light up; none = a card in the middle */
  target?: string;
  icon: string;
  title: StrKey;
  body: StrKey;
};

type Rect = { x: number; y: number; w: number; h: number };
export type Measurable = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };

const PAD = 8;

/**
 * A spotlight tour: dims the screen, cuts a glowing hole around one feature at a time,
 * and explains it. Next / Back / Skip; tapping the lit feature also moves on.
 */
export function Tour({
  steps,
  anchor,
  scrollTo,
  onDone,
}: {
  steps: TourStep[];
  /** look up a feature's view by name */
  anchor: (name: string) => Measurable | null;
  /** scroll the screen so a feature at window-y `y` comes into view; resolves when settled */
  scrollTo: (y: number) => Promise<number>;
  onDone: () => void;
}) {
  const { t, n } = useT();
  const { width: W, height: H } = useWindowDimensions();
  const { bottom: navBar } = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [ready, setReady] = useState(false);
  const fade = useState(() => new Animated.Value(0))[0];
  const pulse = useState(() => new Animated.Value(0))[0];
  const step = steps[i];

  useEffect(() => {
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  // find the feature, bring it on screen, then light it up
  useEffect(() => {
    let alive = true;
    fade.setValue(0);
    const measure = () =>
      new Promise<Rect | null>((res) => {
        const node = step.target ? anchor(step.target) : null;
        if (!node) return res(null);
        node.measureInWindow((x, y, w, h) => res(w > 0 ? { x, y, w, h } : null));
      });
    (async () => {
      let r = await measure();
      if (r && (r.y < 90 || r.y + r.h > H - 300)) {
        // the layout can lag behind the scroll on slow phones, so shift by what really scrolled
        const moved = await scrollTo(r.y - Math.min(160, H * 0.18));
        r = { ...r, y: r.y - moved };
      }
      if (!alive) return;
      setRect(r);
      setReady(true);
      Animated.timing(fade, { toValue: 1, duration: 260, useNativeDriver: true }).start();
    })();
    return () => {
      alive = false;
    };
  }, [i, step, anchor, scrollTo, H, fade]);

  const go = (k: number) => {
    if (k >= steps.length) return onDone();
    if (k < 0) return;
    setReady(false);
    setI(k);
  };
  const last = i === steps.length - 1;

  // the dimmed sheet with a rounded hole
  const hole = rect && { x: rect.x - PAD, y: rect.y - PAD, w: rect.w + PAD * 2, h: rect.h + PAD * 2 };
  const r = 18;
  const shade = hole
    ? `M0 0H${W}V${H}H0Z M${hole.x + r} ${hole.y}H${hole.x + hole.w - r}A${r} ${r} 0 0 1 ${hole.x + hole.w} ${hole.y + r}V${hole.y + hole.h - r}A${r} ${r} 0 0 1 ${hole.x + hole.w - r} ${hole.y + hole.h}H${hole.x + r}A${r} ${r} 0 0 1 ${hole.x} ${hole.y + hole.h - r}V${hole.y + r}A${r} ${r} 0 0 1 ${hole.x + r} ${hole.y}Z`
    : `M0 0H${W}V${H}H0Z`;

  const below = hole ? hole.y + hole.h / 2 < H / 2 : false;
  const cardPos = !hole ? { top: H * 0.3 } : below ? { top: Math.min(hole.y + hole.h + 14, H - 280 - navBar) } : { bottom: Math.max(H - hole.y + 14, 20 + navBar) };

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: ready ? 1 : 0.6 }]} pointerEvents="none">
        <Svg width={W} height={H}>
          <Path d={shade} fill="#02040cd9" fillRule="evenodd" />
        </Svg>
      </Animated.View>
      {/* swallow taps outside the hole */}
      <Pressable style={StyleSheet.absoluteFill} onPress={() => {}} />

      {hole && ready && (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              tr.ring,
              { left: hole.x, top: hole.y, width: hole.w, height: hole.h },
              {
                opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
                transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }],
              },
            ]}
          />
          <View pointerEvents="none" style={[tr.ring, { left: hole.x, top: hole.y, width: hole.w, height: hole.h, opacity: 1 }]} />
          <Pressable accessibilityLabel={t(step.title)} style={{ position: 'absolute', left: hole.x, top: hole.y, width: hole.w, height: hole.h }} onPress={() => go(i + 1)} />
        </>
      )}

      <Animated.View
        style={[tr.card, cardPos, { opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [below || !hole ? 16 : -16, 0] }) }] }]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ fontSize: 28 }}>{step.icon}</Text>
          <Text style={tr.title}>{t(step.title)}</Text>
          {!last && (
            <Pressable onPress={onDone} hitSlop={12} style={tr.skip} accessibilityRole="button">
              <Text style={tr.skipTxt}>{t('tourSkip')}</Text>
            </Pressable>
          )}
        </View>
        <Text style={tr.body}>{t(step.body)}</Text>
        <View style={tr.row}>
          <Text style={tr.count}>
            {n(i + 1)} / {n(steps.length)}
          </Text>
          <View style={{ flex: 1 }} />
          {i > 0 && (
            <Pressable onPress={() => go(i - 1)} hitSlop={8} style={tr.ghost}>
              <Text style={tr.ghostTxt}>{t('back')}</Text>
            </Pressable>
          )}
          <Pressable onPress={() => go(i + 1)} style={tr.next}>
            <Text style={tr.nextTxt}>{last ? t('tourStart') : `${t('next')} ›`}</Text>
          </Pressable>
        </View>
        <View style={tr.dots}>
          {steps.map((_, k) => (
            <View key={k} style={[tr.dot, k === i && tr.dotOn]} />
          ))}
        </View>
      </Animated.View>

    </View>
  );
}

const tr = StyleSheet.create({
  ring: { position: 'absolute', borderRadius: 18, borderWidth: 2.5, borderColor: C.gold },
  card: { position: 'absolute', left: 16, right: 16, backgroundColor: '#121a33', borderRadius: 22, padding: 18, gap: 10, borderWidth: 1, borderColor: '#5b4a22' },
  title: { color: C.gold, fontSize: 20, fontWeight: '800', flex: 1 },
  body: { color: C.text, fontSize: 15, lineHeight: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  count: { color: C.muted, fontSize: 13 },
  ghost: { paddingHorizontal: 14, paddingVertical: 10 },
  ghostTxt: { color: C.muted, fontWeight: '700', fontSize: 15 },
  next: { backgroundColor: C.gold, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 11 },
  nextTxt: { color: '#1b1408', fontWeight: '800', fontSize: 15 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ffffff30' },
  dotOn: { backgroundColor: C.gold, width: 18 },
  skip: { borderRadius: 12, borderWidth: 1, borderColor: '#ffffff30', paddingHorizontal: 10, paddingVertical: 6, alignSelf: 'flex-start' },
  skipTxt: { color: '#d7dbe6', fontWeight: '700', fontSize: 12 },
});
