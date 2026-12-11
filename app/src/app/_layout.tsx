import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View, AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '@/components/ui';
import { reminderDua, scheduleReminders } from '@/lib/notifications';
import { dateKey } from '@/lib/hijri';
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
  const lang = useApp((s) => s.lang);
  const notify = useApp((s) => s.notify);
  const hijriOffset = useApp((s) => s.hijriOffset);
  const lead = useApp((s) => s.remindLead ?? 0);
  const off = useApp((s) => s.remindOff ?? NO_OFF);
  const tahajjud = useApp((s) => s.remindTahajjud ?? false);
  const userName = useApp((s) => s.name);
  // only what the jar's reminders need, as a stable string so they reschedule when it changes
  const jarKey = useApp((s) => {
    const d = s.jar?.duas ?? [];
    const waiting = d.filter((x) => x.status === 'waiting');
    return JSON.stringify({ waiting: waiting.map((x) => x.cat), since: d.length ? d[d.length - 1].at : undefined, any: d.length > 0 || (s.jar?.thanks.length ?? 0) > 0 });
  });
  useEffect(() => {
    if (settings) scheduleReminders(settings, lang, notify, hijriOffset, lead, off, { tahajjud, dayEnd: true, jar: JSON.parse(jarKey), name: userName });
  }, [settings, lang, notify, hijriOffset, lead, off, tahajjud, jarKey, userName]);

  // when a waqt begins while the app is open (or the app is opened in its first 20 minutes),
  // the animated reminder appears once for that prayer
  useEffect(() => {
    if (!settings || !notify) return;
    const check = () => {
      const now = new Date();
      const st = useApp.getState();
      const slots = slotsFor(now, settings);
      const k = slots.findIndex((x) => now >= x.start && now.getTime() - x.start.getTime() < 20 * 60_000);
      if (k < 0 || (st.remindOff ?? []).includes(slots[k].waqt) || usePrayerCall.getState().call) return;
      const key = `prayer:${dateKey(now)}:${slots[k].waqt}`;
      if (st.eventAlerts[key]) return;
      st.markAlert(key);
      usePrayerCall.getState().show({ waqt: slots[k].waqt, dua: reminderDua(Math.floor(now.getTime() / 86_400_000), k) });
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
      usePrayerCall.getState().show({ waqt: data.waqt as CallWaqt, dua: String(data.dua) });
    };
    const last = Notifications.getLastNotificationResponse();
    if (last) open(last.notification.request.content.data);
    const a = Notifications.addNotificationResponseReceivedListener((r) => open(r.notification.request.content.data));
    const b = Notifications.addNotificationReceivedListener((n) => open(n.request.content.data));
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
