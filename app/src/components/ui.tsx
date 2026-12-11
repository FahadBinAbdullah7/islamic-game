import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { dua as getDua, translit } from '@/content/duas';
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
export function Screen({ children, scroll = true, title, back = true }: { children: ReactNode; scroll?: boolean; title?: string; back?: boolean }) {
  const { rtl, t } = useT();
  const Body = scroll ? ScrollView : View;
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
      <Body style={{ flex: 1 }} contentContainerStyle={scroll ? s.content : undefined}>
        {children}
      </Body>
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
export function DuaBlock({ id, compact }: { id: string; compact?: boolean }) {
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
