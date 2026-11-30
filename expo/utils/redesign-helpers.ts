/* Pure helpers used by the redesigned screens. No React Native imports, so
 * they run under the Node test runner (see tests/). */
import { getTimeUntil, PrayerName, PrayerTimesResult } from './prayer-times';

/** Phone sensors report magnetic north; add declination (east +) for true north. */
export function toTrueHeading(magnetic: number, declination: number): number {
  return (((magnetic + declination) % 360) + 360) % 360;
}

/** Next accumulated dial rotation for a new heading, always turning the short way
 * (step within [-180, 180)) however many full turns `prev` has accumulated. */
export function nextDialRotation(prev: number, heading: number): number {
  const diff = -heading - prev;
  return prev + (((((diff % 360) + 360) % 360) + 180) % 360) - 180;
}

/** First day (at noon) of the month `offset` months from `from`; never skips a month. */
export function firstOfMonth(from: Date, offset: number): Date {
  return new Date(from.getFullYear(), from.getMonth() + offset, 1, 12);
}

/** UTC offset in hours for a calendar date: per-date (DST-aware) when following the
 * device time zone, otherwise the manual zone's offset supplied by the caller. */
export function offsetForDate(date: Date, useDeviceTimezone: boolean, manualOffsetHours: number): number {
  return useDeviceTimezone ? -date.getTimezoneOffset() / 60 : manualOffsetHours;
}

const ORDER: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface Upcoming {
  name: PrayerName;
  time: Date;
  isTomorrow: boolean;
  countdown: { hours: number; minutes: number; seconds: number; totalSeconds: number };
  progress: number;
}

/** Next prayer for the hero, rolling over to tomorrow's Fajr after Isha. */
export function computeUpcoming(
  next: { name: PrayerName; time: Date } | null,
  today: PrayerTimesResult,
  now: Date,
  tomorrowFajr: Date | null,
): Upcoming | null {
  if (next) {
    const idx = ORDER.indexOf(next.name);
    const countdown = getTimeUntil(next.time, now);
    let progress: number;
    if (idx <= 0) {
      progress = countdown.totalSeconds > 0 ? Math.max(0, 1 - countdown.totalSeconds / 3600) : 1;
    } else {
      const prev = today[ORDER[idx - 1]];
      const total = next.time.getTime() - prev.getTime();
      progress = Math.max(0, Math.min(1, (now.getTime() - prev.getTime()) / total));
    }
    return { name: next.name, time: next.time, isTomorrow: false, countdown, progress };
  }
  if (!tomorrowFajr) return null;
  const countdown = getTimeUntil(tomorrowFajr, now);
  const total = tomorrowFajr.getTime() - today.isha.getTime();
  const progress = total > 0 ? Math.max(0, Math.min(1, (now.getTime() - today.isha.getTime()) / total)) : 0;
  return { name: 'fajr', time: tomorrowFajr, isTomorrow: true, countdown, progress };
}
