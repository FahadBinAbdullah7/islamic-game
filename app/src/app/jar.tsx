import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Button, C, Card, DuaBlock, Rise, Screen, SourceLinks, Springy, Txt, s } from '@/components/ui';
import { upcomingEvents } from '@/content/events';
import { JAR_CATS, JAR_GROUPS, JAR_HADITH, JAR_HADITH_SOURCE, JAR_STATUS, weekDua, type JarCat, type JarStatus } from '@/content/jar';
import { dateKey, fromKey, HIJRI_MONTHS, startOfDay, toHijri } from '@/lib/hijri';
import { named, useT } from '@/lib/i18n';
import { useApp, type JarDua } from '@/lib/store';

/**
 * The Dua Jar. A dua, once sealed, is not shown again: only how many are inside. Every week a
 * fitting authentic dua comes for what you sealed, every month the jar asks (by date and kind,
 * never the words) whether Allah answered, and at the Hijri new year the jar opens.
 */

const rnd = (k: number) => {
  const x = Math.sin(k * 77.3 + 9.1) * 43758.5453;
  return x - Math.floor(x);
};

/** the glass jar: a light for every dua and line of thanks; a paper slip flies in when one is sealed */
function JarArt({ lights, seal, bump }: { lights: number; seal: Animated.Value; bump: Animated.Value }) {
  const glow = useState(() => new Animated.Value(0))[0];
  const twinkle = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 2200, useNativeDriver: true }),
      ]),
    );
    const b = Animated.loop(Animated.timing(twinkle, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [glow, twinkle]);
  const n = Math.min(40, lights);
  return (
    <View style={{ alignItems: 'center', height: 230 }}>
      <Animated.View
        style={{
          position: 'absolute',
          top: 40,
          width: 170,
          height: 170,
          borderRadius: 85,
          backgroundColor: C.gold,
          opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.05, 0.18] }),
        }}
      />
      <Animated.View style={{ transform: [{ scale: bump.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.06, 1] }) }] }}>
        <Svg width={170} height={210} viewBox="0 0 170 210">
          <Defs>
            <LinearGradient id="glass" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#ffffff" stopOpacity={0.2} />
              <Stop offset="0.5" stopColor="#ffffff" stopOpacity={0.05} />
              <Stop offset="1" stopColor="#ffffff" stopOpacity={0.15} />
            </LinearGradient>
            <RadialGradient id="light" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#fff6d6" />
              <Stop offset="1" stopColor="#e3b04b" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x={52} y={14} width={66} height={16} rx={5} fill="#8a6a3a" />
          <Rect x={58} y={30} width={54} height={10} fill="url(#glass)" stroke="#ffffff40" />
          <Path d="M58 40 Q30 50 30 84 V174 Q30 196 52 196 H118 Q140 196 140 174 V84 Q140 50 112 40 Z" fill="url(#glass)" stroke="#ffffff55" strokeWidth={2} />
          {Array.from({ length: n }, (_, k) => (
            <Circle key={k} cx={45 + rnd(k) * 80} cy={186 - rnd(k + 40) * (40 + n * 3.2)} r={5 + rnd(k + 9) * 4} fill="url(#light)" />
          ))}
          <Path d="M42 74 Q38 114 42 164" stroke="#ffffff35" strokeWidth={4} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
      {/* a few lights drift up inside the glass */}
      {Array.from({ length: Math.min(6, n) }, (_, k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute',
            left: 60 + rnd(k + 3) * 50,
            top: 150,
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: '#fff3c4',
            opacity: Animated.modulo(Animated.add(twinkle, k / 6), 1).interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.9, 0.4, 0] }),
            transform: [{ translateY: Animated.modulo(Animated.add(twinkle, k / 6), 1).interpolate({ inputRange: [0, 1], outputRange: [0, -90] }) }],
          }}
        />
      ))}
      {/* the sealed slip: folds, flies up and drops in through the neck */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          width: 70,
          height: 46,
          borderRadius: 6,
          backgroundColor: '#f6ecd2',
          borderWidth: 1,
          borderColor: '#c9b48a',
          opacity: seal.interpolate({ inputRange: [0, 0.05, 0.85, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateY: seal.interpolate({ inputRange: [0, 0.55, 1], outputRange: [230, -10, 60] }) },
            { rotate: seal.interpolate({ inputRange: [0, 0.55, 1], outputRange: ['-8deg', '10deg', '0deg'] }) },
            { scale: seal.interpolate({ inputRange: [0, 0.55, 1], outputRange: [1, 0.6, 0.25] }) },
          ],
        }}
      >
        <View style={{ margin: 8, height: 3, borderRadius: 2, backgroundColor: '#c9b48a' }} />
        <View style={{ marginHorizontal: 8, height: 3, borderRadius: 2, backgroundColor: '#c9b48a', width: 34 }} />
      </Animated.View>
    </View>
  );
}

