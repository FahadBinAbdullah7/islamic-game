import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Animated, Easing, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { dua as getDua, translit } from '@/content/duas';
import { sourceLinks } from '@/content/feelings';
import { useT } from '@/lib/i18n';

export const C = {
  bg: '#0e1315',
  card: '#172024',
  cardHi: '#1f2b30',
  line: '#2a383d',
  text: '#f1ede4',
  muted: '#9aa7a3',
  gold: '#e8c27a',
  green: '#7fc47a',
  amber: '#e0a040',
  danger: '#c46a5a',
};

/** Root wrapper: safe area + RTL direction for Arabic (no app reload needed). */
export function Screen({
  children,
  scroll = true,
  title,
  back = true,
  scrollRef,
  onScroll,
}: {
  children: ReactNode;
  scroll?: boolean;
  title?: string;
  back?: boolean;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  onScroll?: (y: number) => void;
}) {
  const { rtl, t } = useT();
  return (
    <SafeAreaView style={[s.root, { direction: rtl ? 'rtl' : 'ltr' }]} edges={['top', 'bottom']}>
      {(title || back) && (
        <View style={s.header}>
          {back && router.canGoBack() ? (
            <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('back')}>
              <Text style={s.backTxt}>{rtl ? '→' : '←'}</Text>
            </Pressable>
          ) : (
            <View style={{ width: 24 }} />
          )}
          {title ? <Txt style={s.title}>{title}</Txt> : null}
          <View style={{ width: 24 }} />
        </View>
      )}
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={s.content}
          onScroll={onScroll ? (e) => onScroll(e.nativeEvent.contentOffset.y) : undefined}
          scrollEventThrottle={32}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{children}</View>
      )}
    </SafeAreaView>
  );
}

/** Text that follows the UI direction (Arabic right-aligned). */
export function Txt({ style, children, numberOfLines }: { style?: TextStyle | TextStyle[]; children: ReactNode; numberOfLines?: number }) {
  const { rtl } = useT();
  return (
    <Text numberOfLines={numberOfLines} style={[{ color: C.text, textAlign: rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }, style as TextStyle]}>
      {children}
    </Text>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: ViewStyle | ViewStyle[]; onPress?: () => void }) {
  if (onPress)
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [s.card, style as ViewStyle, pressed && { backgroundColor: C.cardHi }]}>
        {children}
      </Pressable>
    );
  return <View style={[s.card, style as ViewStyle]}>{children}</View>;
}

export function Button({ label, onPress, kind = 'primary', disabled }: { label: string; onPress: () => void; kind?: 'primary' | 'ghost'; disabled?: boolean }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [s.btn, kind === 'ghost' && s.btnGhost, (pressed || disabled) && { opacity: 0.6 }]}
    >
      <Text style={[s.btnTxt, kind === 'ghost' && { color: C.gold }]}>{label}</Text>
    </Pressable>
  );
}

