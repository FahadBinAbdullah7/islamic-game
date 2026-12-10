import { Card, C, DuaBlock, Screen, Txt, s } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

export default function JournalScreen() {
  const { t } = useT();
  const journal = useApp((x) => x.journal);
  const entries = Object.entries(journal).sort((a, b) => b[1].first.localeCompare(a[1].first));
  return (
    <Screen title={t('journal')}>
      {entries.length === 0 && <Txt style={[s.muted, { textAlign: 'center', marginTop: 40 }]}>{t('emptyJournal')}</Txt>}
      {entries.map(([id, e]) => (
        <Card key={id} style={{ gap: 6 }}>
          <DuaBlock id={id} />
          <Txt style={{ color: C.gold, fontSize: 12 }}>{t('read', { n: e.count })}</Txt>
        </Card>
      ))}
    </Screen>
  );
}
