import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { AppState, Pressable, Text, TextInput, View } from 'react-native';
import { canExact, canFullScreen, openExactSettings, openFullScreenSettings } from '@/lib/prayerAlarm';
import { LangPicker, LocationPicker } from '@/components/LocationPicker';
import { UpdateCard } from '@/components/UpdateCard';
import { Button, C, Card, Screen, Txt, s } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { METHODS, WAQT_NAMES, WAQTS, type MethodId } from '@/lib/prayer';
import { useApp } from '@/lib/store';
import { PLACE_NAMES, weekFrom, type RoutinePlace } from '@/content/routine';

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: active ? C.gold : C.line,
        backgroundColor: active ? '#2a2414' : C.card,
      }}
    >
      <Text style={{ color: active ? C.gold : C.text, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

/** the user's usual day lives on its own page; here, a short summary and the way there */
function RoutineCard() {
  const { t, l, n } = useT();
  const week = weekFrom(useApp((x) => x.routine));
  const counts = (['work', 'school', 'home'] as RoutinePlace[]).map((p) => [p, (week ?? []).filter((d) => d?.place === p).length] as const).filter(([, c]) => c > 0);
  return (
    <>
      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('routine')}</Txt>
      <Card onPress={() => router.push('/routine')} style={{ gap: 4 }}>
        <Text style={{ color: C.gold, fontSize: 15, fontWeight: '700' }}>🗓️ {t('routineOpen')} ›</Text>
        <Txt style={{ color: C.muted, fontSize: 12.5 }}>
          {counts.length ? counts.map(([p, c]) => t('routineCount', { n: n(c), p: l(PLACE_NAMES[p]) })).join(' · ') : t('routineOff')}
        </Txt>
      </Card>
    </>
  );
}

export default function SettingsScreen() {
  const { t, n, l } = useT();
  const st = useApp();
  return (
    <Screen title={t('settings')}>
      <Txt style={{ fontWeight: '600' }}>{t('nameEdit')}</Txt>
      <TextInput
        defaultValue={st.name}
        onEndEditing={(e) => e.nativeEvent.text.trim() && st.set({ name: e.nativeEvent.text.trim() })}
        placeholder={t('nameHint')}
        placeholderTextColor={C.muted}
        maxLength={30}
        autoCapitalize="words"
        returnKeyType="done"
        style={{ color: C.text, fontSize: 16, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: C.card }}
      />
      <RoutineCard />
      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('language')}</Txt>
      <LangPicker />

      <Txt style={{ fontWeight: '600', marginTop: 8 }}>
        {t('location')} — {st.location?.label}
      </Txt>
      <Card>
        <LocationPicker />
      </Card>

      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('method')}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(Object.keys(METHODS) as MethodId[]).map((m) => (
          <Chip key={m} label={METHODS[m]} active={st.method === m} onPress={() => st.set({ method: m })} />
        ))}
      </View>

      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('asr')}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label={t('hanafi')} active={st.madhab === 'hanafi'} onPress={() => st.set({ madhab: 'hanafi' })} />
        <Chip label={t('shafi')} active={st.madhab === 'shafi'} onPress={() => st.set({ madhab: 'shafi' })} />
      </View>

      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('hijriAdjust')}</Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[-2, -1, 0, 1, 2].map((o) => (
          <Chip key={o} label={o > 0 ? `+${n(o)}` : n(o)} active={st.hijriOffset === o} onPress={() => st.set({ hijriOffset: o })} />
        ))}
      </View>

      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('moonView')}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label={`📍 ${t('moonMyLocation')}`} active={st.moonView === 'location'} onPress={() => st.set({ moonView: 'location' })} />
        <Chip label={t('moonNorth')} active={st.moonView === 'north'} onPress={() => st.set({ moonView: 'north' })} />
        <Chip label={t('moonSouth')} active={st.moonView === 'south'} onPress={() => st.set({ moonView: 'south' })} />
      </View>

      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('notifications')}</Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label={t('on')} active={st.notify} onPress={() => st.set({ notify: true })} />
        <Chip label={t('off')} active={!st.notify} onPress={() => st.set({ notify: false })} />
      </View>
      {st.notify && (
        <>
          <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('remindTimes')}</Txt>
          <Txt style={[s.muted, { fontSize: 12.5, lineHeight: 18 }]}>{t('remindTimesBody')}</Txt>
          <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('prayerPopup')}</Txt>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label={t('on')} active={st.prayerPopup ?? true} onPress={() => st.set({ prayerPopup: true })} />
            <Chip label={t('off')} active={!(st.prayerPopup ?? true)} onPress={() => st.set({ prayerPopup: false })} />
          </View>
          <Txt style={[s.muted, { fontSize: 12, marginTop: -4 }]}>{(st.prayerPopup ?? true) ? t('prayerPopupOn') : t('prayerPopupOff')}</Txt>
          <ExactAsk />
          {(st.prayerPopup ?? true) && <FullScreenAsk />}
          <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('remindTahajjud')}</Txt>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label={t('on')} active={!!st.remindTahajjud} onPress={() => st.set({ remindTahajjud: true })} />
            <Chip label={t('off')} active={!st.remindTahajjud} onPress={() => st.set({ remindTahajjud: false })} />
          </View>
          <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('remindWhich')}</Txt>
          <Txt style={[s.muted, { fontSize: 12, marginTop: -4 }]}>{t('remindWhichHint')}</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {WAQTS.map((w) => {
              const off = (st.remindOff ?? []).includes(w);
              return (
                <Chip
                  key={w}
                  label={`${off ? '○' : '●'} ${l(WAQT_NAMES[w])}`}
                  active={!off}
                  onPress={() => st.set({ remindOff: off ? (st.remindOff ?? []).filter((x) => x !== w) : [...(st.remindOff ?? []), w] })}
                />
              );
            })}
          </View>
        </>
      )}

      <View style={{ marginTop: 12 }}>
        <Button
          kind="ghost"
          label={t('tourAgain')}
          onPress={() => {
            st.set({ tourDone: false });
            router.dismissTo('/');
          }}
        />
      </View>

      <View style={{ marginTop: 12 }}>
        <UpdateCard manual />
      </View>

      <Txt style={[s.muted, { marginTop: 20, textAlign: 'center' }]}>{t('reviewNote')}</Txt>
    </Screen>
  );
}