export default function JarScreen() {
  const { t, l, n, lang } = useT();
  const userName = useApp((x) => x.name);
  const hijriOffset = useApp((x) => x.hijriOffset);
  const jar = useApp((x) => x.jar) ?? { duas: [], thanks: [], opened: 0 };
  const jarAdd = useApp((x) => x.jarAdd);
  const jarThank = useApp((x) => x.jarThank);
  const jarOpened = useApp((x) => x.jarOpened);
  const today = dateKey(startOfDay(new Date()));
  const h = toHijri(fromKey(today), hijriOffset);
  const monthKey = `${h.year}-${h.month}`;
  // the week number decides this week's duas (from the date, so it is stable all week)
  const week = Math.floor(fromKey(today).getTime() / (7 * 86_400_000));

  const [text, setText] = useState('');
  const [cat, setCat] = useState<JarCat>('other');
  const [thanks, setThanks] = useState('');
  const [reel, setReel] = useState<number | null>(null);
  const [justSealed, setJustSealed] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const dRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const tRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const seal = useState(() => new Animated.Value(0))[0];
  const bump = useState(() => new Animated.Value(0))[0];
  const todayThanks = jar.thanks.find((x) => x.at === today);

  // when the jar opens next: the coming 1 Muharram
  const opens = useMemo(() => upcomingEvents(fromKey(today), hijriOffset).find((e) => e.id === 'new_year'), [today, hijriOffset]);
  const thisYear = jar.duas.filter((d) => d.hy === h.year);
  const waitingCats = [...new Set(jar.duas.filter((d) => d.status === 'waiting').map((d) => d.cat))].slice(0, 3);
  const counts = JAR_CATS.map((c) => ({ c, k: thisYear.filter((d) => d.cat === c.id).length })).filter((x) => x.k > 0);
  // once a month, from the month after sealing: has Allah answered? (by date and kind only)
  const due = jar.duas.filter((d) => {
    const hh = toHijri(fromKey(d.at), hijriOffset);
    return d.status === 'waiting' && d.asked !== monthKey && `${hh.year}-${hh.month}` !== monthKey;
  });
  // the new Hijri year has come and last year's jar is still closed
  const lastYear = h.year - 1;
  const newYearOpen =
    h.month === 1 && jar.opened < lastYear && (jar.duas.some((d) => d.hy <= lastYear) || jar.thanks.some((x) => toHijri(fromKey(x.at), hijriOffset).year <= lastYear));

  const doSeal = () => {
    const words = text.trim();
    if (!words) return;
    scroll.current?.scrollTo({ y: 0, animated: true });
    dRef.current?.clear();
    setText('');
    seal.setValue(0);
    bump.setValue(0);
    Animated.sequence([
      Animated.delay(350),
      Animated.timing(seal, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.timing(bump, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start(() => {
      jarAdd({ text: words, cat, at: today, hy: h.year });
      setJustSealed(true);
    });
  };

  return (
    <Screen title={t('jarTitle')} scrollRef={scroll}>
      <JarArt lights={jar.duas.length + jar.thanks.length} seal={seal} bump={bump} />
      <Rise i={0}>
        <Text style={js.count}>{jar.duas.length === 1 ? t('jarSealedOne') : t('jarSealedCount', { n: n(jar.duas.length) })}</Text>
        {opens && <Txt style={[s.muted, { textAlign: 'center', marginTop: 4 }]}>{t('jarOpensIn', { y: n(h.year + 1), d: n(opens.days) })}</Txt>}
        {justSealed && <Txt style={[js.sealedNote, { marginTop: 10 }]}>{t('jarSealedNote')}</Txt>}
      </Rise>

      {newYearOpen && (
        <Rise i={1}>
          <Springy onPress={() => setReel(lastYear)} style={js.newYear} accessibilityRole="button">
            <Text style={js.newYearTxt}>{t('jarNewYear', { y: n(lastYear) })}</Text>
            <Text style={{ color: '#1b1408', fontSize: 22, fontWeight: '800' }}>›</Text>
          </Springy>
        </Rise>
      )}

      {/* the monthly question, for each dua whose month has turned */}
      {due.map((d, k) => (
        <Rise key={d.id} i={2 + k}>
          <MonthAsk d={d} monthKey={monthKey} />
        </Rise>
      ))}

      {/* one line of thanks a day */}
      <Rise i={3}>
        <Card style={{ gap: 10 }}>
          <Txt style={js.head}>{named(t('jarThanksAsk'), userName, lang)}</Txt>
          {todayThanks ? (
            <Txt style={js.thanks}>{t('jarThanksKept')}</Txt>
          ) : (
            <>
              <TextInput ref={tRef} onChangeText={setThanks} placeholder={t('jarThanksHint')} placeholderTextColor={C.muted} style={js.input} maxLength={120} />
              <Button
                label={t('jarThanksSave')}
                disabled={!thanks.trim()}
                onPress={() => {
                  jarThank(today, thanks.trim());
                  tRef.current?.clear();
                  setThanks('');
                  bump.setValue(0);
                  Animated.timing(bump, { toValue: 1, duration: 420, useNativeDriver: true }).start();
                }}
              />
            </>
          )}
        </Card>
      </Rise>

      {/* seal a dua */}
      <Rise i={4}>
        <Card style={{ gap: 10 }}>
          <Txt style={js.head}>{t('jarDuaAsk')}</Txt>
          <TextInput
            ref={dRef}
            onChangeText={setText}
            placeholder={t('jarDuaHint')}
            placeholderTextColor={C.muted}
            style={[js.input, { minHeight: 70, textAlignVertical: 'top' }]}
            maxLength={160}
            multiline
          />
          <Txt style={[s.muted, { fontSize: 12 }]}>{t('jarPickKind')}</Txt>
          {JAR_GROUPS.map((g) => (
            <View key={g.id} style={{ gap: 6 }}>
              <Text style={js.groupTxt}>{l(g.label)}</Text>
              <View style={js.chips}>
                {JAR_CATS.filter((c) => c.group === g.id).map((c) => (
                  <Springy key={c.id} onPress={() => setCat(c.id)} selected={cat === c.id} style={[js.chip, cat === c.id && js.chipOn]}>
                    <Text style={[js.chipTxt, cat === c.id && { color: '#1b1408' }]}>{`${c.icon} ${l(c.label)}`}</Text>
                  </Springy>
                ))}
              </View>
            </View>
          ))}
          <Txt style={[s.muted, { fontSize: 12 }]}>{t('jarHalal')}</Txt>
          <Button label={t('jarSeal')} disabled={!text.trim()} onPress={doSeal} />
          <Txt style={[s.muted, { fontSize: 11, textAlign: 'center' }]}>{t('jarHidden')}</Txt>
        </Card>
      </Rise>

      {/* what is inside, by kind only */}
      {counts.length > 0 && (
        <Rise i={5}>
          <Txt style={js.section}>{t('jarInside', { y: n(h.year) })}</Txt>
          <View style={[js.chips, { marginTop: 8 }]}>
            {counts.map(({ c, k }) => (
              <View key={c.id} style={js.countChip}>
                <Text style={js.countTxt}>
                  {c.icon} {l(c.label)} · {n(k)}
                </Text>
              </View>
            ))}
          </View>
        </Rise>
      )}

      {/* this week's duas for the kinds still waiting */}
      {waitingCats.length > 0 && (
        <Rise i={6}>
          <Txt style={js.section}>{t('jarWeekDuas')}</Txt>
          {waitingCats.map((c) => {
            const label = JAR_CATS.find((x) => x.id === c)?.label;
            return (
              <Card key={c} style={{ gap: 6, marginTop: 10 }}>
                <Text style={js.kind}>{label ? l(label) : ''}</Text>
                <DuaBlock id={weekDua(c, week)} compact />
              </Card>
            );
          })}
        </Rise>
      )}

      <Rise i={7}>
        <View style={js.hadith}>
          <Txt style={{ lineHeight: 21 }}>{l(JAR_HADITH)}</Txt>
          <SourceLinks source={JAR_HADITH_SOURCE} />
        </View>
      </Rise>
      <Txt style={[s.muted, { textAlign: 'center', fontSize: 11 }]}>{t('jarPrivate')}</Txt>

      {reel !== null && (
        <Reel
          year={reel}
          duas={jar.duas.filter((d) => d.hy === reel)}
          thanks={jar.thanks.filter((x) => toHijri(fromKey(x.at), hijriOffset).year === reel)}
          onClose={() => {
            jarOpened(reel);
            setReel(null);
          }}
        />
      )}
    </Screen>
  );
}

/** "the dua you sealed on 3 Rajab — did Allah answer it?" without showing its words */
function MonthAsk({ d, monthKey }: { d: JarDua; monthKey: string }) {
  const { t, l, n, lang } = useT();
  const hijriOffset = useApp((x) => x.hijriOffset);
  const jarMark = useApp((x) => x.jarMark);
  const hh = toHijri(fromKey(d.at), hijriOffset);
  const kind = JAR_CATS.find((c) => c.id === d.cat)?.label;
  return (
    <Card style={{ gap: 10, borderColor: '#5b4a22' }}>
      <Txt style={{ fontWeight: '700', lineHeight: 21 }}>{t('jarAskSealed', { d: `${n(hh.day)} ${HIJRI_MONTHS[lang][hh.month - 1]} ${n(hh.year)}`, k: kind ? l(kind) : '' })}</Txt>
      <View style={js.chips}>
        {(['yes', 'better', 'waiting', 'let_go'] as JarStatus[]).map((st) => (
          <Springy key={st} onPress={() => jarMark(d.id, st, monthKey)} style={js.chip}>
            <Text style={js.chipTxt}>{l(JAR_STATUS[st])}</Text>
          </Springy>
        ))}
      </View>
    </Card>
  );
}

/** the jar opens: a short reel of the year's duas and thanks */
function Reel({ year, duas, thanks, onClose }: { year: number; duas: JarDua[]; thanks: { at: string; text: string }[]; onClose: () => void }) {
  const { t, l, n, lang } = useT();
  const hijriOffset = useApp((x) => x.hijriOffset);
  const when = (k: string) => {
    const hh = toHijri(fromKey(k), hijriOffset);
    return `${n(hh.day)} ${HIJRI_MONTHS[lang][hh.month - 1]} ${n(hh.year)} · ${fromKey(k).toLocaleDateString(lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  };
  const answered = duas.filter((d) => d.status === 'yes').length;
  const better = duas.filter((d) => d.status === 'better').length;
  const waiting = duas.filter((d) => d.status === 'waiting').length;
  const slides: { title: string; body: string; foot?: string }[] = [
    { title: t('reelYear', { y: n(year) }), body: t('reelSummary', { d: n(duas.length), a: n(answered), b: n(better), w: n(waiting), g: n(thanks.length) }) },
    ...duas.map((d) => ({ title: l(JAR_STATUS[d.status]), body: `“${d.text}”`, foot: when(d.at) })),
    ...thanks.slice(0, 30).map((x) => ({ title: t('reelThanks'), body: `“${x.text}”`, foot: when(x.at) })),
    { title: t('reelEnd'), body: t('reelEndBody') },
  ];
  const [k, setK] = useState(0);
  const v = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    const timer = setTimeout(() => setK((x) => Math.min(slides.length - 1, x + 1)), 4200);
    return () => clearTimeout(timer);
  }, [k, v, slides.length]);
  const sl = slides[k];
  return (
    <Modal visible animationType="fade" onRequestClose={onClose}>
      <View style={js.reel}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={js.reelDots}>
            {slides.map((_, i) => (
              <View key={i} style={[js.reelDot, i <= k && { backgroundColor: C.gold }]} />
            ))}
          </View>
          <Pressable style={{ flex: 1, justifyContent: 'center', padding: 28 }} onPress={() => (k < slides.length - 1 ? setK(k + 1) : onClose())}>
            <Animated.View
              style={{
                gap: 16,
                opacity: v,
                transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }],
              }}
            >
              <Text style={js.reelTitle}>{sl.title}</Text>
              <Text style={js.reelBody}>{sl.body}</Text>
              {sl.foot && <Text style={js.reelFoot}>{sl.foot}</Text>}
            </Animated.View>
          </Pressable>
          <View style={{ padding: 20 }}>
            <Button kind="ghost" label={k < slides.length - 1 ? t('reelSkip') : t('close')} onPress={onClose} />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const js = StyleSheet.create({
  count: { color: C.gold, fontSize: 20, fontWeight: '800', textAlign: 'center' },
  sealedNote: { color: C.green, textAlign: 'center', fontSize: 13, lineHeight: 19 },
  head: { fontSize: 16, fontWeight: '700' },
  input: { color: C.text, fontSize: 15, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#0f1420' },
  thanks: { color: C.gold, fontSize: 14, lineHeight: 21 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  chipOn: { backgroundColor: C.gold, borderColor: C.gold },
  chipTxt: { color: C.text, fontSize: 13, fontWeight: '600' },
  groupTxt: { color: C.gold, fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginTop: 4 },
  countChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, backgroundColor: '#2a2414', borderWidth: 1, borderColor: '#5b4a22' },
  countTxt: { color: C.gold, fontSize: 13, fontWeight: '700' },
  kind: { color: C.muted, fontSize: 12, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  hadith: { backgroundColor: '#14271c', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#2f4a33', gap: 10 },
  section: { fontSize: 13, fontWeight: '700', color: C.muted, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 6 },
  newYear: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.gold, borderRadius: 16, padding: 16 },
  newYearTxt: { color: '#1b1408', fontSize: 15, fontWeight: '800', flex: 1 },
  reel: { flex: 1, backgroundColor: '#05070f' },
  reelDots: { flexDirection: 'row', gap: 4, paddingHorizontal: 16, paddingTop: 12 },
  reelDot: { flex: 1, height: 3, borderRadius: 2, backgroundColor: '#ffffff25' },
  reelTitle: { color: C.gold, fontSize: 15, fontWeight: '800', letterSpacing: 1.5, textTransform: 'uppercase', textAlign: 'center' },
  reelBody: { color: '#fff', fontSize: 24, lineHeight: 34, fontWeight: '700', textAlign: 'center' },
  reelFoot: { color: C.muted, fontSize: 13, textAlign: 'center' },
});
