import { useCallback } from 'react';
import { useApp } from '@/providers/AppProvider';
import { getTimezoneOffsetHours } from '@/utils/prayer-times';
import { offsetForDate } from '@/utils/redesign-helpers';

/** UTC offset (hours) to use for a given calendar date. When the app follows the
 * device time zone, each date gets its own offset, so days after a daylight-saving
 * change are correct; otherwise the chosen manual time zone's offset is used, as
 * AppProvider does for today. */
export function useOffsetForDate() {
  const { settings } = useApp();
  return useCallback(
    (date: Date) =>
      offsetForDate(date, settings.useDeviceTimezone, settings.useDeviceTimezone ? 0 : getTimezoneOffsetHours(settings.manualTimezone)),
    [settings.useDeviceTimezone, settings.manualTimezone],
  );
}
