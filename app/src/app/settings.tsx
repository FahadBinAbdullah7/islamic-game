import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { AppState, Pressable, Text, TextInput, View } from 'react-native';
import { canFullScreen, openFullScreenSettings } from '@/lib/prayerAlarm';
import { LangPicker, LocationPicker } from '@/components/LocationPicker';
import { UpdateCard } from '@/components/UpdateCard';
import { Button, C, Card, Screen, Txt, s } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { METHODS, WAQT_NAMES, WAQTS, type MethodId } from '@/lib/prayer';
import { useApp, type Routine } from '@/lib/store';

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

const DAY_NAMES: Record<'en' | 'bn' | 'ar', string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'],
  ar: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
};
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** the user's week: where they go, which days, and the hours (the story follows it) */
function RoutineCard() {
  const { t, n, lang } = useT();
  const routine = useApp((x) => x.routine);
  const set = useApp((x) => x.set);
  const r: Routine = routine ?? { place: 'work', days: [0, 1, 2, 3, 4], start: 9 * 60, end: 17 * 60 };
  const save = (p: Partial<Routine>) => set({ routine: { ...r, ...p } });
  const step = (which: 'start' | 'end', d: number) => {
    const v = Math.min(23 * 60 + 30, Math.max(5 * 60, r[which] + d));
    if (which === 'start' ? v < r.end : v > r.start) save({ [which]: v });
  };
  const week = ((r.end - r.start) / 60) * r.days.length;
  return (
    <>
      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('routine')}</Txt>
      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label={t('routineOff')} active={!routine} onPress={() => set({ routine: null })} />
          <Chip label={t('routineWork')} active={routine?.place === 'work'} onPress={() => save({ place: 'work' })} />
          <Chip label={t('routineSchool')} active={routine?.place === 'school'} onPress={() => save({ place: 'school' })} />
        </View>
        {routine && (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {DAY_NAMES[lang].map((d, i) => (
                <Chip
                  key={i}
                  label={d}
                  active={routine.days.includes(i)}
                  onPress={() => save({ days: routine.days.includes(i) ? routine.days.filter((x) => x !== i) : [...routine.days, i].sort() })}
                />
              ))}
            </View>
            {(['start', 'end'] as const).map((w) => (
              <View key={w} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Txt style={{ width: 54 }}>{t(w === 'start' ? 'routineFrom' : 'routineTo')}</Txt>
                <Chip label="−" active={false} onPress={() => step(w, -30)} />
                <Text style={{ color: C.gold, fontSize: 20, fontWeight: '700', minWidth: 70, textAlign: 'center' }}>{n(hhmm(routine[w]))}</Text>
                <Chip label="+" active={false} onPress={() => step(w, 30)} />
              </View>
            ))}
            <Txt style={{ color: C.muted, fontSize: 12.5, lineHeight: 18 }}>{t('routineWeek', { h: n(Math.round(week * 10) / 10) })}</Txt>
          </>
        )}
        <Txt style={{ color: C.muted, fontSize: 12, lineHeight: 18 }}>{t('routineHint')}</Txt>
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

      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('moonOnOpen')}</Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label={t('on')} active={st.moonOnOpen} onPress={() => st.set({ moonOnOpen: true })} />
        <Chip label={t('off')} active={!st.moonOnOpen} onPress={() => st.set({ moonOnOpen: false })} />
      </View>

      <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('notifications')}</Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label={t('on')} active={st.notify} onPress={() => st.set({ notify: true })} />
        <Chip label={t('off')} active={!st.notify} onPress={() => st.set({ notify: false })} />
      </View>
      {st.notify && (
        <>
          <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('remindLead')}</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[0, 5, 10, 15].map((m) => (
              <Chip key={m} label={m === 0 ? t('atAdhan') : t('minBefore', { m: n(m) })} active={(st.remindLead ?? 0) === m} onPress={() => st.set({ remindLead: m })} />
            ))}
          </View>
          <Txt style={[s.muted, { fontSize: 12 }]}>{t('remindLeadHint')}</Txt>
          <Txt style={{ fontWeight: '600', marginTop: 8 }}>{t('prayerPopup')}</Txt>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label={t('on')} active={st.prayerPopup ?? true} onPress={() => st.set({ prayerPopup: true })} />
            <Chip label={t('off')} active={!(st.prayerPopup ?? true)} onPress={() => st.set({ prayerPopup: false })} />
          </View>
          <Txt style={[s.muted, { fontSize: 12, marginTop: -4 }]}>{(st.prayerPopup ?? true) ? t('prayerPopupOn') : t('prayerPopupOff')}</Txt>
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
