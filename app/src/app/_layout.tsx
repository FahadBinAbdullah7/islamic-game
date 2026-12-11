import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '@/components/ui';
import { scheduleReminders } from '@/lib/notifications';
import * as Notifications from 'expo-notifications';
import { PrayerCall } from '@/components/PrayerCall';
import type { WaqtId } from '@/lib/prayer';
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
  useEffect(() => {
    if (settings) scheduleReminders(settings, lang, notify, hijriOffset, lead);
  }, [settings, lang, notify, hijriOffset, lead]);
  // a prayer reminder (tapped, or arriving while the app is open) also shows as a card in the app
  useEffect(() => {
    const open = (data: Record<string, unknown> | undefined) => {
      if (data?.waqt && data?.dua) usePrayerCall.getState().show({ waqt: data.waqt as WaqtId, dua: String(data.dua) });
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

export default function RootLayout() {
  const hydrated = useHydrated();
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
