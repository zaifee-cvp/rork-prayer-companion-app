import { gregorianToHijri } from './hijri';
export interface CalculationMethod {
  name: string;
  params: {
    fajr: number;
    isha: number;
    ishaMinutes?: number;
    maghrib?: number;
    /** Minutes added to the computed time by the method itself (e.g. Moonsighting Committee). */
    methodMinutes?: Partial<Record<'sunrise' | 'dhuhr' | 'asr' | 'maghrib', number>>;
    /** Moonsighting Committee seasonal twilight (Fajr/Isha bounded by season and latitude). */
    seasonal?: boolean;
  };
}

export const CALCULATION_METHODS: Record<string, CalculationMethod> = {
  MWL: { name: 'Muslim World League', params: { fajr: 18, isha: 17 } },
  ISNA: { name: 'Islamic Society of North America', params: { fajr: 15, isha: 15 } },
  Egypt: { name: 'Egyptian General Authority', params: { fajr: 19.5, isha: 17.5 } },
  Makkah: { name: 'Umm al-Qura, Makkah', params: { fajr: 18.5, isha: 0, ishaMinutes: 90 } },
  Karachi: { name: 'University of Islamic Sciences, Karachi', params: { fajr: 18, isha: 18 } },
  Tehran: { name: 'Institute of Geophysics, Tehran', params: { fajr: 17.7, isha: 14, maghrib: 4.5 } },
  JAKIM: { name: 'JAKIM, Malaysia', params: { fajr: 20, isha: 18 } },
  Singapore: { name: 'MUIS, Singapore', params: { fajr: 20, isha: 18 } },
  Turkey: { name: 'Diyanet, Turkey', params: { fajr: 18, isha: 17 } },
  France: { name: 'UOIF, France', params: { fajr: 12, isha: 12 } },
  Kemenag: { name: 'Kemenag, Indonesia', params: { fajr: 20, isha: 18 } },
  // GAIAE publishes precautionary minutes: sunrise -3, dhuhr/asr/maghrib +3.
  Dubai: { name: 'UAE (GAIAE)', params: { fajr: 18.2, isha: 18.2, methodMinutes: { sunrise: -3, dhuhr: 3, asr: 3, maghrib: 3 } } },
  Kuwait: { name: 'Kuwait', params: { fajr: 18, isha: 17.5 } },
  Qatar: { name: 'Qatar', params: { fajr: 18, isha: 0, ishaMinutes: 90 } },
  MoonsightingCommittee: {
    name: 'Moonsighting Committee (UK, North America)',
    params: { fajr: 18, isha: 18, seasonal: true, methodMinutes: { dhuhr: 5, maghrib: 3 } },
  },
};

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerTimesResult {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

function sin(d: number) { return Math.sin(d * DEG); }
function cos(d: number) { return Math.cos(d * DEG); }
function tan(d: number) { return Math.tan(d * DEG); }
function asin(x: number) { return Math.asin(x) * RAD; }
function acos(x: number) { return Math.acos(Math.max(-1, Math.min(1, x))) * RAD; }
function atan2(y: number, x: number) { return Math.atan2(y, x) * RAD; }
function acot(x: number) { return Math.atan(1 / x) * RAD; }

function julianDate(year: number, month: number, day: number): number {
  if (month <= 2) { year -= 1; month += 12; }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { declination: number; equationOfTime: number } {
  const D = jd - 2451545.0;
  const g = (357.529 + 0.98560028 * D) % 360;
  const q = (280.459 + 0.98564736 * D) % 360;
  const L = (q + 1.915 * sin(g) + 0.020 * sin(2 * g)) % 360;
  const e = 23.439 - 0.00000036 * D;
  const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
  const d = asin(sin(e) * sin(L));
  const EqT = q / 15 - fixHour(RA);
  return { declination: d, equationOfTime: EqT };
}

function fixHour(a: number): number {
  a = a - 24 * Math.floor(a / 24);
  return a < 0 ? a + 24 : a;
}

function hourAngle(lat: number, decl: number, angle: number): number {
  return acos((-sin(angle) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl))) / 15;
}

function asrTime(factor: number, lat: number, decl: number): number {
  const a = acot(factor + tan(Math.abs(lat - decl)));
  return acos((sin(a) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl))) / 15;
}

