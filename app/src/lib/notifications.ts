import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import { dua, translit } from '@/content/duas';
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
/** the dua that comes with each prayer's reminder, changing day to day */
const BEFORE_PRAYER = ['after_wudu', 'after_adhan', 'enter_masjid', 'after_wudu', 'after_adhan'];
export const reminderDua = (dayIndex: number, waqtIndex: number) => BEFORE_PRAYER[(dayIndex + waqtIndex) % BEFORE_PRAYER.length];

export async function scheduleReminders(s: PrayerSettings, lang: Lang, enabled: boolean, hijriOffset = 0, lead = 0) {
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
      // pops up over the screen (heads-up), with a gentle double buzz and a gold light
      await Notifications.setNotificationChannelAsync('prayer', {
        name: 'Prayer time',
        importance: AndroidImportance.HIGH,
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
        const at = new Date(slot.start.getTime() - lead * 60_000);
        if (at <= now) return;
        const w = WAQT_NAMES[slot.waqt][lang];
        const id = reminderDua(dayIndex, k);
        const d = dua(id);
        const meaning = lang === 'bn' ? d.bn : lang === 'en' ? d.en : '';
        const title = lead > 0 ? `🕌 ${translate(lang, 'remindSoon', { w, m: lead })}` : translate(lang, 'remindTitle', { w });
        const body = [`🤲 ${d.ar}`, translit(d, lang), meaning && `“${meaning}”`, `🎮 ${translate(lang, 'remindPlay', { w })}`].filter(Boolean).join('\n');
        jobs.push(
          Notifications.scheduleNotificationAsync({
            content: { title, body, data: { waqt: slot.waqt, dua: id }, color: '#E3B04B', priority: Notifications.AndroidNotificationPriority.MAX },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'prayer' },
          }),
        );
      });
    }
    await Promise.all(jobs);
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
