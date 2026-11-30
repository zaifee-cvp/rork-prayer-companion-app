// Cross-check: app calculatePrayerTimes vs adhan-js (independent library), same parameters.
process.env.TZ = 'UTC';
import { calculatePrayerTimes, CALCULATION_METHODS } from '../utils/prayer-times';
import { calculateQiblaDirection } from '../utils/qibla';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const adhan = require('adhan');
const C: [string, number, number, string, string][] = [
  ['Singapore', 1.3521, 103.8198, 'Asia/Singapore', 'Singapore'],
  ['Kuala Lumpur', 3.139, 101.6869, 'Asia/Kuala_Lumpur', 'JAKIM'],
  ['Jakarta', -6.2088, 106.8456, 'Asia/Jakarta', 'JAKIM'],
  ['Makkah', 21.4225, 39.8262, 'Asia/Riyadh', 'Makkah'],
  ['Madinah', 24.4672, 39.6112, 'Asia/Riyadh', 'Makkah'],
  ['Dubai', 25.2048, 55.2708, 'Asia/Dubai', 'Karachi'],
  ['Istanbul', 41.0082, 28.9784, 'Europe/Istanbul', 'Turkey'],
  ['London', 51.5074, -0.1278, 'Europe/London', 'MWL'],
  ['New York', 40.7128, -74.006, 'America/New_York', 'ISNA'],
  ['Toronto', 43.6532, -79.3832, 'America/Toronto', 'ISNA'],
  ['Sydney', -33.8688, 151.2093, 'Australia/Sydney', 'MWL'],
  ['Karachi', 24.8607, 67.0011, 'Asia/Karachi', 'Karachi'],
  ['Dhaka', 23.8103, 90.4125, 'Asia/Dhaka', 'Karachi'],
  ['Oslo', 59.9139, 10.7522, 'Europe/Oslo', 'MWL'],
];
const DATES = ['2026-03-20', '2026-06-21', '2026-12-21'];
function offsetHours(tz: string, d: Date) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d);
  const g = (t: string) => +p.find((x) => x.type === t)!.value;
  return (Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - d.getTime()) / 3600000;
}
const hm = (d: Date) => d.toISOString().slice(11, 16);
const mins = (s: string) => +s.slice(0, 2) * 60 + +s.slice(3);
let worst = 0; const rows: string[] = [];
const P = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
for (const [name, lat, lng, tz, mk] of C) {
  for (const ds of DATES) {
    const [y, m, dd] = ds.split('-').map(Number);
    const noon = new Date(Date.UTC(y, m - 1, dd, 12));
    const off = offsetHours(tz, noon);
    const app = calculatePrayerTimes(new Date(y, m - 1, dd, 12), lat, lng, off, mk, 'shafi', {}, 'middle');
    const mp = CALCULATION_METHODS[mk].params;
    const params = new adhan.CalculationParameters('Other', mp.fajr, mp.isha, mp.ishaMinutes ?? 0);
    params.madhab = adhan.Madhab.Shafi;
    params.highLatitudeRule = adhan.HighLatitudeRule.MiddleOfTheNight;
    const ref = new adhan.PrayerTimes(new adhan.Coordinates(lat, lng), new Date(y, m - 1, dd), params);
    const cells: string[] = [];
    for (const k of P) {
      const a = hm(app[k]);
      const r = hm(new Date(ref[k].getTime() + off * 3600000));
      let diff = mins(a) - mins(r); if (diff > 720) diff -= 1440; if (diff < -720) diff += 1440;
      worst = Math.max(worst, Math.abs(diff));
      cells.push(`${a}${diff ? `(${diff > 0 ? '+' : ''}${diff})` : ''}`);
    }
    rows.push(`| ${name} | ${ds} | ${mk} | ${cells.join(' | ')} |`);
  }
}
console.log('| City | Date | Method | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |');
console.log('|---|---|---|---|---|---|---|---|---|');
console.log(rows.join('\n'));
console.log(`\nLargest difference vs adhan-js: ${worst} min`);
// Methods with their own rules: compare against adhan's built-in presets.
console.log('\nPresets vs adhan-js built-in methods (Shafi, 3 dates each):');
const PRESETS: [string, string, [string, number, number, string][]][] = [
  ['MoonsightingCommittee', 'MoonsightingCommittee', [['London', 51.5074, -0.1278, 'Europe/London'], ['New York', 40.7128, -74.006, 'America/New_York'], ['Toronto', 43.6532, -79.3832, 'America/Toronto'], ['Sydney', -33.8688, 151.2093, 'Australia/Sydney']]],
  ['Kuwait', 'Kuwait', [['Kuwait City', 29.3759, 47.9774, 'Asia/Kuwait']]],
  ['Qatar', 'Qatar', [['Doha', 25.2854, 51.531, 'Asia/Qatar']]],
  ['Dubai', 'Dubai', [['Dubai', 25.2048, 55.2708, 'Asia/Dubai']]],
];
let worstPreset = 0;
for (const [appKey, adhanKey, places] of PRESETS) {
  for (const [name, lat, lng, tz] of places) {
    for (const ds of DATES) {
      const [y, m, dd] = ds.split('-').map(Number);
      const off = offsetHours(tz, new Date(Date.UTC(y, m - 1, dd, 12)));
      const app = calculatePrayerTimes(new Date(y, m - 1, dd, 12), lat, lng, off, appKey, 'shafi', {}, 'middle');
      const params = adhan.CalculationMethod[adhanKey]();
      params.madhab = adhan.Madhab.Shafi;
      const ref = new adhan.PrayerTimes(new adhan.Coordinates(lat, lng), new Date(y, m - 1, dd), params);
      const cells: string[] = [];
      for (const k of P) {
        const a = hm(app[k]); const r = hm(new Date(ref[k].getTime() + off * 3600000));
        let diff = mins(a) - mins(r); if (diff > 720) diff -= 1440; if (diff < -720) diff += 1440;
        worstPreset = Math.max(worstPreset, Math.abs(diff));
        cells.push(`${a}${diff ? `(${diff > 0 ? '+' : ''}${diff})` : ''}`);
      }
      console.log(`| ${name} | ${ds} | ${appKey} | ${cells.join(' | ')} |`);
    }
  }
}
console.log(`Largest preset difference vs adhan-js: ${worstPreset} min`);

console.log('\nQibla (app) vs adhan-js:');
for (const [name, lat, lng] of C) {
  const a = calculateQiblaDirection(lat, lng); const r = adhan.Qibla(new adhan.Coordinates(lat, lng));
  console.log(`${name}: ${a.toFixed(2)} vs ${r.toFixed(2)} (diff ${(a - r).toFixed(3)})`);
}
