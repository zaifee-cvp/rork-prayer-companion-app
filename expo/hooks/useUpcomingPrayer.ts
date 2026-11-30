import { useMemo } from 'react';
import { useApp } from '@/providers/AppProvider';
import { calculatePrayerTimes, getTimeUntil, PrayerName } from '@/utils/prayer-times';
import { useOffsetForDate } from '@/hooks/useOffsetForDate';

const ORDER: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface UpcomingPrayer {
  name: PrayerName;
  time: Date;
  /** True when today's prayers are over and this is tomorrow's Fajr. */
  isTomorrow: boolean;
  countdown: { hours: number; minutes: number; seconds: number; totalSeconds: number };
  /** 0-1 share of the gap between the previous time and this one. */
  progress: number;
}

/** Next prayer, rolling over to tomorrow's Fajr after Isha. Uses the app's own
 * calculatePrayerTimes with the same settings as AppProvider (display only). */
export function useUpcomingPrayer(): UpcomingPrayer | null {
  const { nextPrayer, prayerTimes, now, city, settings } = useApp();
  const offsetFor = useOffsetForDate();

  const tomorrowFajr = useMemo(() => {
    if (nextPrayer) return null;
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
    return calculatePrayerTimes(
      d, city.lat, city.lng, offsetFor(d),
      settings.calculationMethod, settings.madhab, settings.adjustments, settings.highLatRule,
    ).fajr;
    // recompute when the day or calculation inputs change, not every second
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!nextPrayer, now.toDateString(), city, offsetFor, settings.calculationMethod, settings.madhab, settings.highLatRule, JSON.stringify(settings.adjustments)]);

  return useMemo(() => {
    if (nextPrayer) {
      const idx = ORDER.indexOf(nextPrayer.name);
      const countdown = getTimeUntil(nextPrayer.time, now);
      let progress: number;
      if (idx <= 0) {
        progress = countdown.totalSeconds > 0 ? Math.max(0, 1 - countdown.totalSeconds / 3600) : 1;
      } else {
        const prev = prayerTimes[ORDER[idx - 1]];
        const total = nextPrayer.time.getTime() - prev.getTime();
        progress = Math.max(0, Math.min(1, (now.getTime() - prev.getTime()) / total));
      }
      return { name: nextPrayer.name, time: nextPrayer.time, isTomorrow: false, countdown, progress };
    }
    if (!tomorrowFajr) return null;
    const countdown = getTimeUntil(tomorrowFajr, now);
    const total = tomorrowFajr.getTime() - prayerTimes.isha.getTime();
    const progress = total > 0 ? Math.max(0, Math.min(1, (now.getTime() - prayerTimes.isha.getTime()) / total)) : 0;
    return { name: 'fajr', time: tomorrowFajr, isTomorrow: true, countdown, progress };
  }, [nextPrayer, prayerTimes, now, tomorrowFajr]);
}
