import { useLocalSearchParams } from 'expo-router';
import { memo, useDeferredValue, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, C, DuaBlock, Screen, Txt, s } from '@/components/ui';
import { FEELINGS, searchFeelings, type Feeling } from '@/content/feelings';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

/** a dua card that slides in, one after another */
function Appear({ i, children }: { i: number; children: React.ReactNode }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 380, delay: i * 90, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, i]);
  return <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }}>{children}</Animated.View>;
}

export default function JournalScreen() {
  const { t, l } = useT();
  const params = useLocalSearchParams<{ feeling?: string }>();
  const [typed, setQ] = useState('');
  const q = useDeferredValue(typed);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [picked, setPicked] = useState<string | null>(params.feeling ?? null);

  const found = q.trim() ? searchFeelings(q) : FEELINGS;
  const feeling: Feeling | undefined = FEELINGS.find((f) => f.id === picked) ?? (q.trim() && found.length ? found[0] : undefined);

  return (
    <Screen title={t('journal')}>
      <Txt style={fs.hello}>{t('howFeel')}</Txt>
      <View style={fs.searchBox}>
        <Text style={{ fontSize: 16 }}>🔎</Text>
        <TextInput
          ref={input}
          onChangeText={(x) => {
            setQ(x);
            setPicked(null);
          }}
          placeholder={t('searchFeeling')}
          placeholderTextColor={C.muted}
          style={fs.input}
          autoCorrect={false}
          returnKeyType="search"
        />
        {typed.length > 0 && (
          <Pressable
            onPress={() => {
              input.current?.clear();
              setQ('');
            }}
            hitSlop={10}
          >
            <Text style={{ color: C.muted, fontSize: 18 }}>×</Text>
          </Pressable>
        )}
      </View>

      {found.length === 0 && <Txt style={[s.muted, { textAlign: 'center' }]}>{t('noMatch')}</Txt>}

      <View style={fs.chips}>
        {found.map((f) => {
          const on = feeling?.id === f.id;
          return (
            <Pressable key={f.id} onPress={() => setPicked(on ? null : f.id)} style={({ pressed }) => [fs.chip, on && fs.chipOn, pressed && { opacity: 0.8 }]}>
              <Text style={{ fontSize: 18 }}>{f.icon}</Text>
              <Text style={[fs.chipTxt, on && { color: '#1b1408' }]}>{l(f.name)}</Text>
            </Pressable>
          );
        })}
      </View>

      {feeling && (
        <View key={feeling.id} style={{ gap: 12 }}>
          <Txt style={fs.head}>
            {feeling.icon} {t('feelDuas')} · {l(feeling.name)}
          </Txt>
          <Txt style={[s.muted, { fontSize: 12 }]}>{t('authentic')}</Txt>
          {feeling.duas.map((id, i) => (
            <Appear key={id} i={i}>
              <Card style={{ gap: 6 }}>
                <DuaBlock id={id} />
              </Card>
            </Appear>
          ))}
          {feeling.note && (
            <View style={fs.note}>
              <Txt style={{ lineHeight: 20 }}>💚 {l(feeling.note)}</Txt>
            </View>
          )}
        </View>
      )}

      <Collected />
    </Screen>
  );
}

/** the duas met in the story; kept apart so typing in the search does not redraw them */
const Collected = memo(function Collected() {
  const { t, n } = useT();
  const journal = useApp((x) => x.journal);
  const entries = Object.entries(journal).sort((a, b) => b[1].first.localeCompare(a[1].first));
  return (
    <>
      <Txt style={[fs.head, { marginTop: 10 }]}>📿 {t('learnedDuas')}</Txt>
      {entries.length === 0 && <Txt style={[s.muted, { textAlign: 'center', marginTop: 10 }]}>{t('emptyJournal')}</Txt>}
      {entries.map(([id, e]) => (
        <Card key={id} style={{ gap: 6 }}>
          <DuaBlock id={id} />
          <Txt style={{ color: C.gold, fontSize: 12 }}>{t('read', { n: n(e.count) })}</Txt>
        </Card>
      ))}
    </>
  );
});

const fs = StyleSheet.create({
  hello: { fontSize: 22, fontWeight: '800', color: C.gold },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14 },
  input: { flex: 1, color: C.text, fontSize: 16, paddingVertical: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  chipOn: { backgroundColor: C.gold, borderColor: C.gold },
  chipTxt: { color: C.text, fontSize: 14, fontWeight: '600' },
  head: { fontSize: 17, fontWeight: '700' },
  note: { backgroundColor: '#14271c', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#2f4a33' },
});
