/**
 * Prints prayer times from the app's own calculation code for fixed dates and
 * locations, so a redesign can be checked for zero calculation changes:
 *   TZ=UTC npx tsx scripts/prayer-baseline.ts > ../docs/redesign/prayer-baseline.json
 * then re-run after changes and diff. Times are printed as HH:MM in the
 * location's own offset.
 */
import { calculatePrayerTimes } from '../utils/prayer-times';
import { calculateQiblaDirection, calculateDistance } from '../utils/qibla';
import { tabularHijri as gregorianToHijri, formatHijriDate } from '../utils/hijri';

const places = [
  { name: 'Singapore', lat: 1.3521, lng: 103.8198, tz: 8, method: 'Singapore' },
  { name: 'London', lat: 51.5074, lng: -0.1278, tz: 0, method: 'MWL' },
  { name: 'Jakarta', lat: -6.2088, lng: 106.8456, tz: 7, method: 'MWL' },
  { name: 'Oslo (high latitude)', lat: 59.9139, lng: 10.7522, tz: 1, method: 'MWL' },
  { name: 'Reykjavik (high latitude)', lat: 64.1466, lng: -21.9426, tz: 0, method: 'MWL' },
];
const dates = ['2026-03-20', '2026-06-21', '2026-11-30', '2026-12-21'];
const fmt = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

const out: Record<string, unknown> = {};
for (const p of places) {
  const rows: Record<string, unknown> = {};
  for (const ds of dates) {
    const [y, m, d] = ds.split('-').map(Number);
    const date = new Date(y, m - 1, d, 12, 0, 0);
    const res: any = calculatePrayerTimes(date, p.lat, p.lng, p.tz, p.method, 'shafi', {}, 'middle');
    const t: Record<string, string> = {};
    for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) t[k] = fmt(res[k]);
    rows[ds] = t;
  }
  out[p.name] = {
    qibla: Number(calculateQiblaDirection(p.lat, p.lng).toFixed(2)),
    kaabaKm: Math.round(calculateDistance(p.lat, p.lng, 21.4225, 39.8262)),
    times: rows,
  };
}
out.hijri = Object.fromEntries(dates.map((ds) => {
  const [y, m, d] = ds.split('-').map(Number);
  return [ds, formatHijriDate(gregorianToHijri(new Date(y, m - 1, d, 12)))];
}));
console.log(JSON.stringify(out, null, 2));
