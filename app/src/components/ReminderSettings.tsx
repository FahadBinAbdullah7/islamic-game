import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { C, Txt, s } from './ui';
import { useT } from '@/lib/i18n';
import { WAQT_NAMES, WAQTS } from '@/lib/prayer';
import { useApp } from '@/lib/store';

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

/** prayer reminders: on or off, which of the two, and for which prayers */
export function ReminderSettings({ children }: { children?: React.ReactNode }) {
  const { t, l } = useT();
  const notify = useApp((x) => x.notify);
  const remindAzan = useApp((x) => x.remindAzan ?? true);
  const remindEnding = useApp((x) => x.remindEnding ?? true);
  const tahajjud = useApp((x) => !!x.remindTahajjud);
  const off = useApp((x) => x.remindOff) ?? [];
  const set = useApp((x) => x.set);

  return (
    <View style={[rs.card, notify && { borderColor: '#5b4a22' }]}>
      <Toggle label={`🔔 ${t('notifications')}`} hint={notify ? t('remindersOnHint') : t('remindersOffHint')} value={notify} onChange={(v) => set({ notify: v })} />
      {notify && (
        <>
          <View style={rs.line} />
          <Toggle label={t('remindAzanSw')} hint={t('remindAzanHint')} value={remindAzan} onChange={(v) => set({ remindAzan: v })} />
          <Toggle label={t('remindEndingSw')} hint={t('remindEndingHint')} value={remindEnding} onChange={(v) => set({ remindEnding: v })} />
          <Toggle label={t('remindTahajjud')} value={tahajjud} onChange={(v) => set({ remindTahajjud: v })} />
          <View style={rs.line} />
          <Txt style={{ fontWeight: '700', color: C.gold }}>🕌 {t('remindWhich')}</Txt>
          {WAQTS.map((w) => (
            <Toggle key={w} label={l(WAQT_NAMES[w])} value={!off.includes(w)} onChange={(v) => set({ remindOff: v ? off.filter((x) => x !== w) : [...off, w] })} />
          ))}
          <View style={rs.line} />
          {children}
        </>
      )}
    </View>
  );
}

const rs = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 14, gap: 12, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { height: StyleSheet.hairlineWidth, backgroundColor: C.line },
});
