/**
 * In-app updates for the GitHub APK.
 *
 * Every release carries a `version.json` asset (written by .github/workflows/release.yml).
 * We read it through github.com's "latest release download" redirect — a plain file download,
 * NOT the GitHub REST API — so there is no 60-requests-per-hour limit and no website to maintain.
 */
import * as Application from 'expo-application';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const REPO = 'FahadBinAbdullah7/islamic-game';
const VERSION_URL = `https://github.com/${REPO}/releases/latest/download/version.json`;

export type Release = { version: string; url: string; size: number; notes: string; current: string };

/** "1.10.0" > "1.9.2" */
export function newer(a: string, b: string) {
  const p = (v: string) =>
    String(v || '0')
      .replace(/^v/i, '')
      .split('.')
      .map((x) => parseInt(x, 10) || 0);
  const x = p(a);
  const y = p(b);
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}

/** Only APKs from this repository's own releases (Android additionally checks the signing key). */
const okUrl = (u: unknown): u is string => typeof u === 'string' && u.startsWith(`https://github.com/${REPO}/releases/download/`) && /\.apk$/i.test(u);

/** Updates only make sense in the installed APK — not in Expo Go or dev builds. */
/** the Google Play build updates only through Play, never by itself */
const fromPlay = () => Constants.expoConfig?.extra?.store === 'play';
export const updatesSupported = () => !fromPlay() && Platform.OS === 'android' && !__DEV__ && Application.applicationId !== 'host.exp.exponent';

export const installedVersion = () => Application.nativeApplicationVersion ?? '0.0.0';

/** Newer release than the installed app, or null. Throws on network errors. */
export async function checkForUpdate(): Promise<Release | null> {
  if (!updatesSupported()) return null;
  const r = await fetch(`${VERSION_URL}?t=${Date.now()}`, { cache: 'no-store' } as RequestInit);
  if (r.status === 404) return null; // no release yet
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  const j = await r.json();
  if (!j?.version || !okUrl(j.apk)) return null;
  const version = String(j.version).replace(/^v/i, '');
  const current = installedVersion();
  if (!newer(version, current)) return null;
  return { version, url: j.apk, size: Number(j.size) || 0, notes: String(j.notes ?? '').slice(0, 600), current };
}

/**
 * Downloaded update installers (~60 MB each) are only needed until Android installs them.
 * Remove every one left in the cache: called at app start and before a new download.
 */
export async function cleanupDownloads() {
  try {
    const dir = FileSystem.cacheDirectory;
    if (!dir) return;
    const files = await FileSystem.readDirectoryAsync(dir);
    await Promise.all(files.filter((f) => /^update-.*\.apk$/i.test(f)).map((f) => FileSystem.deleteAsync(dir + f, { idempotent: true })));
  } catch {
    // nothing to clean
  }
}

/** Download the APK and hand it to Android's installer. */
export async function installUpdate(rel: Release, onProgress: (fraction: number) => void) {
  const dest = `${FileSystem.cacheDirectory}update-${rel.version}.apk`;
  await cleanupDownloads();
  const dl = FileSystem.createDownloadResumable(rel.url, dest, {}, (p) => {
    const total = p.totalBytesExpectedToWrite || rel.size;
    if (total > 0) onProgress(p.totalBytesWritten / total);
  });
  const res = await dl.downloadAsync();
  if (!res || res.status !== 200) throw new Error(`Download failed (${res?.status ?? '?'})`);
  const uri = await FileSystem.getContentUriAsync(res.uri);
  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: uri,
    type: 'application/vnd.android.package-archive',
    flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
  });
}
