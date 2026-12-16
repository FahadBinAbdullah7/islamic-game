import * as Location from 'expo-location';
import { CITIES } from './prayer';

/** distance between two points on Earth, in km */
const km = (a1: number, o1: number, a2: number, o2: number) => {
  const r = Math.PI / 180;
  const x = Math.sin(((a2 - a1) * r) / 2) ** 2 + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin(((o2 - o1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};

/** give up after ms (offline, indoors): the caller falls back to the city list */
const within = <T>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<null>((res) => setTimeout(() => res(null), ms))]);

/** Gets an approximate location on-device. Returns null if not permitted. */
export async function locateMe(): Promise<{ lat: number; lng: number; label: string } | null> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (!perm.granted) return null;
  // works without internet: last known fix, else GPS (network location needs data)
  const pos =
    (await Location.getLastKnownPositionAsync({ maxAge: 1000 * 60 * 60 * 24 * 7 })) ??
    (await within(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), 20000));
  if (!pos) return null;
  const { latitude: lat, longitude: lng } = pos.coords;
  // the label comes from the app's own city list, worked out on the phone: no location is ever
  // sent anywhere (not even to the system's geocoding service)
  let label = `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  const near = CITIES.map((c) => ({ c, d: km(lat, lng, c.lat, c.lng) })).sort((a, b) => a.d - b.d)[0];
  if (near && near.d < 60) label = near.c.label;
  return { lat, lng, label };
}
