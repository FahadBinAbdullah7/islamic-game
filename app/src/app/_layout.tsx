import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View, AppState, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '@/components/ui';
import { REMIND_BEFORE, reminderDua, scheduleReminders } from '@/lib/notifications';
import { endingLine } from '@/content/reminders';
import { addDays, dateKey, startOfDay } from '@/lib/hijri';
import { slotsFor } from '@/lib/prayer';
import * as Notifications from 'expo-notifications';
import { PrayerCall } from '@/components/PrayerCall';
import type { CallWaqt } from '@/lib/store';
import { preloadRunner } from '@/game/model';
import { cleanupDownloads } from '@/lib/updater';
import { useApp, usePrayerCall, usePrayerSettings } from '@/lib/store';

function useHydrated() {
  const [ok, setOk] = useState(useApp.persist.hasHydrated());
  useEffect(() => useApp.persist.onFinishHydration(() => setOk(true)), []);
  return ok;
}

function Reminders() {
  const settings = usePrayerSettings();
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  const lang = useApp((s) => s.lang);
  const notify = useApp((s) => s.notify);
  const hijriOffset = useApp((s) => s.hijriOffset);
  // prayers already done in the last days, so their "time is ending" reminder is not sent
  const doneKey = useApp((s) =>
    Object.entries(s.history ?? {})
      .flatMap(([day, rec]) => Object.keys(rec ?? {}).map((w) => `${day}:${w}`))
      .sort()
      .slice(-15)
      .join(','),
  );
  const off = useApp((s) => s.remindOff ?? NO_OFF);
  const tahajjud = useApp((s) => s.remindTahajjud ?? false);
  const userName = useApp((s) => s.name);
  const popup = useApp((s) => s.prayerPopup ?? true);
  // only what the jar's reminders need, as a stable string so they reschedule when it changes
  const jarKey = useApp((s) => {
    const d = s.jar?.duas ?? [];
    const waiting = d.filter((x) => x.status === 'waiting');
    return JSON.stringify({ waiting: waiting.map((x) => x.cat), since: d.length ? d[d.length - 1].at : undefined, any: d.length > 0 || (s.jar?.thanks.length ?? 0) > 0 });
  });
  useEffect(() => {
    if (settings)
      scheduleReminders(settings, lang, notify, hijriOffset, REMIND_BEFORE, off, {
        tahajjud,
        dayEnd: true,
        jar: JSON.parse(jarKey),
        name: userName,
        popup,
        done: doneKey ? doneKey.split(',') : [],
      });
  }, [settings, lang, notify, hijriOffset, off, tahajjud, jarKey, userName, popup, doneKey]);

  // while the app is open, the reminder appears at the same two moments as the alarms:
  // in the ten minutes before the Azan, and in the ten minutes before the time ends
  useEffect(() => {
    if (!settings || !notify) return;
    const check = () => {
      const now = new Date();
      const st = useApp.getState();
      const slots = slotsFor(now, settings);
      const t = now.getTime();
      const win = REMIND_BEFORE * 60_000;
      const dayNo = Math.floor(t / 86_400_000);
      const k = slots.findIndex((x) => t >= x.start.getTime() - win && t < x.start.getTime());
      const e = slots.findIndex((x) => x.waqt !== 'isha' && t >= x.end.getTime() - win && t < x.end.getTime() && !st.history?.[dateKey(x.start)]?.[x.waqt]);
      const hit = k >= 0 ? { i: k, phase: 'soon' as const } : e >= 0 ? { i: e, phase: 'ending' as const } : null;
      if (!hit || st.prayerPopup === false || (st.remindOff ?? []).includes(slots[hit.i].waqt) || usePrayerCall.getState().call) return;
      const slot = slots[hit.i];
      const key = `prayer:${dateKey(now)}:${slot.waqt}:${hit.phase}`;
      if (st.eventAlerts[key]) return;
      st.markAlert(key);
      usePrayerCall.getState().show({
        waqt: slot.waqt,
        dua: hit.phase === 'soon' ? reminderDua(dayNo, hit.i) : endingLine(dayNo, hit.i),
        phase: hit.phase,
        lead: REMIND_BEFORE,
        start: slot.start.getTime(),
        end: slot.end.getTime(),
      });
    };
    check();
    const timer = setInterval(check, 30_000);
    const sub = AppState.addEventListener('change', (a) => a === 'active' && check());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [settings, notify]);
  // a prayer reminder (tapped, or arriving while the app is open) also shows as a card in the app
  useEffect(() => {
    const open = (data: Record<string, unknown> | undefined) => {
      if (data?.open === 'today') router.push('/today');
      if (data?.open === 'checkin') router.push('/checkin');
      if (data?.open === 'jar') router.push('/jar');
      if (!data?.waqt || !data?.dua) return;
      if (data.waqt !== 'tahajjud') useApp.getState().markAlert(`prayer:${dateKey(new Date())}:${String(data.waqt)}`);
      // the waqt's times: the one of that name whose start is nearest now
      const slot =
        data.waqt === 'tahajjud' || !settingsRef.current
          ? undefined
          : [-1, 0, 1]
              .flatMap((d) => slotsFor(addDays(startOfDay(new Date()), d), settingsRef.current!))
              .filter((x) => x.waqt === data.waqt)
              .sort((a, b) => Math.abs(a.start.getTime() - Date.now()) - Math.abs(b.start.getTime() - Date.now()))[0];
      const soon = !!slot && slot.start.getTime() > Date.now() + 60_000;
      usePrayerCall.getState().show({
        waqt: data.waqt as CallWaqt,
        dua: String(data.dua),
        phase: data.waqt === 'tahajjud' ? 'start' : soon ? 'soon' : 'ending',
        lead: REMIND_BEFORE,
        start: slot?.start.getTime(),
        end: slot?.end.getTime(),
      });
    };
    // the web version has no system notifications: reminders there are the in-app pop-up only
    if (Platform.OS === 'web') return;
    const last = Notifications.getLastNotificationResponse();
    if (last) open(last.notification.request.content.data);
    const a = Notifications.addNotificationResponseReceivedListener((r) => open(r.notification.request.content.data));
    // arriving while the app is open: only raises the screen when the pop-up is on (a tap always opens it)
    const b = Notifications.addNotificationReceivedListener((n) => useApp.getState().prayerPopup !== false && open(n.request.content.data));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);
  return null;
}

const NO_OFF: string[] = [];

export default function RootLayout() {
  const hydrated = useHydrated();
  useEffect(() => {
    // the 3D figure for the story and reminders: parse it once, in the background
    const t = setTimeout(preloadRunner, 1500);
    // installed updates leave their ~60 MB installer behind in the cache: remove it
    cleanupDownloads();
    return () => clearTimeout(t);
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {hydrated ? (
        <>
          <Reminders />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade' }} />
          <PrayerCall />
        </>
      ) : (
        <View style={{ flex: 1, backgroundColor: C.bg, justifyContent: 'center' }}>
          <ActivityIndicator color={C.gold} />
        </View>
      )}
    </SafeAreaProvider>
  );
}
