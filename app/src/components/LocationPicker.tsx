import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useT } from '@/lib/i18n';
import { locateMe } from '@/lib/location';
import { CITIES, defaultsForLocation } from '@/lib/prayer';
import { useApp } from '@/lib/store';
import { Button, C, Txt, s } from './ui';

export function LocationPicker({ onDone }: { onDone?: () => void }) {
  const { t } = useT();
  const setApp = useApp((x) => x.set);
  const current = useApp((x) => x.location);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  const apply = (loc: { lat: number; lng: number; label: string }) => {
    setApp({ location: loc, ...defaultsForLocation(loc.lat, loc.lng) });
    onDone?.();
  };

  return (
    <View style={{ gap: 10 }}>
      <Button
        label={busy ? t('locating') : t('useMyLocation')}
        disabled={busy}
        onPress={async () => {
          setBusy(true);
          setErr(false);
          try {
            const loc = await locateMe();
            if (loc) apply(loc);
            else setErr(true);
          } catch {
            setErr(true);
          } finally {
            setBusy(false);
          }
        }}
      />
      {err && <Txt style={{ color: C.danger }}>{t('locDenied')}</Txt>}
      <Txt style={s.muted}>{t('orPickCity')}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {CITIES.map((c) => {
          const active = current?.label === c.label;
          return (
            <Pressable
              key={c.label}
              onPress={() => apply(c)}
              style={{
                paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
                borderWidth: 1, borderColor: active ? C.gold : C.line, backgroundColor: active ? '#2a2414' : C.card,
              }}
            >
              <Text style={{ color: active ? C.gold : C.text }}>{c.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Txt style={s.muted}>{t('locationNote')}</Txt>
    </View>
  );
}

export function LangPicker() {
  const lang = useApp((x) => x.lang);
  const setApp = useApp((x) => x.set);
  const opts = [
    { id: 'en', label: 'English' },
    { id: 'bn', label: 'বাংলা' },
    { id: 'ar', label: 'العربية' },
  ] as const;
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {opts.map((o) => (
        <Pressable
          key={o.id}
          onPress={() => setApp({ lang: o.id })}
          style={{
            flex: 1, paddingVertical: 12, borderRadius: 14, alignItems: 'center',
            borderWidth: 1, borderColor: lang === o.id ? C.gold : C.line, backgroundColor: lang === o.id ? '#2a2414' : C.card,
          }}
        >
          <Text style={{ color: lang === o.id ? C.gold : C.text, fontSize: 16 }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
