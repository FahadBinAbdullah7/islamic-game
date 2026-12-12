import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Platform } from 'react-native';
import { cancelAlarms, hasPrayerAlarm, scheduleAlarms, type PrayerAlarm } from '@/lib/prayerAlarm';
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
  /** the prayer screen opens by itself at prayer time (default on) */
  popup?: boolean;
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
    if (!enabled) {
      await Notifications.cancelAllScheduledNotificationsAsync();
      cancelAlarms();
      return;
    }
    // ask only when not yet allowed: a request can wait on a screen that is not there (app opened in the background)
    const have = await Notifications.getPermissionsAsync();
    const perm = have.granted ? have : await Notifications.requestPermissionsAsync();
    if (!perm.granted) return;
    // nothing is cancelled until the new reminders are ready to replace them
    await Notifications.cancelAllScheduledNotificationsAsync();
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
    // on Android the prayer reminders are alarms that open the prayer screen by themselves
    const alarms: PrayerAlarm[] = [];
    const alarm = (at: Date, title: string, body: string, q: Record<string, string | number>) =>
      alarms.push({
        id: 7000 + alarms.length,
        at: at.getTime(),
        title,
        body,
        popup: extras.popup !== false,
        url: `dhikrjourney://prayer?${Object.entries(q)
          .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
          .join('&')}`,
      });
    for (let i = 0; i < 3; i++) {
      const dayIndex = Math.floor(addDays(now, i).getTime() / 86_400_000);
      slotsFor(addDays(now, i), s).forEach((slot, k) => {
        if (off.includes(slot.waqt)) return;
        const at = new Date(slot.start.getTime() - lead * 60_000);
        if (slot.end <= now) return;
        const w = WAQT_NAMES[slot.waqt][lang];
        const id = reminderDua(dayIndex, k);
        const d = dua(id);
        const meaning = lang === 'bn' ? d.bn : lang === 'en' ? d.en : '';
        const body = [d.ar, translit(d, lang), meaning && `“${meaning}”`, translate(lang, 'remindTap')].filter(Boolean).join('\n');
        if (hasPrayerAlarm) {
          const q = { waqt: slot.waqt, dua: id, start: slot.start.getTime(), end: slot.end.getTime(), lead };
          // minutes before: the Azan screen first; then the prayer screen when the time begins
          if (lead > 0 && at > now) alarm(at, named(translate(lang, 'azanSoonTitle', { w, m: lead }), extras.name, lang), body, { ...q, phase: 'soon' });
          if (slot.start > now) alarm(slot.start, named(translate(lang, 'prayStartTitle', { w }), extras.name, lang), body, { ...q, phase: 'start' });
          return;
        }
        if (at <= now) return;
        const title = named(lead > 0 ? translate(lang, 'remindSoon', { w, m: lead }) : translate(lang, 'remindTitle', { w }), extras.name, lang);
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
        if (at > now && hasPrayerAlarm)
          alarm(at, named(translate(lang, 'tahajjudTitle'), extras.name, lang), [dua('tahajjud').ar.split('،')[0], translate(lang, 'tahajjudBody')].join('\n'), {
            waqt: 'tahajjud',
            dua: 'tahajjud',
          });
        else if (at > now)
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
        // once a day while a sealed dua is waiting (the same dua the in-app reminder shows)
        if (jar.waiting.length && dayNo > since) {
          const id = weekDua(jar.waiting[dayNo % jar.waiting.length], dayNo);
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
    scheduleAlarms(alarms);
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
