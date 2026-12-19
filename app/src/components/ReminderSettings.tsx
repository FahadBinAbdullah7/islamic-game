import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { C, Txt, s } from './ui';
import { startOfDay } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { azanOf, fmtTime, minutesOf, slotsFor, WAQT_NAMES } from '@/lib/prayer';
import { useApp, usePrayerSettings } from '@/lib/store';

const STEP = 5;

/** a labelled on/off switch */
export function Toggle({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={rs.row}>
      <Pressable style={{ flex: 1 }} onPress={() => onChange(!value)} accessible={false}>
        <Txt style={{ fontWeight: '600' }}>{label}</Txt>
        {hint ? <Txt style={[s.muted, { fontSize: 12, lineHeight: 17 }]}>{hint}</Txt> : null}
      </Pressable>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={label} trackColor={{ false: '#3a4048', true: '#8a6a2a' }} thumbColor={value ? C.gold : '#c8ccd2'} />
    </View>
  );
}

/** prayer reminders: on or off, which of the two, for which prayers, and the mosque's Azan times */
export function ReminderSettings({ children }: { children?: React.ReactNode }) {
  const { t, l, n, lang } = useT();
  const notify = useApp((x) => x.notify);
  const remindAzan = useApp((x) => x.remindAzan ?? true);
  const remindEnding = useApp((x) => x.remindEnding ?? true);
  const tahajjud = useApp((x) => !!x.remindTahajjud);
  const off = useApp((x) => x.remindOff) ?? [];
  const azan = useApp((x) => x.azan) ?? {};
  const set = useApp((x) => x.set);
  const prayer = usePrayerSettings();
  const slots = prayer ? slotsFor(startOfDay(new Date()), prayer) : [];

  return (
    <View style={[rs.card, notify && { borderColor: '#5b4a22' }]}>
      <Toggle label={`🔔 ${t('notifications')}`} hint={notify ? t('remindersOnHint') : t('remindersOffHint')} value={notify} onChange={(v) => set({ notify: v })} />
      {notify && (
        <>
          <View style={rs.line} />
          <Toggle label={t('remindAzanSw')} value={remindAzan} onChange={(v) => set({ remindAzan: v })} />
          <Toggle label={t('remindEndingSw')} hint={t('remindEndingHint')} value={remindEnding} onChange={(v) => set({ remindEnding: v })} />
          <Toggle label={t('remindTahajjud')} value={tahajjud} onChange={(v) => set({ remindTahajjud: v })} />
          <View style={rs.line} />
          <Txt style={{ fontWeight: '700', color: C.gold }}>🕌 {t('azanTimes')}</Txt>
          <Txt style={[s.muted, { fontSize: 12.5, lineHeight: 18 }]}>{t('azanTimesHint')}</Txt>
          {prayer &&
            slots.map((slot) => {
              const w = slot.waqt;
              const on = !off.includes(w);
              const a = azanOf(slot, prayer, azan);
              const move = (d: number) => {
                const at = new Date(Math.round(a.at.getTime() / (STEP * 60_000)) * STEP * 60_000 + d * 60_000);
                const c = at < slot.start ? slot.start : at;
                if (c >= slot.end) return;
                set({
                  azan: { ...azan, [w]: w === 'maghrib' ? Math.round((c.getTime() - slot.start.getTime()) / 60_000) : minutesOf(c) + (c === slot.start && c.getSeconds() ? 1 : 0) },
                });
              };
              return (
                <View key={w} style={rs.azan}>
                  <View style={rs.row}>
                    <View style={{ flex: 1 }}>
                      <Txt style={{ fontWeight: '700' }}>{l(WAQT_NAMES[w])}</Txt>
                      <Txt style={[s.muted, { fontSize: 11.5 }]}>{t('waqtStartsAt', { s: n(fmtTime(slot.start, lang)) })}</Txt>
                    </View>
                    <Switch
                      value={on}
                      onValueChange={(v) => set({ remindOff: v ? off.filter((x) => x !== w) : [...off, w] })}
                      accessibilityLabel={l(WAQT_NAMES[w])}
                      trackColor={{ false: '#3a4048', true: '#8a6a2a' }}
                      thumbColor={on ? C.gold : '#c8ccd2'}
                    />
                  </View>
                  {on && remindAzan && (
                    <View style={rs.row}>
                      <Text style={[s.muted, { flex: 1, fontSize: 13 }]}>{a.est ? t('azanUsual') : t('azanMine')}</Text>
                      <Step label="−" name={`${l(WAQT_NAMES[w])} −5`} onPress={() => move(-STEP)} />
                      <Text style={[rs.time, a.est && { color: C.muted }]}>{n(fmtTime(a.at, lang))}</Text>
                      <Step label="+" name={`${l(WAQT_NAMES[w])} +5`} onPress={() => move(STEP)} />
                    </View>
                  )}
                </View>
              );
            })}
          {children}
        </>
      )}
    </View>
  );
}

function Step({ label, name, onPress }: { label: string; name: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} style={({ pressed }) => [rs.step, pressed && { opacity: 0.6 }]} accessibilityRole="button" accessibilityLabel={name}>
      <Text style={{ color: C.gold, fontSize: 18, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

const rs = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 14, gap: 12, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { height: StyleSheet.hairlineWidth, backgroundColor: C.line },
  azan: { gap: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, paddingTop: 10 },
  time: { color: C.gold, fontSize: 15, fontWeight: '700', minWidth: 84, textAlign: 'center' },
  step: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
});
