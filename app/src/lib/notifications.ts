import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import { EVENT_GUIDE, REMIND_AT, upcomingEvents } from '@/content/events';
import { OCCASION_NAMES } from '@/content/occasions';
import { addDays, startOfDay } from './hijri';
import { translate, type Lang } from './i18n';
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
export async function scheduleReminders(s: PrayerSettings, lang: Lang, enabled: boolean, hijriOffset = 0) {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!enabled) return;
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('waqt', {
        name: 'Prayer reminders',
        importance: AndroidImportance.DEFAULT,
      });
    }
    const now = new Date();
    for (let i = 0; i < 3; i++) {
      for (const slot of slotsFor(addDays(now, i), s)) {
        if (slot.start <= now) continue;
        const w = WAQT_NAMES[slot.waqt][lang];
        await Notifications.scheduleNotificationAsync({
          content: { title: w, body: translate(lang, 'notifyBody', { w }), data: { waqt: slot.waqt } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: slot.start, channelId: 'waqt' },
        });
      }
    }
    // a week, two days and the morning of each big day
    for (const ev of upcomingEvents(startOfDay(now), hijriOffset)) {
      for (const before of REMIND_AT) {
        const at = addDays(ev.start, -before);
        at.setHours(9, 0, 0, 0);
        if (at <= now) continue;
        const e = OCCASION_NAMES[ev.id][lang];
        const title = before === 0 ? translate(lang, 'eventToday', { e }) : translate(lang, 'eventIn', { e, n: before });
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
