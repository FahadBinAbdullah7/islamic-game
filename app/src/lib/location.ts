import * as Location from 'expo-location';

/** Gets an approximate location on-device. Returns null if not permitted. */
export async function locateMe(): Promise<{ lat: number; lng: number; label: string } | null> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (!perm.granted) return null;
  const pos =
    (await Location.getLastKnownPositionAsync({ maxAge: 1000 * 60 * 60 * 24 })) ??
    (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));
  const { latitude: lat, longitude: lng } = pos.coords;
  let label = `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  try {
    const [g] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    if (g?.city || g?.region) label = [g.city ?? g.region, g.country].filter(Boolean).join(', ');
  } catch {
    // offline — keep coordinates as the label
  }
  return { lat, lng, label };
}