function dayOfYear(year: number, month: number, day: number): number {
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86400000) + 1;
}

/** Days since the winter solstice of the location's hemisphere (Moonsighting Committee). */
function daysSinceSolstice(doy: number, year: number, lat: number): number {
  const daysInYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
  if (lat >= 0) {
    const d = doy + 10;
    return d >= daysInYear ? d - daysInYear : d;
  }
  const d = doy - (daysInYear === 366 ? 173 : 172);
  return d < 0 ? d + daysInYear : d;
}

/** Piecewise-linear seasonal adjustment in minutes (Moonsighting Committee). */
function seasonalMinutes(a: number, b: number, c: number, d: number, dyy: number): number {
  if (dyy < 91) return a + ((b - a) / 91) * dyy;
  if (dyy < 137) return b + ((c - b) / 46) * (dyy - 91);
  if (dyy < 183) return c + ((d - c) / 46) * (dyy - 137);
  if (dyy < 229) return d + ((c - d) / 46) * (dyy - 183);
  if (dyy < 275) return c + ((b - c) / 46) * (dyy - 229);
  return b + ((a - b) / 91) * (dyy - 275);
}

export function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  timezoneOffset: number,
  methodKey: string,
  madhab: 'hanafi' | 'shafi',
  adjustments: Record<string, number> = {},
  highLatRule: 'middle' | 'seventh' | 'angle' = 'middle',
): PrayerTimesResult {
  const method = CALCULATION_METHODS[methodKey] || CALCULATION_METHODS['MWL'];
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  // Sun position is evaluated at each prayer's own time (two refinement passes),
  // not once per day, so times stay within a minute of reference implementations
  // at high latitudes too. Times are first found in local solar time, then shifted
  // to clock time.
  const jdBase = julianDate(year, month, day) - lng / (15 * 24);
  const sun = (t: number) => sunPosition(jdBase + t / 24);
  const midDay = (t: number) => fixHour(12 - sun(t).equationOfTime);
  const angleTime = (angle: number, t: number, before: boolean) => {
    const T = hourAngle(lat, sun(t).declination, angle);
    return midDay(t) + (before ? -T : T);
  };
  const asrFactor = madhab === 'hanafi' ? 2 : 1;
  const maghribAngle = method.params.maghrib ?? 0.833;
  const useIshaAngle = !method.params.ishaMinutes;

  let g = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
  for (let pass = 0; pass < 2; pass++) {
    g = {
      fajr: angleTime(method.params.fajr, isNaN(g.fajr) ? 5 : g.fajr, true),
      sunrise: angleTime(0.833, g.sunrise, true),
      dhuhr: midDay(g.dhuhr),
      asr: midDay(g.asr) + asrTime(asrFactor, lat, sun(g.asr).declination),
      maghrib: angleTime(maghribAngle, g.maghrib, false),
      isha: useIshaAngle ? angleTime(method.params.isha, isNaN(g.isha) ? 18 : g.isha, false) : g.maghrib,
    };
  }
  const shift = timezoneOffset - lng / 15;
  const sunrise = g.sunrise + shift;
  const dhuhr = g.dhuhr + shift;
  const asr = g.asr + shift;
  const maghrib = g.maghrib + shift;
  let fajr = g.fajr + shift;
  let isha: number;

  if (method.params.ishaMinutes) {
    // Umm al-Qura: Isha is 90 minutes after Maghrib, 120 minutes during Ramadan.
    const ishaMinutes = methodKey === 'Makkah' && gregorianToHijri(date).month === 9 ? 120 : method.params.ishaMinutes;
    isha = maghrib + ishaMinutes / 60;
  } else {
    isha = g.isha + shift;
  }

  // High-latitude rule (same convention as adhan/PrayTimes): Fajr is never earlier
  // than sunrise minus the night portion, Isha never later than maghrib plus it,
  // and either one falls back to that bound when the sun does not reach the angle.
  const night = 24 - (maghrib - sunrise);
  let safeFajr: number;
  let safeIsha: number;
  if (method.params.seasonal) {
    // Moonsighting Committee: seasonal bounds; above 55 degrees, 1/7 of the night.
    const L = Math.abs(lat);
    const dyy = daysSinceSolstice(dayOfYear(year, month, day), year, lat);
    if (L >= 55) {
      safeFajr = sunrise - night / 7;
      safeIsha = maghrib + night / 7;
    } else {
      safeFajr = sunrise - seasonalMinutes(75 + (28.65 / 55) * L, 75 + (19.44 / 55) * L, 75 + (32.74 / 55) * L, 75 + (48.1 / 55) * L, dyy) / 60;
      safeIsha = maghrib + seasonalMinutes(75 + (25.6 / 55) * L, 75 + (2.05 / 55) * L, 75 - (9.21 / 55) * L, 75 + (6.14 / 55) * L, dyy) / 60;
    }
  } else {
    safeFajr = sunrise - getNightPortion(highLatRule, method.params.fajr) * night;
    safeIsha = maghrib + getNightPortion(highLatRule, method.params.isha) * night;
  }
  if (isNaN(fajr) || fajr < safeFajr) fajr = safeFajr;
  if (useIshaAngle && (isNaN(isha) || isha > safeIsha)) isha = safeIsha;

  const adj = (k: string) => (adjustments[k] || 0) / 60;
  fajr += adj('fajr');
  isha += adj('isha');

  const toDate = (hours: number): Date => {
    const h = fixHour(hours);
    const totalMinutes = Math.round(h * 60);
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    result.setMinutes(totalMinutes);
    return result;
  };

  return {
    fajr: toDate(fajr),
    sunrise: toDate(sunrise + adj('sunrise') + (method.params.methodMinutes?.sunrise ?? 0) / 60),
    dhuhr: toDate(dhuhr + adj('dhuhr') + (method.params.methodMinutes?.dhuhr ?? 0) / 60),
    asr: toDate(asr + adj('asr') + (method.params.methodMinutes?.asr ?? 0) / 60),
    maghrib: toDate(maghrib + adj('maghrib') + (method.params.methodMinutes?.maghrib ?? 0) / 60),
    isha: toDate(isha),
  };
}

