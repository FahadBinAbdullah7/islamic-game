import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { dateKey } from '@/lib/hijri';
import { useApp, usePrayerCall, type CallWaqt } from '@/lib/store';

/**
 * Where a prayer alarm opens the app (dhikrjourney://prayer?waqt=…): it raises the prayer
 * screen over whatever was showing, then steps back out of the way underneath it.
 */
export default function PrayerLink() {
  const q = useLocalSearchParams<{ waqt: string; dua: string; phase?: string; lead?: string; start?: string; end?: string }>();
  useEffect(() => {
    if (q.waqt && q.dua) {
      if (q.waqt !== 'tahajjud' && q.phase) useApp.getState().markAlert(`prayer:${dateKey(new Date())}:${q.waqt}:${q.phase}`);
      usePrayerCall.getState().show({
        waqt: q.waqt as CallWaqt,
        dua: q.dua,
        phase: q.phase === 'soon' ? 'soon' : q.phase === 'ending' ? 'ending' : 'start',
        lead: q.lead ? Number(q.lead) : undefined,
        start: q.start ? Number(q.start) : undefined,
        end: q.end ? Number(q.end) : undefined,
      });
    }
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [q.waqt, q.dua, q.phase, q.lead, q.start, q.end]);
  return null;
}
