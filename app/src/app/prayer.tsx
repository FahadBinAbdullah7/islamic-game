import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { dateKey } from '@/lib/hijri';
import { openPrayerCall, useApp, type CallWaqt } from '@/lib/store';

/**
 * Where a prayer alarm opens the app (dhikrjourney://prayer?waqt=…): it raises the prayer
 * screen over whatever was showing, then steps back out of the way underneath it.
 */
export default function PrayerLink() {
  const q = useLocalSearchParams<{ waqt: string; dua: string; phase?: string; start?: string; end?: string; azan?: string; est?: string }>();
  useEffect(() => {
    if (q.waqt && q.dua) {
      if (q.waqt !== 'tahajjud' && q.phase) useApp.getState().markAlert(`prayer:${dateKey(new Date())}:${q.waqt}:${q.phase}`);
      openPrayerCall({
        waqt: q.waqt as CallWaqt,
        dua: q.dua,
        phase: q.phase === 'soon' ? 'soon' : q.phase === 'ending' ? 'ending' : 'start',
        start: q.start ? Number(q.start) : undefined,
        end: q.end ? Number(q.end) : undefined,
        // alarms set by an older version carry no Azan time: they counted to the start of the waqt
        azan: q.azan ? Number(q.azan) : q.start ? Number(q.start) : undefined,
        est: !q.azan || q.est === '1',
      });
    }
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [q.waqt, q.dua, q.phase, q.start, q.end, q.azan, q.est]);
  return null;
}
