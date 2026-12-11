import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Platform } from 'react-native';
import { dua, translit } from '@/content/duas';
import { EVENT_GUIDE, REMIND_AT, upcomingEvents } from '@/content/events';
import { OCCASION_NAMES } from '@/content/occasions';
import { weekDua, type JarCat } from '@/content/jar';
import { addDays, dateKey, fromKey, startOfDay, toHijri } from './hijri';
import { named, translate, type Lang } from './i18n';
import { slotsFor, WAQT_NAMES, type PrayerSettings } from './prayer';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Re-schedule local reminders for the next 3 days. No server involved. */
/** the dua that comes with each prayer's reminder, changing day to day */
const BEFORE_PRAYER = ['after_wudu', 'after_adhan', 'enter_masjid', 'after_wudu', 'after_adhan'];
export const reminderDua = (dayIndex: number, waqtIndex: number) => BEFORE_PRAYER[(dayIndex + waqtIndex) % BEFORE_PRAYER.length];

export type ReminderExtras = {
  tahajjud?: boolean;
  dayEnd?: boolean;
  /** the Dua Jar: categories of duas still waiting, the day the first was sealed, and whether the jar has anything */
  jar?: { waiting: JarCat[]; since?: string; any: boolean };
  /** the user's name, put in front of every title */
  name?: string;
};

/** the reminder for the last third of the night: the time, between Maghrib and the next Fajr */
export function tahajjudTime(day: Date, s: PrayerSettings): Date {
  const slots = slotsFor(day, s);
  const maghrib = slots[3].start.getTime();
  const fajr = slots[4].end.getTime();
  return new Date(fajr - (fajr - maghrib) / 3);
}

export async function scheduleReminders(s: PrayerSettings, lang: Lang, enabled: boolean, hijriOffset = 0, lead = 0, off: readonly string[] = [], extras: ReminderExtras = {}) {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!enabled) return;
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('waqt', {
        name: 'Special days',
        importance: AndroidImportance.DEFAULT,
      });
      // pops up over the screen (heads-up) and shows in full on the lock screen,
      // with a gentle double buzz and a gold light (a new id: channel settings cannot change once made)
      await Notifications.deleteNotificationChannelAsync('prayer').catch(() => {});
      await Notifications.setNotificationChannelAsync('prayer_alert', {
        name: 'Prayer time',
        importance: AndroidImportance.MAX,
        lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
        vibrationPattern: [0, 220, 160, 220],
        lightColor: '#E3B04B',
        enableLights: true,
        sound: 'default',
      });
    }
    const now = new Date();
    const jobs: Promise<string>[] = [];
    for (let i = 0; i < 3; i++) {
      const dayIndex = Math.floor(addDays(now, i).getTime() / 86_400_000);
      slotsFor(addDays(now, i), s).forEach((slot, k) => {
        if (off.includes(slot.waqt)) return;
        const at = new Date(slot.start.getTime() - lead * 60_000);
        if (at <= now) return;
        const w = WAQT_NAMES[slot.waqt][lang];
        const id = reminderDua(dayIndex, k);
        const d = dua(id);
        const meaning = lang === 'bn' ? d.bn : lang === 'en' ? d.en : '';
        const title = named(lead > 0 ? translate(lang, 'remindSoon', { w, m: lead }) : translate(lang, 'remindTitle', { w }), extras.name, lang);
        const body = [d.ar, translit(d, lang), meaning && `“${meaning}”`, translate(lang, 'remindTap')].filter(Boolean).join('\n');
        jobs.push(
          Notifications.scheduleNotificationAsync({
            content: { title, body, data: { waqt: slot.waqt, dua: id }, color: '#E3B04B', priority: Notifications.AndroidNotificationPriority.MAX },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'prayer_alert' },
          }),
        );
      });
    }
    for (let i = 0; i < 3; i++) {
      const day = addDays(now, i);
      // the last third of the night, for Tahajjud (only if switched on)
      if (extras.tahajjud) {
        const at = tahajjudTime(day, s);
        if (at > now)
          jobs.push(
            Notifications.scheduleNotificationAsync({
              content: {
                title: named(translate(lang, 'tahajjudTitle'), extras.name, lang),
                body: [dua('tahajjud').ar.split('،')[0], translate(lang, 'tahajjudBody')].join('\n'),
                data: { waqt: 'tahajjud', dua: 'tahajjud' },
                color: '#E3B04B',
                priority: Notifications.AndroidNotificationPriority.MAX,
              },
              trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'prayer_alert' },
            }),
          );
      }
      // the Dua Jar: a fitting dua every 7 days, a question at each new Hijri month, the opening at the new year
      const jar = extras.jar;
      if (jar?.any) {
        const at = (hh: number, mm: number) => {
          const d = new Date(day);
          d.setHours(hh, mm, 0, 0);
          return d;
        };
        const dayNo = Math.floor(fromKey(dateKey(day)).getTime() / 86_400_000);
        const since = jar.since ? Math.floor(fromKey(jar.since).getTime() / 86_400_000) : dayNo;
        const hd = toHijri(day, hijriOffset);
        const job = (when: Date, title: string, body: string) =>
          when > now &&
          jobs.push(
            Notifications.scheduleNotificationAsync({
              content: { title, body, data: { open: 'jar' } },
              trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'waqt' },
            }),
          );
        if (jar.waiting.length && dayNo > since && (dayNo - since) % 7 === 0) {
          const id = weekDua(jar.waiting[Math.floor(dayNo / 7) % jar.waiting.length], Math.floor(dayNo / 7));
          job(at(20, 0), named(translate(lang, 'jarWeekTitle'), extras.name, lang), `${dua(id).ar}\n${translate(lang, 'jarWeekBody')}`);
        }
        if (hd.day === 1 && hd.month !== 1 && jar.waiting.length) job(at(20, 30), named(translate(lang, 'jarMonthTitle'), extras.name, lang), translate(lang, 'jarMonthBody'));
        if (hd.day === 1 && hd.month === 1) job(at(9, 30), named(translate(lang, 'jarYearTitle'), extras.name, lang), translate(lang, 'jarYearBody'));
      }
      // before the day ends: today's duas
      if (extras.dayEnd) {
        const at = new Date(day);
        at.setHours(21, 30, 0, 0);
        if (at > now)
          jobs.push(
            Notifications.scheduleNotificationAsync({
              content: { title: named(translate(lang, 'dayEndTitle'), extras.name, lang), body: translate(lang, 'dayEndBody'), data: { open: 'checkin' } },
              trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'waqt' },
            }),
          );
      }
    }
    await Promise.all(jobs);
    // a week, two days and the morning of each big day
    for (const ev of upcomingEvents(startOfDay(now), hijriOffset)) {
      for (const before of REMIND_AT) {
        const at = addDays(ev.start, -before);
        at.setHours(9, 0, 0, 0);
        if (at <= now) continue;
        const e = OCCASION_NAMES[ev.id][lang];
        const title = named(before === 0 ? translate(lang, 'eventToday', { e }) : translate(lang, 'eventIn', { e, n: before }), extras.name, lang);
        await Notifications.scheduleNotificationAsync({
          content: { title: `${EVENT_GUIDE[ev.id]?.icon ?? '✦'} ${title}`, body: EVENT_GUIDE[ev.id]?.todo[lang] ?? '', data: { event: ev.id } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'waqt' },
        });
      }
    }
  } catch (e) {
    console.warn('[reminders]', e);
  }
}
