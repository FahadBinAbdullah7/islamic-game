import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fmtDay } from '@/components/Upcoming';
import { SourceLinks, Button, C, Card, DuaBlock, Screen, Txt, s } from '@/components/ui';
import { EVENT_GUIDE, upcomingEvents } from '@/content/events';
import { MAJOR, OCCASION_NAMES, occasionsOn } from '@/content/occasions';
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
  const params = useLocalSearchParams<{ date?: string }>();
  const today = startOfDay(new Date());
  const initial = params.date ? fromKey(params.date) : today;
  const [month, setMonth] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));
  const [sel, setSel] = useState(initial);

  const cells = useMemo(() => {
    const first = month.getDay();
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const out: (Date | null)[] = Array(first).fill(null);
    for (let d = 1; d <= days; d++) out.push(new Date(month.getFullYear(), month.getMonth(), d));
    while (out.length % 7) out.push(null);
    return out;
  }, [month]);

  const hijriSpan = useMemo(() => {
    const a = toHijri(month, offset);
    const b = toHijri(new Date(month.getFullYear(), month.getMonth() + 1, 0), offset);
    const name = (h: typeof a) => `${HIJRI_MONTHS[lang][h.month - 1]} ${n(h.year)}`;
    return a.month === b.month ? name(a) : `${HIJRI_MONTHS[lang][a.month - 1]}${a.year === b.year ? '' : ` ${n(a.year)}`} – ${name(b)}`;
  }, [month, offset, lang, n]);
  const todayKey = dateKey(today);
  const next = useMemo(() => upcomingEvents(fromKey(todayKey), offset), [todayKey, offset]);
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
          <View style={{ alignItems: 'center' }}>
            <Txt style={{ fontWeight: '600', fontSize: 16 }}>{month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</Txt>
            <Txt style={{ color: C.gold, fontSize: 12 }}>{hijriSpan}</Txt>
          </View>
          <Pressable hitSlop={12} onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
            <Text style={{ color: C.gold, fontSize: 22 }}>›</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row' }}>
          {WEEK[lang].map((w, k) => (
            <Text key={k} style={{ flex: 1, textAlign: 'center', color: C.muted, fontSize: 12 }}>
              {w}
            </Text>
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
                    width: 42,
                    height: 46,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isSel ? '#2a2414' : 'transparent',
                    borderWidth: isToday ? 1 : 0,
                    borderColor: C.gold,
                  }}
                >
                  <Text style={{ color: C.text, fontSize: 15 }}>{n(d.getDate())}</Text>
                  <Text style={{ color: C.muted, fontSize: 10 }}>{n(h.day)}</Text>
                  {occ.length > 0 && <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: major ? C.gold : C.green, position: 'absolute', bottom: 2 }} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <Txt style={{ fontSize: 16, fontWeight: '600' }}>{sel.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}</Txt>
        <Txt style={{ color: C.gold }}>
          {n(selH.day)} {HIJRI_MONTHS[lang][selH.month - 1]} {n(selH.year)}
        </Txt>
        {selOcc.map((o) => {
          const g = MAJOR.includes(o) ? EVENT_GUIDE[o] : undefined;
          return (
            <View key={o} style={{ gap: 8 }}>
              <Txt style={{ fontWeight: '700', fontSize: 16 }}>
                {g?.icon ?? '✦'} {l(OCCASION_NAMES[o])}
              </Txt>
              {g && (
                <>
                  <Txt style={{ color: C.gold, fontSize: 13, fontWeight: '700' }}>{t('whatToDo')}</Txt>
                  <Txt style={{ lineHeight: 21 }}>{l(g.todo)}</Txt>
                  <SourceLinks source={g.todo.en} />
                  {g.duas.length > 0 && <Txt style={{ color: C.gold, fontSize: 13, fontWeight: '700' }}>{t('duasToRead')}</Txt>}
                  {g.duas.map((d) => (
                    <View key={d} style={{ backgroundColor: '#0e1322', borderRadius: 14, padding: 10 }}>
                      <DuaBlock id={d} compact />
                    </View>
                  ))}
                </>
              )}
            </View>
          );
        })}
        <Button kind="ghost" label={t('previewStory')} onPress={() => router.push({ pathname: '/story', params: { date: dateKey(sel) } })} />
      </Card>

      <Txt style={{ fontSize: 16, fontWeight: '600' }}>{t('upcoming')}</Txt>
      {next.map(({ id, start: date, days }) => (
        <Card
          key={id}
          onPress={() => {
            setSel(date);
            setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
          }}
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
        >
          <Txt style={{ fontWeight: '600', flex: 1 }}>
            {EVENT_GUIDE[id]?.icon ?? '✦'} {l(OCCASION_NAMES[id])}
          </Txt>
          <View style={{ alignItems: 'flex-end' }}>
            <Txt style={{ color: C.gold, fontWeight: '700' }}>{days < 0 ? t('underWay', { n: n(1 - days) }) : days === 0 ? t('isToday') : t('inDays', { n: n(days) })}</Txt>
            <Txt style={s.muted}>≈ {fmtDay(date, lang)}</Txt>
          </View>
        </Card>
      ))}
      <Txt style={[s.muted, { textAlign: 'center' }]}>{t('approxNote')}</Txt>
    </Screen>
  );
}