/** A dua: Arabic (always RTL), transliteration, translation in UI language, source. */
export function DuaBlock({ id, compact }: { id: string; compact?: boolean; links?: boolean }) {
  const { lang, t, l } = useT();
  const d = getDua(id);
  return (
    <View style={{ gap: 8 }}>
      <Text style={[s.arabic, compact && { fontSize: 24, lineHeight: 44 }]}>{d.ar}</Text>
      <Txt style={lang === 'bn' ? [s.translit, { fontStyle: 'normal' }] : s.translit}>{translit(d, lang)}</Txt>
      {lang !== 'ar' && <Txt style={s.meaning}>{lang === 'bn' ? d.bn : d.en}</Txt>}
      {!compact && (
        <Txt style={s.meta}>
          {t('when')}: {l(d.when)}
          {'\n'}
          {t('source')}: {d.source}
        </Txt>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        {/* every dua carries a link to its source, wherever it is shown */}
        <SourceLinks source={d.source} arabic={d.ar} />
        <ShareDua id={id} />
      </View>
    </View>
  );
}

/** share a dua as text to WhatsApp, Facebook, Messenger… through the phone's share sheet */
export function ShareDua({ id }: { id: string }) {
  const { lang, t } = useT();
  const d = getDua(id);
  const share = () => {
    const meaning = lang === 'bn' ? d.bn : d.en;
    const refs = sourceLinks(d.source).map((r) => r.url);
    const message = [d.ar, '', translit(d, lang), lang !== 'ar' ? `“${meaning}”` : '', '', `📖 ${d.source}`, ...refs, '', `— ${t('sharedFrom')}`]
      .filter((x, i, a) => x !== '' || a[i - 1] !== '')
      .join('\n');
    Share.share({ message }).catch(() => {});
  };
  return (
    <Pressable
      onPress={share}
      accessibilityRole="button"
      accessibilityLabel={t('share')}
      hitSlop={6}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#2f4a33',
          backgroundColor: pressed ? '#1d3325' : '#14271c',
        },
      ]}
    >
      <Text style={{ color: C.green, fontSize: 12, fontWeight: '600' }}>{t('share')}</Text>
    </Pressable>
  );
}

/** tappable references that open quran.com / sunnah.com */
export function SourceLinks({ source, arabic }: { source: string; arabic?: string }) {
  const refs = sourceLinks(source, arabic);
  if (!refs.length) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {refs.map((r) => (
        <Pressable
          key={r.url}
          onPress={() => Linking.openURL(r.url)}
          accessibilityRole="link"
          style={({ pressed }) => [
            {
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#5b4a22',
              backgroundColor: pressed ? '#2a2414' : '#1a1710',
            },
          ]}
        >
          <Text style={{ color: C.gold, fontSize: 12, fontWeight: '600' }}>{r.label} ↗</Text>
        </Pressable>
      ))}
    </View>
  );
}

export const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 10 },
  backTxt: { color: C.gold, fontSize: 24 },
  title: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  content: { padding: 18, gap: 14, paddingBottom: 40 },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.line },
  btn: { backgroundColor: C.gold, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.gold },
  btnTxt: { color: '#1b1408', fontWeight: '700', fontSize: 16 },
  arabic: { color: C.text, fontSize: 28, lineHeight: 52, textAlign: 'center', writingDirection: 'rtl' },
  translit: { color: C.gold, fontSize: 15, fontStyle: 'italic', textAlign: 'center' },
  meaning: { color: C.text, fontSize: 15, lineHeight: 22, textAlign: 'center', opacity: 0.9 },
  meta: { color: C.muted, fontSize: 12, lineHeight: 18 },
  h1: { fontSize: 26, fontWeight: '700' },
  muted: { color: C.muted, fontSize: 13 },
});

/** content that rises and fades in, one item after another (i = its place in line) */
export function Rise({ i = 0, children, style }: { i?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 520, delay: 70 * i, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, i]);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }] }]}>{children}</Animated.View>;
}

/** a pressable that gives a soft springy squeeze, and a little pop when it becomes selected */
export function Springy({
  onPress,
  selected,
  style,
  children,
  accessibilityRole,
  accessibilityState,
}: {
  onPress: () => void;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  accessibilityRole?: 'button' | 'checkbox';
  accessibilityState?: { checked?: boolean };
}) {
  const sc = useState(() => new Animated.Value(1))[0];
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (selected)
      Animated.sequence([
        Animated.spring(sc, { toValue: 1.07, friction: 4, tension: 160, useNativeDriver: true }),
        Animated.spring(sc, { toValue: 1, friction: 5, useNativeDriver: true }),
      ]).start();
  }, [selected, sc]);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => Animated.spring(sc, { toValue: 0.95, friction: 6, tension: 200, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(sc, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }).start()}
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
    >
      <Animated.View style={[style, { transform: [{ scale: sc }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
