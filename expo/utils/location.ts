import cities, { City } from '@/constants/cities';

/** A place the user set themselves: from the phone's location or typed coordinates. */
export interface CustomLocation {
  name: string;
  lat: number;
  lng: number;
}

export function isValidCoordinate(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(bLat - aLat);
  const dLng = r(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function nearestCity(lat: number, lng: number): City {
  let best = cities[0];
  let bestD = Infinity;
  for (const c of cities) {
    const d = distanceKm(lat, lng, c.lat, c.lng);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best;
}

/**
 * The City the app calculates with. A custom location keeps its own coordinates;
 * the compass declination is borrowed from the nearest listed city (declination
 * changes slowly over distance; documented limitation), and time comes from the
 * device or the manual time zone setting, never from this object.
 */
export function cityFromCustom(loc: CustomLocation): City {
  const near = nearestCity(loc.lat, loc.lng);
  return { name: loc.name, country: '', lat: loc.lat, lng: loc.lng, timezone: near.timezone, declination: near.declination };
}

/** "Singapore", "London, United Kingdom", or a custom place name. */
export function formatCityLabel(city: Pick<City, 'name' | 'country'>): string {
  if (!city.country || city.name === city.country) return city.name;
  return `${city.name}, ${city.country}`;
}

export function formatCoordinate(lat: number, lng: number): string {
  const f = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(3)}°${v >= 0 ? pos : neg}`;
  return `${f(lat, 'N', 'S')} ${f(lng, 'E', 'W')}`;
}

type LocationModule = typeof import('expo-location');

/** expo-location is a native module: loaded lazily so a build without it keeps working. */
function loadLocation(): LocationModule | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('expo-location') as LocationModule;
  } catch {
    return null;
  }
}

export type LocateResult =
  | { ok: true; location: CustomLocation }
  | { ok: false; reason: 'unavailable' | 'denied' | 'failed' };

/** Asks for when-in-use permission (only now, when the user taps), reads one
 * position at modest accuracy, and names it from the phone's geocoder when it can. */
export async function locateOnce(): Promise<LocateResult> {
  const Location = loadLocation();
  if (!Location) return { ok: false, reason: 'unavailable' };
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') return { ok: false, reason: 'denied' };
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const lat = Math.round(pos.coords.latitude * 1000) / 1000; // ~100 m, plenty for prayer times
    const lng = Math.round(pos.coords.longitude * 1000) / 1000;
    let name = 'My location';
    try {
      const [place] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
      name = place?.city || place?.subregion || place?.district || place?.region || name;
    } catch {
      // Geocoding is optional; coordinates are what matter.
    }
    return { ok: true, location: { name, lat, lng } };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
