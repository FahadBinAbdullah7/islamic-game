import { router, useLocalSearchParams } from 'expo-router';
import { memo, useDeferredValue, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, C, DuaBlock, Screen, Springy, Txt, s, Rise } from '@/components/ui';
import { FEELINGS, searchFeelings, type Feeling } from '@/content/feelings';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { dayId } from '@/content/today';

/** a dua card that slides in, one after another */
function Appear({ i, children }: { i: number; children: React.ReactNode }) {
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 380, delay: i * 90, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, i]);
  return <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }}>{children}</Animated.View>;
}

/** a small drawn magnifier (no emoji) */
function SearchGlyph() {
  return (
    <View style={{ width: 18, height: 18 }}>
      <View style={{ position: 'absolute', left: 1, top: 1, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: C.muted }} />
      <View style={{ position: 'absolute', left: 11, top: 11, width: 7, height: 2, borderRadius: 1, backgroundColor: C.muted, transform: [{ rotate: '45deg' }] }} />
    </View>
  );
}

export default function JournalScreen() {
  const { t, n } = useT();
  const params = useLocalSearchParams<{ feeling?: string }>();
  const [typed, setQ] = useState('');
  const q = useDeferredValue(typed);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [open, setOpen] = useState<string | null>(params.feeling ?? null);
  const setApp = useApp((x) => x.set);
  // a feeling opened is a feeling given: today's duas are drawn from it
  const feel = (id: string) => {
    const s = useApp.getState();
    const day = dayId();
    const ids = s.felt?.day === day ? s.felt.ids.filter((x) => x !== id) : [];
    setApp({ felt: { day, ids: [...ids, id] } });
  };

  const searching = q.trim().length > 0;
  const found = searching ? searchFeelings(q) : FEELINGS;
  // a single search match opens by itself
  const shown = open ?? (searching && found.length === 1 ? found[0].id : null);

  return (
    <Screen title={t('journal')}>
      <Txt style={fs.hello}>{t('howFeel')}</Txt>
      <Txt style={[s.muted, { marginTop: -6 }]}>{t('feelHint')}</Txt>
      <View style={fs.searchBox}>
        <SearchGlyph />
        <TextInput
          ref={input}
          onChangeText={(x) => {
            setQ(x);
            setOpen(null);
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

      <Txt style={fs.section}>{searching ? t('feelResults', { n: n(found.length) }) : t('allFeelings')}</Txt>
      {found.length === 0 && <Txt style={[s.muted, { textAlign: 'center' }]}>{t('noMatch')}</Txt>}

      <View style={fs.list}>
        {found.map((f, k) => (
          <Rise key={f.id} i={Math.min(k, 12)}>
            <FeelingRow
              f={f}
              last={k === found.length - 1}
              open={shown === f.id}
              onPress={() => {
                if (shown !== f.id) feel(f.id);
                setOpen(shown === f.id ? null : f.id);
              }}
            />
          </Rise>
        ))}
      </View>

      <Collected />
    </Screen>
  );
}

/** one feeling in the list; tap to open its duas right below it */
function FeelingRow({ f, open, last, onPress }: { f: Feeling; open: boolean; last: boolean; onPress: () => void }) {
  const { t, l, n } = useT();
  return (
    <View style={[!last && fs.rowLine]}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [fs.row, open && fs.rowOn, pressed && { opacity: 0.75 }]}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <View style={[fs.dot, open && { backgroundColor: C.gold }]} />
        <View style={{ flex: 1 }}>
          <Text style={[fs.rowTxt, open && { color: C.gold }]}>{l(f.name)}</Text>
          <Text style={fs.rowSub}>{t('nDuas', { n: n(f.duas.length) })}</Text>
        </View>
        <Text style={[fs.chev, open && { transform: [{ rotate: '90deg' }], color: C.gold }]}>›</Text>
      </Pressable>
      {open && (
        <View style={{ gap: 12, paddingBottom: 14, paddingHorizontal: 4 }}>
          <View style={fs.modes}>
            <View style={[fs.mode, fs.modeOn]}>
              <Text style={[fs.modeTxt, { color: '#1b1408' }]}>📖 {t('playRead')}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Springy
                onPress={() => router.push({ pathname: '/play', params: { ids: f.duas.join(','), title: l(f.name), key: `feel:${f.id}` } })}
                style={fs.mode}
                accessibilityRole="button"
              >
                <Text style={fs.modeTxt}>▶ {t('playPlay')}</Text>
              </Springy>
            </View>
          </View>
          <Txt style={[s.muted, { fontSize: 12 }]}>{t('authentic')}</Txt>
          {f.duas.map((id, i) => (
            <Appear key={id} i={i}>
              <Card style={{ gap: 6 }}>
                <DuaBlock id={id} />
              </Card>
            </Appear>
          ))}
          {f.note && (
            <View style={fs.note}>
              <Txt style={{ lineHeight: 20 }}>{l(f.note)}</Txt>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

/** the duas met in the story; kept apart so typing in the search does not redraw them */
const Collected = memo(function Collected() {
  const { t, n } = useT();
  const journal = useApp((x) => x.journal);
  const entries = Object.entries(journal).sort((a, b) => b[1].first.localeCompare(a[1].first));
  return (
    <>
      <Txt style={[fs.section, { marginTop: 14 }]}>{t('learnedDuas')}</Txt>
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
  modes: { flexDirection: 'row', gap: 10, marginTop: 4 },
  mode: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 14, borderWidth: 1, borderColor: C.gold },
  modeOn: { backgroundColor: C.gold },
  modeTxt: { color: C.gold, fontSize: 15, fontWeight: '700' },
  hello: { fontSize: 22, fontWeight: '800', color: C.gold },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14 },
  input: { flex: 1, color: C.text, fontSize: 16, paddingVertical: 12 },
  section: { fontSize: 13, fontWeight: '700', color: C.muted, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 4 },
  list: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 4 },
  rowOn: {},
  rowLine: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.line },
  rowTxt: { color: C.text, fontSize: 16, fontWeight: '600' },
  rowSub: { color: C.muted, fontSize: 12, marginTop: 2 },
  chev: { color: C.muted, fontSize: 24, fontWeight: '300' },
  note: { backgroundColor: '#14271c', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#2f4a33' },
});
