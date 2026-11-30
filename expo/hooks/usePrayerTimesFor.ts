import { useCallback } from 'react';
import { useApp } from '@/providers/AppProvider';
import { useOffsetForDate } from '@/hooks/useOffsetForDate';
import { calculatePrayerTimes, PrayerTimesResult } from '@/utils/prayer-times';

/** Prayer times for any date with the user's city, method, madhab, adjustments,
 * high-latitude rule and that date's UTC offset (DST-aware). Same calculation the
 * app already uses for today; shared by the daily and monthly timetables. */
export function usePrayerTimesFor(): (date: Date) => PrayerTimesResult {
  const { settings, city } = useApp();
  const offsetFor = useOffsetForDate();
  return useCallback(
    (date: Date) =>
      calculatePrayerTimes(
        date, city.lat, city.lng, offsetFor(date),
        settings.calculationMethod, settings.madhab, settings.adjustments, settings.highLatRule,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [city, offsetFor, settings.calculationMethod, settings.madhab, settings.highLatRule, JSON.stringify(settings.adjustments)],
  );
}
