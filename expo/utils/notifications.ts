import { Alert, Linking, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as IntentLauncher from 'expo-intent-launcher';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { PrayerTimesResult, PrayerName, PRAYER_DISPLAY_NAMES } from '@/utils/prayer-times';

/**
 * Local prayer notifications.
 *
 * iOS keeps at most 64 pending local notifications per app, so we keep a rolling window:
 * 5 prayers × (reminder + azan) × SCHEDULE_HORIZON_DAYS = 60. AppProvider re-runs the
 * schedule on launch, on foreground, on day change and whenever a relevant setting changes,
 * which keeps the window topped up without any server.
 *
 * Android: exact delivery needs SCHEDULE_EXACT_ALARM (declared in app.json). Android 14+
 * denies it by default, so we send the user to "Alarms & reminders" once.
 */
export const SCHEDULE_HORIZON_DAYS = 6;
const MAX_PENDING = 60;
/** Bundled via the expo-notifications plugin in app.json. iOS: <30 s WAV. Android: res/raw/azan_short. */
const AZAN_SOUND_FILE = 'azan_short.wav';
const CHANNEL_REMINDER = 'prayer-reminder-v2';
const CHANNEL_AZAN = 'azan-v2';
const EXACT_ALARM_PROMPTED_KEY = '@prayer_companion_exact_alarm_prompted';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function ensureAndroidChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_REMINDER, {
    name: 'Prayer reminders',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
  });
  await Notifications.setNotificationChannelAsync(CHANNEL_AZAN, {
    name: 'Azan (call to prayer)',
    importance: Notifications.AndroidImportance.MAX,
    sound: AZAN_SOUND_FILE,
    vibrationPattern: [0, 500, 250, 500],
  });
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return false;
    await ensureAndroidChannels();
    return true;
  } catch (error) {
    console.log('[Notifications] Permission error:', error);
    return false;
  }
}

export async function cancelAllPrayerNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    // Every scheduled notification in this app is a prayer notification.
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.log('[Notifications] Cancel error:', error);
  }
}

export function isAndroid14OrLater(): boolean {
  return Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version >= 34;
}

/** Opens Android's "Alarms & reminders" screen for this app (Android 14+ only). */
export async function openExactAlarmSettings(): Promise<void> {
  if (!isAndroid14OrLater()) return;
  const packageName = Constants.expoConfig?.android?.package ?? 'net.cvidsproductions.prayercompanion';
  try {
    await IntentLauncher.startActivityAsync('android.settings.REQUEST_SCHEDULE_EXACT_ALARM', {
      data: `package:${packageName}`,
    });
  } catch {
    Linking.openSettings().catch(() => {});
  }
}

/** Asks once. Settings keeps a row that reopens the screen for anyone who taps "Not now". */
export async function requestExactAlarmPermissionOnce(): Promise<void> {
  if (!isAndroid14OrLater()) return;
  try {
    const prompted = await AsyncStorage.getItem(EXACT_ALARM_PROMPTED_KEY);
    if (prompted) return;
    await AsyncStorage.setItem(EXACT_ALARM_PROMPTED_KEY, '1');
  } catch {
    return;
  }
  Alert.alert(
    'Exact prayer times',
    'Android delays notifications by several minutes unless "Alarms & reminders" is allowed for Prayer Companion. Allow it so the azan arrives on time.',
    [
      { text: 'Not now', style: 'cancel' },
      { text: 'Open settings', onPress: () => { openExactAlarmSettings(); } },
    ],
  );
}

export interface ScheduleParams {
  /** Returns the prayer times for the given local calendar day. */
  computeTimesForDate: (date: Date) => PrayerTimesResult;
  enabledPrayers: PrayerName[];
  reminderEnabled: boolean;
  reminderMinutes: number;
  azanEnabled: boolean;
  now: Date;
}

type Pending = { fireAt: number; request: Notifications.NotificationRequestInput };

function buildRequests(params: ScheduleParams): Pending[] {
  const { computeTimesForDate, enabledPrayers, reminderEnabled, reminderMinutes, azanEnabled, now } = params;
  const minFireAt = now.getTime() + 5_000;
  const android = Platform.OS === 'android';
  const out: Pending[] = [];

  for (let dayOffset = 0; dayOffset < SCHEDULE_HORIZON_DAYS; dayOffset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, 12, 0, 0, 0);
    const times = computeTimesForDate(date);

    for (const prayer of enabledPrayers) {
      if (prayer === 'sunrise') continue;
      const prayerTime = times[prayer];
      if (!prayerTime) continue;
      const displayName = PRAYER_DISPLAY_NAMES[prayer];

      if (reminderEnabled && reminderMinutes > 0) {
        const fireAt = prayerTime.getTime() - reminderMinutes * 60_000;
        if (fireAt > minFireAt) {
          out.push({
            fireAt,
            request: {
              content: {
                title: `${displayName} in ${reminderMinutes} minutes`,
                body: `Prepare for ${displayName}. Time to make wudu.`,
                data: { type: 'prayer-reminder', prayer, fireAt },
                sound: 'default',
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: new Date(fireAt),
                ...(android ? { channelId: CHANNEL_REMINDER } : {}),
              },
            },
          });
        }
      }

      if (azanEnabled) {
        const fireAt = prayerTime.getTime();
        if (fireAt > minFireAt) {
          out.push({
            fireAt,
            request: {
              content: {
                title: `${displayName} — Allahu Akbar`,
                body: `It is time for ${displayName} prayer.`,
                data: { type: 'azan', prayer, fireAt },
                sound: AZAN_SOUND_FILE,
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: new Date(fireAt),
                ...(android ? { channelId: CHANNEL_AZAN } : {}),
              },
            },
          });
        }
      }
    }
  }

  out.sort((a, b) => a.fireAt - b.fireAt);
  return out.slice(0, MAX_PENDING);
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Cancels everything and schedules the next SCHEDULE_HORIZON_DAYS days.
 * Calls are serialised so two overlapping runs cannot interleave cancel/schedule.
 * Resolves with the number of notifications scheduled.
 */
export function scheduleUpcomingPrayerNotifications(params: ScheduleParams): Promise<number> {
  const run = queue.then(async () => {
    if (Platform.OS === 'web') return 0;
    await cancelAllPrayerNotifications();

    const wantsAny = params.enabledPrayers.length > 0 && (params.reminderEnabled || params.azanEnabled);
    if (!wantsAny) return 0;

    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      console.log('[Notifications] Permission not granted, nothing scheduled');
      return 0;
    }

    const pending = buildRequests(params);
    for (const item of pending) {
      await Notifications.scheduleNotificationAsync(item.request);
    }
    console.log(`[Notifications] Scheduled ${pending.length} notifications across ${SCHEDULE_HORIZON_DAYS} days`);
    return pending.length;
  });
  queue = run.catch(() => undefined);
  return run;
}

export async function getScheduledCount(): Promise<number> {
  if (Platform.OS === 'web') return 0;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    return scheduled.length;
  } catch {
    return 0;
  }
}
