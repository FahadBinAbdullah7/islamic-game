import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GARDEN_DRAW, GardenView, type GardenMode } from '@/components/GardenView';
import { C, Screen, Txt, s } from '@/components/ui';
import { useT, type StrKey } from '@/lib/i18n';
import { useApp, type GardenKind } from '@/lib/store';

// what each thing is earned by, drawn the way it grows in the garden
const LEGEND: { kind: GardenKind; also?: GardenKind[]; draw: () => React.ReactNode }[] = [
  { kind: 'tree', draw: () => <GARDEN_DRAW.Tree v={0} /> },
  { kind: 'flower', draw: () => <GARDEN_DRAW.Flower v={1} /> },
  { kind: 'lantern', also: ['bench', 'stream'], draw: () => <GARDEN_DRAW.Lantern /> },
  { kind: 'palm', draw: () => <GARDEN_DRAW.Palm /> },
  { kind: 'star', draw: () => <GARDEN_DRAW.Sparkle /> },
  { kind: 'crescent', draw: () => <GARDEN_DRAW.Crescent /> },
];

export default function GardenScreen() {
  const { t, n } = useT();
  const garden = useApp((x) => x.garden);
  const hour = new Date().getHours();
  const [mode, setMode] = useState<GardenMode>(hour >= 6 && hour < 18 ? 'day' : 'night');
  const count = (k: GardenKind) => garden.filter((g) => g.kind === k).length;

  return (
    <Screen title={t('garden')}>
      <View style={g.scene}>
        <GardenView items={garden} mode={mode} height={380} />
        <View style={g.toggle}>
          {(['day', 'night'] as const).map((m) => (
            <Pressable key={m} onPress={() => setMode(m)} style={[g.tBtn, mode === m && g.tOn]}>
              <Text style={[g.tTxt, mode === m && { color: '#1b1408' }]}>{m === 'day' ? `☀︎ ${t('dayView')}` : `☾ ${t('nightView')}`}</Text>
            </Pressable>
          ))}
        </View>
        <View style={g.count}>
          <Text style={g.countTxt}>🌱 {t('gardenCount', { n: n(garden.length) })}</Text>
        </View>
      </View>

      {garden.length === 0 && <Txt style={[s.muted, { textAlign: 'center' }]}>{t('emptyGarden')}</Txt>}

      <Txt style={g.head}>{t('gardenHow')}</Txt>
      <View style={g.grid}>
        {LEGEND.map(({ kind, also, draw }) => {
          const total = count(kind) + (also ?? []).reduce((a, k) => a + count(k), 0);
          return (
            <View key={kind} style={g.cell}>
              <View style={g.art}>
                <View style={{ transform: [{ scale: kind === 'tree' || kind === 'palm' ? 0.5 : kind === 'lantern' ? 0.7 : 1.2 }] }}>{draw()}</View>
              </View>
              <View style={{ flex: 1 }}>
                <Txt style={{ fontWeight: '700', fontSize: 14 }}>{t(`g_${kind}` as StrKey)}</Txt>
                <Txt style={s.muted}>× {n(total)}</Txt>
              </View>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const g = StyleSheet.create({
  scene: { borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: C.line },
  toggle: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', backgroundColor: '#00000055', borderRadius: 18, padding: 3 },
  tBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },
  tOn: { backgroundColor: C.gold },
  tTxt: { color: '#fff', fontSize: 13, fontWeight: '600' },
  count: { position: 'absolute', bottom: 12, left: 12, backgroundColor: '#00000066', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  countTxt: { color: '#fff', fontSize: 13, fontWeight: '600' },
  head: { fontSize: 13, fontWeight: '700', color: C.muted, letterSpacing: 1, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 10 },
  art: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#ffffff0d', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
