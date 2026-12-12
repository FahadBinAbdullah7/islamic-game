import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';

/** popup: open the prayer screen by itself (full-screen); false posts only the notification */
export type PrayerAlarm = { id: number; at: number; title: string; body: string; url: string; popup: boolean };

type Native = {
  schedule(json: string): void;
  cancelAll(): void;
  canFullScreen(): boolean;
  openFullScreenSettings(): void;
  release(unlock: boolean): void;
  isLocked(): boolean;
};

const native = Platform.OS === 'android' ? requireOptionalNativeModule<Native>('PrayerAlarm') : null;

/** true when the full-screen prayer alarms are available (Android, this build) */
export const hasPrayerAlarm = !!native;
export const scheduleAlarms = (list: PrayerAlarm[]) => native?.schedule(JSON.stringify(list));
export const cancelAlarms = () => native?.cancelAll();
export const canFullScreen = () => native?.canFullScreen() ?? true;
export const openFullScreenSettings = () => native?.openFullScreenSettings();
export const releaseLockScreen = (unlock = false) => native?.release(unlock);
