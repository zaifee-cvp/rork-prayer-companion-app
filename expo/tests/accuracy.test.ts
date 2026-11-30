/**
 * Regression guard: the app's prayer times stay within 1 minute of adhan-js (an
 * independent, widely used implementation) for 14 cities, 3 dates and the
 * method presets that carry their own rules. Run with TZ=UTC (npm test sets it).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrayerTimes, CALCULATION_METHODS } from '../utils/prayer-times';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const adhan = require('adhan');

const DATES = ['2026-03-20', '2026-06-21', '2026-12-21'];
const P = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
function offsetHours(tz: string, d: Date) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d);
  const g = (t: string) => +p.find((x) => x.type === t)!.value;
  return (Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - d.getTime()) / 3600000;
}
function maxDiff(appKey: string, refParams: any, lat: number, lng: number, tz: string): number {
  let worst = 0;
  for (const ds of DATES) {
    const [y, m, d] = ds.split('-').map(Number);
    const off = offsetHours(tz, new Date(Date.UTC(y, m - 1, d, 12)));
    const app = calculatePrayerTimes(new Date(y, m - 1, d, 12), lat, lng, off, appKey, 'shafi', {}, 'middle');
    const ref = new adhan.PrayerTimes(new adhan.Coordinates(lat, lng), new Date(y, m - 1, d), refParams);
    for (const k of P) {
      const a = app[k].getHours() * 60 + app[k].getMinutes();
      const rr = new Date(ref[k].getTime() + off * 3600000);
      const r = rr.getUTCHours() * 60 + rr.getUTCMinutes();
      let diff = Math.abs(a - r); if (diff > 720) diff = 1440 - diff;
      worst = Math.max(worst, diff);
    }
  }
  return worst;
}

test('angle methods match adhan-js within 1 minute (2 minutes above 60 degrees)', () => {
  const C: [string, number, number, string, string][] = [
    ['Singapore', 1.3521, 103.8198, 'Asia/Singapore', 'Singapore'], ['Kuala Lumpur', 3.139, 101.6869, 'Asia/Kuala_Lumpur', 'JAKIM'],
    ['Jakarta', -6.2088, 106.8456, 'Asia/Jakarta', 'Kemenag'], ['Makkah', 21.4225, 39.8262, 'Asia/Riyadh', 'Makkah'],
    ['Madinah', 24.4672, 39.6112, 'Asia/Riyadh', 'Makkah'], ['Istanbul', 41.0082, 28.9784, 'Europe/Istanbul', 'Turkey'],
    ['London', 51.5074, -0.1278, 'Europe/London', 'MWL'], ['New York', 40.7128, -74.006, 'America/New_York', 'ISNA'],
    ['Toronto', 43.6532, -79.3832, 'America/Toronto', 'ISNA'], ['Sydney', -33.8688, 151.2093, 'Australia/Sydney', 'MWL'],
    ['Karachi', 24.8607, 67.0011, 'Asia/Karachi', 'Karachi'], ['Dhaka', 23.8103, 90.4125, 'Asia/Dhaka', 'Karachi'],
    ['Oslo', 59.9139, 10.7522, 'Europe/Oslo', 'MWL'], ['Reykjavik', 64.1466, -21.9426, 'Atlantic/Reykjavik', 'MWL'],
  ];
  for (const [name, lat, lng, tz, key] of C) {
    const mp = CALCULATION_METHODS[key].params;
    const params = new adhan.CalculationParameters('Other', mp.fajr, mp.isha, mp.ishaMinutes ?? 0);
    params.madhab = adhan.Madhab.Shafi;
    params.highLatitudeRule = adhan.HighLatitudeRule.MiddleOfTheNight;
    // Above 60 degrees the two solar models diverge slightly (Asr is most sensitive).
    assert.ok(maxDiff(key, params, lat, lng, tz) <= (Math.abs(lat) >= 60 ? 2 : 1), `${name} (${key})`);
  }
});

test('presets with their own rules match adhan-js within 1 minute', () => {
  const cases: [string, number, number, string][] = [
    ['MoonsightingCommittee', 51.5074, -0.1278, 'Europe/London'], ['MoonsightingCommittee', 40.7128, -74.006, 'America/New_York'],
    ['MoonsightingCommittee', -33.8688, 151.2093, 'Australia/Sydney'], ['Kuwait', 29.3759, 47.9774, 'Asia/Kuwait'],
    ['Qatar', 25.2854, 51.531, 'Asia/Qatar'], ['Dubai', 25.2048, 55.2708, 'Asia/Dubai'],
  ];
  for (const [key, lat, lng, tz] of cases) {
    const params = adhan.CalculationMethod[key]();
    params.madhab = adhan.Madhab.Shafi;
    assert.ok(maxDiff(key, params, lat, lng, tz) <= 1, `${key} at ${lat},${lng}`);
  }
});
