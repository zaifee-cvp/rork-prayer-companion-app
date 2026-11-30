import { Platform } from 'react-native';

/** One home for public links used in the app (share, legal, store management). */
export const ANDROID_PACKAGE = 'net.cvidsproductions.prayercompanion';

/** Universal download page: sends phones to the right store (docs/launch/landing). */
export const DOWNLOAD_PAGE_URL = 'https://cvidspro.com/prayer-companion';
export const PRIVACY_URL = 'https://cvidspro.com/prayer-companion/privacy';
export const TERMS_URL = 'https://cvidspro.com/prayer-companion/terms';

/** Store pages where people manage or cancel subscriptions. RevenueCat's
 * customerInfo.managementURL is preferred when present. */
export const STORE_SUBSCRIPTIONS_URL = Platform.select({
  ios: 'https://apps.apple.com/account/subscriptions',
  default: `https://play.google.com/store/account/subscriptions?package=${ANDROID_PACKAGE}`,
}) as string;

export const SHARE_MESSAGE =
  `Prayer Companion: prayer times, Qibla direction, Quran and dhikr. Free, with no ads. ${DOWNLOAD_PAGE_URL}`;
