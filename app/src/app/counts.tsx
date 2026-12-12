import { StyleSheet, Text, View } from 'react-native';
import { C, Rise, Screen, Txt, s } from '@/components/ui';
import { dua, translit } from '@/content/duas';
import { dayId } from '@/content/today';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

const NONE: Record<string, number> = {};

/** today's count of each dua and dhikr, most said first; it starts again each new day */
export default function CountsScreen() {
  const { t, n, lang } = useT();
  const counts = useApp((x) => x.counts);
  const by = counts?.day === dayId() ? counts.by : NONE;
  const rows = Object.entries(by)
    .filter(([id]) => {
      try {
        return !!dua(id);
      } catch {
        return false;
      }
    })
    .sort((a, b) => b[1] - a[1]);
  const total = rows.reduce((a, [, c]) => a + c, 0);
  const top = rows[0]?.[1] ?? 1;

  return (
    <Screen title={t('countTitle')}>
      <Txt style={[s.muted, { lineHeight: 20 }]}>{t('countIntro')}</Txt>
      <View style={cs.totalBox}>
        <Text style={cs.totalNum}>{n(total)}</Text>
        <Text style={cs.totalLbl}>{t('countToday')}</Text>
      </View>
      {rows.length === 0 && <Txt style={[s.muted, { textAlign: 'center', marginTop: 12 }]}>{t('countEmpty')}</Txt>}
      {rows.map(([id, c], i) => {
        const d = dua(id);
        return (
          <Rise key={id} i={i}>
            <View style={cs.row}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={cs.ar} numberOfLines={1}>
                  {d.ar}
                </Text>
                <Text style={cs.tr} numberOfLines={1}>
                  {translit(d, lang)}
                </Text>
                <View style={cs.bar}>
                  <View style={[cs.fill, { width: `${Math.max(4, (c / top) * 100)}%` }]} />
                </View>
              </View>
              <View style={cs.count}>
                <Text style={cs.countNum}>{n(c)}</Text>
                <Text style={cs.countLbl}>{t('countTimes')}</Text>
              </View>
            </View>
          </Rise>
        );
      })}
    </Screen>
  );
}

const cs = StyleSheet.create({
  totalBox: { alignItems: 'center', paddingVertical: 18, borderRadius: 22, backgroundColor: '#123a30', borderWidth: 1, borderColor: '#2f7a5e' },
  totalNum: { color: C.gold, fontSize: 40, fontWeight: '800' },
  totalLbl: { color: '#ffffffcc', fontSize: 13.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  ar: { color: C.text, fontSize: 20, writingDirection: 'rtl', textAlign: 'left' },
  tr: { color: C.muted, fontSize: 13, fontStyle: 'italic' },
  bar: { height: 5, borderRadius: 3, backgroundColor: C.line, overflow: 'hidden', marginTop: 6 },
  fill: { height: 5, borderRadius: 3, backgroundColor: C.gold },
  count: { alignItems: 'center', minWidth: 58, paddingVertical: 6, borderRadius: 14, backgroundColor: '#2a2414' },
  countNum: { color: C.gold, fontSize: 22, fontWeight: '800' },
  countLbl: { color: C.muted, fontSize: 10.5 },
});
