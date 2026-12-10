import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useT } from '@/lib/i18n';
import { checkForUpdate, installedVersion, installUpdate, updatesSupported, type Release } from '@/lib/updater';
import { Button, C, Card, Txt, s } from './ui';

/**
 * Home: auto-checks on open and shows a card only when an update exists.
 * Settings (`manual`): always shows the installed version and a "Check for updates" button.
 */
export function UpdateCard({ manual = false }: { manual?: boolean }) {
  const { t, n } = useT();
  const [rel, setRel] = useState<Release | null>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const check = useCallback(async (userAsked: boolean) => {
    setBusy(true);
    if (userAsked) setStatus(t('checking'));
    try {
      const r = await checkForUpdate();
      setRel(r);
      if (userAsked) setStatus(r ? '' : t('upToDate'));
    } catch {
      if (userAsked) setStatus(t('updateCheckFailed'));
    } finally {
      setBusy(false);
    }
  }, [t]);

  // silent check when shown
  useEffect(() => {
    let live = true;
    checkForUpdate()
      .then((r) => live && setRel(r))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!updatesSupported()) return null;
  if (!manual && !rel) return null;

  const install = async () => {
    if (!rel) return;
    setBusy(true);
    try {
      await installUpdate(rel, (f) => setStatus(t('downloading', { p: Math.round(f * 100) })));
      setStatus(t('installerOpened'));
    } catch (e) {
      setStatus(`${t('updateFailed')} ${(e as Error).message ?? ''}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={[{ gap: 10 }, rel ? { borderColor: C.gold } : {}]}>
      {rel ? (
        <>
          <Txt style={{ color: C.gold, fontWeight: '700', fontSize: 16 }}>
            🎉 {t('newVersion', { v: n(rel.version) })} <Txt style={s.muted}>({t('youHave', { v: n(rel.current) })})</Txt>
          </Txt>
          {!!rel.notes && <Txt style={s.muted}>{rel.notes.split('\n').filter((l) => l.trim()).slice(0, 4).join(' · ')}</Txt>}
          <Button label={`⬇ ${t('update')}${rel.size ? ` (${n(Math.round(rel.size / 1048576))} MB)` : ''}`} onPress={install} disabled={busy} />
        </>
      ) : (
        <View style={{ gap: 10 }}>
          <Txt>{t('appVersion', { v: n(installedVersion()) })}</Txt>
          <Button kind="ghost" label={t('checkUpdates')} onPress={() => check(true)} disabled={busy} />
        </View>
      )}
      {!!status && <Txt style={s.muted}>{status}</Txt>}
    </Card>
  );
}
