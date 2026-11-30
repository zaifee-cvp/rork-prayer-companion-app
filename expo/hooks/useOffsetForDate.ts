import { useCallback } from 'react';
import { useApp } from '@/providers/AppProvider';
import { getTimezoneOffsetHours } from '@/utils/prayer-times';

/** UTC offset (hours) to use for a given calendar date. When the app follows the
 * device time zone, each date gets its own offset, so days after a daylight-saving
 * change are correct; otherwise the chosen manual time zone's offset is used, as
 * AppProvider does for today. */
export function useOffsetForDate() {
  const { settings } = useApp();
  return useCallback(
    (date: Date) =>
      settings.useDeviceTimezone ? -date.getTimezoneOffset() / 60 : getTimezoneOffsetHours(settings.manualTimezone),
    [settings.useDeviceTimezone, settings.manualTimezone],
  );
}
