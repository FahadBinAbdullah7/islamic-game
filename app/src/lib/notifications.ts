import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { Platform } from 'react-native';
import { cancelAlarms, hasPrayerAlarm, scheduleAlarms, type PrayerAlarm } from '@/lib/prayerAlarm';
import { dua } from '@/content/duas';
import { beforeLine, endingLine, REMINDER_LINES } from '@/content/reminders';
import { EVENT_GUIDE, REMIND_AT, upcomingEvents } from '@/content/events';
import { OCCASION_NAMES } from '@/content/occasions';
import { weekDua, type JarCat } from '@/content/jar';
import { addDays, dateKey, fromKey, startOfDay, toHijri } from './hijri';
import { named, num, translate, type Lang } from './i18n';
import { azanAbout, slotsFor, WAQT_NAMES, type PrayerSettings } from './prayer';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Re-schedule local reminders for the next 3 days. No server involved. */
/** the short line that comes with each prayer's reminder, changing day to day */
export const reminderDua = (dayIndex: number, waqtIndex: number) => beforeLine(dayIndex, waqtIndex);

/** every prayer is reminded twice: this long before its Azan, and this long before its time ends */
export const REMIND_BEFORE = 10;

/** a reminder's text: one short verse or hadith in Arabic, its meaning, and the source */
const lineBody = (id: string, lang: Lang) => {
  const x = REMINDER_LINES[id];
  return [x.ar, lang === 'ar' ? '' : x.mean[lang], `— ${x.source}`].filter(Boolean).join('\n');
};

export type ReminderExtras = {
  tahajjud?: boolean;
  dayEnd?: boolean;
  /** the Dua Jar: categories of duas still waiting, the day the first was sealed, and whether the jar has anything */
  jar?: { waiting: JarCat[]; since?: string; any: boolean };
  /** the user's name, put in front of every title */
  name?: string;
  /** the prayer screen opens by itself at prayer time (default on) */
  popup?: boolean;
  /** which of the two reminders are on */
  azanOn?: boolean;
  endingOn?: boolean;
  /** prayers already done ("yyyy-mm-dd:waqt"): no reminder that their time is ending */
  done?: string[];
};

/** the reminder for the last third of the night: the time, between Maghrib and the next Fajr */
export function tahajjudTime(day: Date, s: PrayerSettings): Date {
  const slots = slotsFor(day, s);
  const maghrib = slots[3].start.getTime();
  const fajr = slots[4].end.getTime();
  return new Date(fajr - (fajr - maghrib) / 3);
}

type ScheduleArgs = [s: PrayerSettings, lang: Lang, enabled: boolean, hijriOffset?: number, lead?: number, off?: readonly string[], extras?: ReminderExtras];

let latest = 0;
let queue: Promise<void> = Promise.resolve();

/**
 * Set the reminders again from the current settings. Runs go one after another and only the
 * newest counts: two overlapping runs could put reminders back after they were switched off.
 */
export async function scheduleReminders(...args: ScheduleArgs) {
  if (Platform.OS === 'web') return; // no scheduled system notifications on the web
  const run = ++latest;
  if (args[2]) {
    // ask only when not yet allowed: a request can wait on a screen that is not there (app opened in the background)
    const have = await Notifications.getPermissionsAsync().catch(() => null);
    const perm = have?.granted ? have : await Notifications.requestPermissionsAsync().catch(() => null);
    if (!perm?.granted) return;
  }
  queue = queue.then(() => (run === latest ? setReminders(...args) : undefined));
  return queue;
}

async function setReminders(...[s, lang, enabled, hijriOffset = 0, , off = [], extras = {}]: ScheduleArgs) {
  try {
    if (!enabled) {
      cancelAlarms();
      await Notifications.cancelAllScheduledNotificationsAsync();
      return;
    }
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
        if (slot.end <= now) return;
        const w = WAQT_NAMES[slot.waqt][lang];
        // 1) about ten minutes before the Azan (the mosques' call, not the start of the waqt)
        const azan = azanAbout(slot, s);
        const q = { waqt: slot.waqt, start: slot.start.getTime(), end: slot.end.getTime(), azan: azan.getTime() };
        const soonAt = new Date(azan.getTime() - REMIND_BEFORE * 60_000);
        const soonId = beforeLine(dayIndex, k);
        // 2) ten minutes before the time ends, unless it is already prayed. Isha runs until Fajr,
        //    so its "ending" reminder would come in the middle of the night: it is left out.
        const endAt = new Date(slot.end.getTime() - REMIND_BEFORE * 60_000);
        const endId = endingLine(dayIndex, k);
        const prayed = extras.done?.includes(`${dateKey(slot.start)}:${slot.waqt}`);
        const soon = extras.azanOn !== false && !prayed && soonAt > now;
        const ending = extras.endingOn !== false && slot.waqt !== 'isha' && !prayed && endAt > now && endAt > slot.start;
        const soonTitle = named(translate(lang, 'azanVerySoon', { w }), extras.name, lang);
        const endTitle = named(translate(lang, 'waqtEndingTitle', { w, m: num(REMIND_BEFORE, lang) }), extras.name, lang);
        if (hasPrayerAlarm) {
          if (soon) alarm(soonAt, soonTitle, lineBody(soonId, lang), { ...q, dua: soonId, phase: 'soon' });
          if (ending) alarm(endAt, endTitle, lineBody(endId, lang), { ...q, dua: endId, phase: 'ending' });
          return;
        }
        const push = (at: Date, title: string, id: string, phase: string) =>
          jobs.push(
            Notifications.scheduleNotificationAsync({
              content: { title, body: lineBody(id, lang), data: { ...q, dua: id, phase }, color: '#E3B04B', priority: Notifications.AndroidNotificationPriority.MAX },
              trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'prayer_alert' },
            }),
          );
        if (soon) push(soonAt, soonTitle, soonId, 'soon');
        if (ending) push(endAt, endTitle, endId, 'ending');
      });
    }
    for (let i = 0; i < 3; i++) {
      const day = addDays(now, i);
      // the last third of the night, for Tahajjud (only if switched on)
      if (extras.tahajjud) {
        const at = tahajjudTime(day, s);
        if (at > now && hasPrayerAlarm)
          alarm(at, named(translate(lang, 'tahajjudTitle'), extras.name, lang), lineBody('r_night', lang), {
            waqt: 'tahajjud',
            dua: 'r_night',
          });
        else if (at > now)
          jobs.push(
            Notifications.scheduleNotificationAsync({
              content: {
                title: named(translate(lang, 'tahajjudTitle'), extras.name, lang),
                body: lineBody('r_night', lang),
                data: { waqt: 'tahajjud', dua: 'r_night' },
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
