import * as Location from 'expo-location';

/** give up after ms (offline, indoors): the caller falls back to the city list */
const within = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<null>((res) => setTimeout(() => res(null), ms))]);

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
  let label = `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  try {
    const [g] = (await within(Location.reverseGeocodeAsync({ latitude: lat, longitude: lng }), 4000)) ?? [];
    if (g?.city || g?.region) label = [g.city ?? g.region, g.country].filter(Boolean).join(', ');
  } catch {
    // offline — keep coordinates as the label
  }
  return { lat, lng, label };
}
