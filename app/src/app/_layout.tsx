import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '@/components/ui';
import { scheduleReminders } from '@/lib/notifications';
import { useApp, usePrayerSettings } from '@/lib/store';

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
  useEffect(() => {
    if (settings) scheduleReminders(settings, lang, notify, hijriOffset);
  }, [settings, lang, notify, hijriOffset]);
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
        </>
      ) : (
        <View style={{ flex: 1, backgroundColor: C.bg, justifyContent: 'center' }}>
          <ActivityIndicator color={C.gold} />
        </View>
      )}
    </SafeAreaProvider>
  );
}
