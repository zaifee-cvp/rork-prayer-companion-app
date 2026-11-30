// Run: npm test   (Node test runner via tsx; no device needed)
process.env.TZ = 'UTC'; // baseline was generated in UTC; set before any Date use

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calculatePrayerTimes, PrayerTimesResult } from '../utils/prayer-times';
import { calculateQiblaDirection, calculateDistance } from '../utils/qibla';
import { gregorianToHijri, tabularHijri, formatHijriDate } from '../utils/hijri';
import { toTrueHeading, nextDialRotation, firstOfMonth, offsetForDate, computeUpcoming } from '../utils/redesign-helpers';
import { turnInstruction, accuracyLabel } from '../components/ui/qibla-status';
import { PREMIUM_FEATURES } from '../constants/premium';
import cities from '../constants/cities';

const baseline = JSON.parse(readFileSync(join(__dirname, '../../docs/redesign/prayer-baseline.json'), 'utf8'));
const PLACES: Record<string, { lat: number; lng: number; tz: number; method: string }> = {
  Singapore: { lat: 1.3521, lng: 103.8198, tz: 8, method: 'Singapore' },
  London: { lat: 51.5074, lng: -0.1278, tz: 0, method: 'MWL' },
  Jakarta: { lat: -6.2088, lng: 106.8456, tz: 7, method: 'MWL' },
  'Oslo (high latitude)': { lat: 59.9139, lng: 10.7522, tz: 1, method: 'MWL' },
  'Reykjavik (high latitude)': { lat: 64.1466, lng: -21.9426, tz: 0, method: 'MWL' },
};
const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

test('prayer times, Qibla bearing and Hijri dates match the pre-redesign baseline', () => {
  for (const [name, p] of Object.entries(PLACES)) {
    const base = baseline[name];
    assert.equal(Number(calculateQiblaDirection(p.lat, p.lng).toFixed(2)), base.qibla, `${name} qibla`);
    assert.equal(Math.round(calculateDistance(p.lat, p.lng, 21.4225, 39.8262)), base.kaabaKm, `${name} distance`);
    for (const [ds, expected] of Object.entries(base.times as Record<string, Record<string, string>>)) {
      const [y, m, d] = ds.split('-').map(Number);
      const res = calculatePrayerTimes(new Date(y, m - 1, d, 12), p.lat, p.lng, p.tz, p.method, 'shafi', {}, 'middle') as any;
      for (const k of Object.keys(expected)) assert.equal(hhmm(res[k]), expected[k], `${name} ${ds} ${k}`);
    }
  }
  for (const [ds, h] of Object.entries(baseline.hijri as Record<string, string>)) {
    const [y, m, d] = ds.split('-').map(Number);
    // Baseline was recorded with the tabular calendar, which is kept as the fallback.
    assert.equal(formatHijriDate(tabularHijri(new Date(y, m - 1, d, 12))), h);
  }
});

test('true heading adds declination and wraps', () => {
  assert.equal(toTrueHeading(10, -12.5), 357.5);
  assert.equal(toTrueHeading(355, 11.3).toFixed(1), '6.3');
  assert.equal(toTrueHeading(0, 0), 0);
});

test('every city has a plausible magnetic declination', () => {
  for (const c of cities) {
    assert.equal(typeof c.declination, 'number', c.name);
    assert.ok(Math.abs(c.declination) < 25, `${c.name} ${c.declination}`);
  }
  assert.equal(cities.find((c) => c.name === 'New York')?.declination, -12.5);
});

test('dial rotation always takes the short way, after any number of turns', () => {
  for (const prev of [0, 359, -359, 1000, -1000, 7200]) {
    for (const h of [0, 1, 90, 179, 181, 270, 359]) {
      const next = nextDialRotation(prev, h);
      assert.ok(Math.abs(next - prev) <= 180, `step ${prev}->${next}`);
      assert.equal(((Math.round(next) % 360) + 360) % 360, (360 - h) % 360, `prev ${prev} heading ${h}`);
    }
  }
});

test('turn instruction: aligned within 5 degrees, otherwise left/right by the short way', () => {
  assert.equal(turnInstruction(293, null), null);
  assert.deepEqual(turnInstruction(293, 290), { text: 'Facing Qibla', aligned: true });
  assert.deepEqual(turnInstruction(2, 358), { text: 'Facing Qibla', aligned: true });
  assert.deepEqual(turnInstruction(293, 200), { text: 'Turn right 93°', aligned: false });
  assert.deepEqual(turnInstruction(10, 300), { text: 'Turn right 70°', aligned: false });
  assert.deepEqual(turnInstruction(293, 20), { text: 'Turn left 87°', aligned: false });
});

