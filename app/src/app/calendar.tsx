import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, C, Card, Screen, Txt, s } from '@/components/ui';
import { MAJOR, OCCASION_NAMES, occasionsOn, upcoming } from '@/content/occasions';
import { dateKey, fromKey, HIJRI_MONTHS, startOfDay, toHijri } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

const WEEK = {
  en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  bn: ['র', 'সো', 'ম', 'বু', 'বৃ', 'শু', 'শ'],
  ar: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
};

export default function CalendarScreen() {
  const { t, l, n, lang } = useT();
  const offset = useApp((x) => x.hijriOffset);
  const today = startOfDay(new Date());
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [sel, setSel] = useState(today);

  const cells = useMemo(() => {
    const first = month.getDay();
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const out: (Date | null)[] = Array(first).fill(null);
    for (let d = 1; d <= days; d++) out.push(new Date(month.getFullYear(), month.getMonth(), d));
    while (out.length % 7) out.push(null);
    return out;
  }, [month]);

  const todayKey = dateKey(today);
  const next = useMemo(() => upcoming(fromKey(todayKey), offset), [todayKey, offset]);
  const selH = toHijri(sel, offset);
  const selOcc = occasionsOn(sel, selH);
  const locale = lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar' : 'en-GB';

  return (
    <Screen title={t('calendar')}>
      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Pressable hitSlop={12} onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
            <Text style={{ color: C.gold, fontSize: 22 }}>‹</Text>
          </Pressable>
          <Txt style={{ fontWeight: '600', fontSize: 16 }}>{month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</Txt>
          <Pressable hitSlop={12} onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
            <Text style={{ color: C.gold, fontSize: 22 }}>›</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row' }}>
          {WEEK[lang].map((w, k) => (
            <Text key={k} style={{ flex: 1, textAlign: 'center', color: C.muted, fontSize: 12 }}>{w}</Text>
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {cells.map((d, k) => {
            if (!d) return <View key={k} style={{ width: `${100 / 7}%`, height: 50 }} />;
            const h = toHijri(d, offset);
            const occ = occasionsOn(d, h);
            const major = occ.some((o) => MAJOR.includes(o));
            const isSel = dateKey(d) === dateKey(sel);
            const isToday = dateKey(d) === dateKey(today);
            return (
              <Pressable key={k} onPress={() => setSel(d)} style={{ width: `${100 / 7}%`, height: 50, alignItems: 'center', justifyContent: 'center' }}>
                <View
                  style={{
                    width: 42, height: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
                    backgroundColor: isSel ? '#2a2414' : 'transparent', borderWidth: isToday ? 1 : 0, borderColor: C.gold,
                  }}
                >
                  <Text style={{ color: C.text, fontSize: 15 }}>{n(d.getDate())}</Text>
                  <Text style={{ color: C.muted, fontSize: 10 }}>{n(h.day)}</Text>
                  {occ.length > 0 && (
                    <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: major ? C.gold : C.green, position: 'absolute', bottom: 2 }} />
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <Txt style={{ fontSize: 16, fontWeight: '600' }}>
          {sel.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}
        </Txt>
        <Txt style={{ color: C.gold }}>
          {n(selH.day)} {HIJRI_MONTHS[lang][selH.month - 1]} {n(selH.year)}
        </Txt>
        {selOcc.map((o) => (
          <Txt key={o}>✦ {l(OCCASION_NAMES[o])}</Txt>
        ))}
        <Button kind="ghost" label={t('previewStory')} onPress={() => router.push({ pathname: '/story', params: { date: dateKey(sel) } })} />
      </Card>

      <Txt style={{ fontSize: 16, fontWeight: '600' }}>{t('upcoming')}</Txt>
      {next.map(({ id, date }) => {
        const days = Math.round((date.getTime() - today.getTime()) / 86_400_000);
        return (
          <Card key={id} onPress={() => { setSel(date); setMonth(new Date(date.getFullYear(), date.getMonth(), 1)); }} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt style={{ fontWeight: '600' }}>{l(OCCASION_NAMES[id])}</Txt>
            <Txt style={s.muted}>{days === 0 ? t('isToday') : t('inDays', { n: days })}</Txt>
          </Card>
        );
      })}
    </Screen>
  );
}