/** Android 12+: reminders on the minute need the user's yes ("Alarms & reminders"), or they may come a little late */
function ExactAsk() {
  const { t } = useT();
  const [ok, setOk] = useState(() => canExact());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => a === 'active' && setOk(canExact()));
    return () => sub.remove();
  }, []);
  if (ok) return null;
  return (
    <View style={{ backgroundColor: '#e3b04b1f', borderColor: '#e3b04b66', borderWidth: 1, borderRadius: 14, padding: 12, gap: 8, marginTop: 4 }}>
      <Txt style={{ fontWeight: '700' }}>{t('exactTitle')}</Txt>
      <Txt style={[s.muted, { fontSize: 13 }]}>{t('exactHint')}</Txt>
      <Button label={t('exactAllow')} onPress={openExactSettings} />
    </View>
  );
}

/** Android 14+: full-screen alerts need the user's yes, or the prayer screen waits for a tap */
function FullScreenAsk() {
  const { t } = useT();
  const [ok, setOk] = useState(() => canFullScreen());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => a === 'active' && setOk(canFullScreen()));
    return () => sub.remove();
  }, []);
  if (ok) return null;
  return (
    <View style={{ backgroundColor: '#e3b04b1f', borderColor: '#e3b04b66', borderWidth: 1, borderRadius: 14, padding: 12, gap: 8, marginTop: 4 }}>
      <Txt style={{ fontWeight: '700' }}>{t('fullScreenTitle')}</Txt>
      <Txt style={[s.muted, { fontSize: 13 }]}>{t('fullScreenHint')}</Txt>
      <Button label={t('fullScreenAllow')} onPress={openFullScreenSettings} />
    </View>
  );
}