test('compass status never claims accuracy is "good"', () => {
  for (const a of ['low', 'medium', 'high'] as const) assert.ok(!/good|accurate|precise/i.test(accuracyLabel(a)));
});

test('month stepping never skips a month (e.g. from the 31st)', () => {
  const jan31 = new Date(2026, 0, 31, 12);
  assert.equal(firstOfMonth(jan31, 1).getMonth(), 1); // February, not March
  assert.equal(firstOfMonth(jan31, -1).getMonth(), 11);
  assert.equal(firstOfMonth(new Date(2026, 11, 31), 1).getFullYear(), 2027);
});

test('per-date offset follows the device zone, else the manual zone', () => {
  const d = new Date(2026, 5, 21, 12);
  assert.equal(offsetForDate(d, true, 99), -d.getTimezoneOffset() / 60);
  assert.equal(offsetForDate(d, false, 5.5), 5.5);
});

test('after Isha the next prayer rolls over to tomorrow\'s Fajr', () => {
  const day = (h: number, m = 0) => new Date(2026, 10, 30, h, m);
  const today = { fajr: day(5, 29), sunrise: day(6, 52), dhuhr: day(12, 53), asr: day(16, 18), maghrib: day(18, 55), isha: day(20, 9) } as PrayerTimesResult;
  const tomorrowFajr = new Date(2026, 11, 1, 5, 30);

  const before = computeUpcoming({ name: 'dhuhr', time: today.dhuhr }, today, day(11, 0), null)!;
  assert.equal(before.name, 'dhuhr');
  assert.equal(before.isTomorrow, false);
  assert.ok(before.progress > 0 && before.progress < 1);

  const late = computeUpcoming(null, today, day(23, 0), tomorrowFajr)!;
  assert.equal(late.name, 'fajr');
  assert.equal(late.isTomorrow, true);
  assert.equal(late.countdown.hours, 6);
  assert.equal(late.countdown.minutes, 30);
  assert.ok(late.progress > 0 && late.progress < 1);
});

test('Premium card/paywall list matches the real gates', () => {
  assert.deepEqual(PREMIUM_FEATURES.map((f) => f.key), ['quran', 'translations', 'monthly', 'streak']);
  for (const f of PREMIUM_FEATURES) assert.ok(!/offline|ad-free|no ads/i.test(f.short + f.long), f.key);
});

test('fitsCompactRow: 4-up shortcuts on normal phones, stacked on narrow or large text', async () => {
  const { fitsCompactRow } = await import('../constants/layout');
  assert.equal(fitsCompactRow(360, 1), true);
  assert.equal(fitsCompactRow(339, 1), false);
  assert.equal(fitsCompactRow(390, 1.3), false);
});

test('headlinePrice: 99 cents only for a real USD 0.99 store price, else the store string', async () => {
  const { headlinePrice } = await import('../constants/premium');
  assert.equal(headlinePrice({ price: 0.99, currencyCode: 'USD', priceString: '$0.99' }), '99¢');
  assert.equal(headlinePrice({ price: 4.5, currencyCode: 'MYR', priceString: 'RM4.50' }), 'RM4.50');
  assert.equal(headlinePrice({ price: 1.29, currencyCode: 'USD', priceString: '$1.29' }), '$1.29');
  assert.equal(headlinePrice(undefined), null);
});

test('Premium list never claims free features (alerts, no-ads) as Premium benefits', async () => {
  const { PREMIUM_FEATURES, FREE_FEATURES } = await import('../constants/premium');
  const premiumText = PREMIUM_FEATURES.map((f) => f.long + ' ' + f.short).join(' ').toLowerCase();
  assert.ok(!/alert|notification|\bads?\b|advert/.test(premiumText));
  assert.ok(FREE_FEATURES.some((f) => /all five prayers/.test(f)));
});

test('i18n: English fallback, placeholders, unreviewed languages never used', async () => {
  const i18n = await import('../i18n/core');
  assert.equal(i18n.resolveLanguage('ar'), 'en'); // not reviewed yet
  assert.equal(i18n.resolveLanguage('xx'), 'en');
  assert.equal(i18n.t('paywall.title.withPrice', { price: '99¢' }), '365 Days of Faith.\nJust 99¢.');
  assert.equal(i18n.isRTL('ar'), true);
  assert.equal(i18n.isRTL('ur'), true);
  assert.equal(i18n.isRTL('ms'), false);
});

