import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fmtDay, LiveIcon, openDay } from '@/components/Upcoming';
import { C, DuaBlock, Rise, Screen, Txt, s } from '@/components/ui';
import { EVENT_GUIDE, upcomingEvents } from '@/content/events';
import { OCCASION_NAMES } from '@/content/occasions';
import { startOfDay } from '@/lib/hijri';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

/** the special days ahead, each with what to do and the duas to read; tap one to open its duas */
export default function ComingScreen() {
  const { t, l, n, lang } = useT();
  const hijriOffset = useApp((x) => x.hijriOffset);
  const [events] = useState(() => upcomingEvents(startOfDay(new Date()), hijriOffset).slice(0, 8));
  const [open, setOpen] = useState<string | null>(events[0]?.id ?? null);
  return (
    <Screen title={t('comingUp')}>
      <Txt style={[s.muted, { lineHeight: 20 }]}>{t('comingIntro')}</Txt>
      {events.map((e, i) => {
        const g = EVENT_GUIDE[e.id];
        const isOpen = open === e.id;
        return (
          <Rise key={e.id} i={i}>
            <Pressable onPress={() => setOpen(isOpen ? null : e.id)} style={[cs.card, isOpen && cs.cardOn]} accessibilityRole="button" accessibilityState={{ expanded: isOpen }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                {isOpen ? <LiveIcon icon={g?.icon ?? '✦'} size={28} /> : <Text style={{ fontSize: 26, width: 40, textAlign: 'center' }}>{g?.icon ?? '✦'}</Text>}
                <View style={{ flex: 1 }}>
                  <Txt style={cs.name}>{l(OCCASION_NAMES[e.id])}</Txt>
                  <Txt style={cs.date}>{e.days < 0 ? t('underWay', { n: n(1 - e.days) }) : t('aroundDate', { d: fmtDay(e.start, lang) })}</Txt>
                </View>
                {e.days >= 0 && (
                  <View style={cs.count}>
                    <Text style={cs.countNum}>{e.days === 0 ? '✦' : n(e.days)}</Text>
                    <Text style={cs.countLbl}>{e.days === 0 ? t('isToday') : t('daysLeft')}</Text>
                  </View>
                )}
              </View>
              {isOpen && g && (
                <View style={{ gap: 12, marginTop: 10 }}>
                  <Txt style={cs.todo}>{l(g.todo)}</Txt>
                  {g.duas.length > 0 && <Txt style={cs.duasTitle}>🤲 {t('comingDuas')}</Txt>}
                  {g.duas.map((id) => (
                    <View key={id} style={cs.dua}>
                      <DuaBlock id={id} compact />
                    </View>
                  ))}
                  <Pressable onPress={() => openDay(e.start)} hitSlop={8}>
                    <Txt style={{ color: C.gold, fontWeight: '700' }}>{t('openInCalendar')} ›</Txt>
                  </Pressable>
                </View>
              )}
            </Pressable>
          </Rise>
        );
      })}
    </Screen>
  );
}

const cs = StyleSheet.create({
  card: { padding: 14, borderRadius: 18, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  cardOn: { borderColor: '#5b4a22', backgroundColor: '#17150f' },
  name: { fontSize: 16, fontWeight: '700' },
  date: { color: C.muted, fontSize: 12.5, marginTop: 2 },
  count: { alignItems: 'center', minWidth: 52, paddingVertical: 6, paddingHorizontal: 8, borderRadius: 12, backgroundColor: '#2a2414' },
  countNum: { color: C.gold, fontSize: 20, fontWeight: '800' },
  countLbl: { color: C.muted, fontSize: 10.5 },
  todo: { color: C.text, fontSize: 14, lineHeight: 21 },
  duasTitle: { fontWeight: '700', color: C.gold },
  dua: { padding: 12, borderRadius: 14, backgroundColor: '#ffffff08', borderWidth: 1, borderColor: C.line },
});
