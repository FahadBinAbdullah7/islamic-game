import { Text, View } from 'react-native';
import { GardenView } from '@/components/GardenView';
import { C, Card, Screen, Txt, s } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useApp, type GardenKind } from '@/lib/store';

const ICON: Record<GardenKind, string> = {
  tree: '🌳', flower: '🌼', lantern: '🏮', bench: '🪑', stream: '💧', palm: '🌴', star: '⭐', crescent: '🌙',
};

export default function GardenScreen() {
  const { t, n } = useT();
  const garden = useApp((x) => x.garden);
  const counts = garden.reduce<Partial<Record<GardenKind, number>>>((a, g) => ({ ...a, [g.kind]: (a[g.kind] ?? 0) + 1 }), {});
  return (
    <Screen title={t('garden')}>
      <View style={{ height: 260, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: C.line }}>
        <GardenView items={garden} />
      </View>
      {garden.length === 0 ? (
        <Txt style={[s.muted, { textAlign: 'center' }]}>{t('emptyGarden')}</Txt>
      ) : (
        <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
          {(Object.keys(counts) as GardenKind[]).map((k) => (
            <Text key={k} style={{ color: C.text, fontSize: 16 }}>
              {ICON[k]} {n(counts[k]!)}
            </Text>
          ))}
        </Card>
      )}
    </Screen>
  );
}
