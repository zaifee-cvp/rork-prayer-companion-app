import { useMemo } from 'react';
import { useApp } from '@/providers/AppProvider';
import { calculatePrayerTimes } from '@/utils/prayer-times';
import { computeUpcoming, Upcoming } from '@/utils/redesign-helpers';
import { useOffsetForDate } from '@/hooks/useOffsetForDate';

export type UpcomingPrayer = Upcoming;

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

  return useMemo(() => computeUpcoming(nextPrayer, prayerTimes, now, tomorrowFajr), [nextPrayer, prayerTimes, now, tomorrowFajr]);
}