function getNightPortion(rule: string, angle: number): number {
  switch (rule) {
    case 'seventh': return 1 / 7;
    case 'angle': return angle / 60;
    default: return 0.5;
  }
}

export function getTimezoneOffsetHours(timezone?: string): number {
  if (!timezone) {
    return -new Date().getTimezoneOffset() / 60;
  }
  try {
    const now = new Date();
    const utcStr = now.toLocaleString('en-US', { timeZone: 'UTC' });
    const tzStr = now.toLocaleString('en-US', { timeZone: timezone });
    const utcDate = new Date(utcStr);
    const tzDate = new Date(tzStr);
    return (tzDate.getTime() - utcDate.getTime()) / (1000 * 60 * 60);
  } catch {
    return -new Date().getTimezoneOffset() / 60;
  }
}

export function formatTime(date: Date, use24h: boolean = false): string {
  if (use24h) {
    const h = date.getHours().toString().padStart(2, '0');
    const m = date.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  }
  const h = date.getHours();
  const m = date.getMinutes().toString().padStart(2, '0');
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${m} ${period}`;
}

export function getNextPrayer(times: PrayerTimesResult, now: Date): { name: PrayerName; time: Date } | null {
  const prayers: { name: PrayerName; time: Date }[] = [
    { name: 'fajr', time: times.fajr },
    { name: 'sunrise', time: times.sunrise },
    { name: 'dhuhr', time: times.dhuhr },
    { name: 'asr', time: times.asr },
    { name: 'maghrib', time: times.maghrib },
    { name: 'isha', time: times.isha },
  ];

  for (const prayer of prayers) {
    if (prayer.time > now) return prayer;
  }
  return null;
}

export function getTimeUntil(target: Date, now: Date): { hours: number; minutes: number; seconds: number; totalSeconds: number } {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { hours, minutes, seconds, totalSeconds };
}

export const PRAYER_DISPLAY_NAMES: Record<PrayerName, string> = {
  fajr: 'Fajr',
  sunrise: 'Sunrise',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
};