test('Hijri: Umm al-Qura used when available, matches the reference for 2026-2027, adjustment shifts days', () => {
  const ref = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
  let mismatches = 0;
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2028, 0, 1); t += 86400000) {
    const u = new Date(t);
    const p = Object.fromEntries(ref.formatToParts(u).filter((x) => x.type !== 'literal').map((x) => [x.type, parseInt(x.value.replace(/[^0-9]/g, ''), 10)]));
    const h = gregorianToHijri(new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), 12));
    if (h.year !== p.year || h.month !== p.month || h.day !== p.day) mismatches++;
  }
  assert.equal(mismatches, 0);
  const d = new Date(2026, 10, 30, 12);
  assert.equal(formatHijriDate(gregorianToHijri(d)), '20 Jumada al-Thani 1448 AH');
  assert.equal(formatHijriDate(gregorianToHijri(d, 1)), '21 Jumada al-Thani 1448 AH');
  assert.equal(formatHijriDate(gregorianToHijri(d, -1)), '19 Jumada al-Thani 1448 AH');
});

test('Custom location: validation, nearest-city declination, label', async () => {
  const loc = await import('../utils/location');
  assert.equal(loc.isValidCoordinate(3.595, 98.672), true);
  assert.equal(loc.isValidCoordinate(91, 0), false);
  assert.equal(loc.isValidCoordinate(0, 181), false);
  assert.equal(loc.isValidCoordinate(NaN, 0), false);
  const medan = loc.cityFromCustom({ name: 'Medan', lat: 3.595, lng: 98.672 });
  assert.equal(medan.lat, 3.595);
  assert.equal(loc.nearestCity(3.595, 98.672).name, 'Kuala Lumpur');
  assert.equal(loc.formatCityLabel(medan), 'Medan');
  assert.equal(loc.formatCityLabel({ name: 'London', country: 'United Kingdom' }), 'London, United Kingdom');
  assert.equal(loc.formatCoordinate(-6.2, -74), '6.200°S 74.000°W');
});

test('Radio: mirrors, https only, directory parsing', async () => {
  const r = await import('../constants/radio-stations');
  assert.deepEqual(r.streamCandidates('https://qurango.net/radio/tarateel'), ['https://qurango.net/radio/tarateel', 'https://backup.qurango.net/radio/tarateel']);
  assert.deepEqual(r.streamCandidates('https://backup.qurango.net/radio/x'), ['https://backup.qurango.net/radio/x', 'https://qurango.net/radio/x']);
  const parsed = r.parseDirectory({ radios: [
    { id: 1, name: '---Amazing short Recitations---', url: 'https://backup.qurango.net/radio/tarateel' },
    { id: 2, name: 'Bad', url: 'http://insecure.example/radio' },
    { id: 'x', name: 'Bad id', url: 'https://qurango.net/radio/y' },
  ] });
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].url, 'https://qurango.net/radio/tarateel');
  assert.equal(parsed[0].name, 'Amazing short Recitations');
  assert.deepEqual(r.parseDirectory({ nope: true }), []);
  assert.ok(r.FEATURED_STATIONS.every((s) => s.url.startsWith('https://qurango.net/radio/')));
});

test('Umm al-Qura: Isha 90 min after Maghrib, 120 min in Ramadan', () => {
  // 1 Mar 2026 is in Ramadan 1447 (Umm al-Qura); 1 May 2026 is not.
  const mins = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 60000);
  const ram = calculatePrayerTimes(new Date(2026, 2, 1, 12), 21.4225, 39.8262, 3, 'Makkah', 'shafi', {}, 'middle');
  const norm = calculatePrayerTimes(new Date(2026, 4, 1, 12), 21.4225, 39.8262, 3, 'Makkah', 'shafi', {}, 'middle');
  assert.equal(gregorianToHijri(new Date(2026, 2, 1, 12)).month, 9);
  assert.equal(mins(ram.maghrib, ram.isha), 120);
  assert.equal(mins(norm.maghrib, norm.isha), 90);
});

test('Qibla: Makkah entry counts as at the Kaaba (no turn instruction); Jeddah does not', () => {
  const at = (name: string) => {
    const c = cities.find((x) => x.name === name)!;
    return calculateDistance(c.lat, c.lng, 21.4225, 39.8262) < 1;
  };
  assert.equal(at('Makkah'), true);
  assert.equal(at('Jeddah'), false);
  assert.equal(at('Madinah'), false);
});
