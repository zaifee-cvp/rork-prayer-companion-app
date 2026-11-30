/** English source strings. Every user-facing string moved out of components lives
 * here; other languages add the same keys in their own file once a reviewed
 * translation exists. Placeholders use {name}. */
const en = {
  'tabs.home': 'Home',
  'tabs.prayer': 'Prayer',
  'tabs.qibla': 'Qibla',
  'tabs.quran': 'Quran',
  'tabs.more': 'More',

  'premium.row.title': 'Premium',
  'premium.row.sub': 'All 114 surahs and monthly timetable',
  'premium.row.cta': 'See plans',

  'paywall.kicker': 'PRAYER COMPANION PREMIUM',
  'paywall.title.withPrice': '365 Days of Faith.\nJust {price}.',
  'paywall.title': '365 Days of Faith.',
  'paywall.subtitle': 'Your daily Islamic companion, wherever life takes you.',
  'paywall.perYear': ' / year',
  'paywall.priceUnavailable': 'Price unavailable. Check your connection and try again.',
  'paywall.trialThen': '{trial} free trial, then {price} / year',
  'paywall.oncePerYear': 'One payment a year. Cancel anytime.',
  'paywall.slogan': 'No Ads. No Distractions. Just Faith.',
  'paywall.noAdsEither': 'Prayer Companion has no ads, free or Premium.',
  'paywall.unlock': 'Unlock Premium',
  'paywall.continueFree': 'Continue with Free',
  'paywall.restore': 'Restore Purchases',
  'paywall.manage': 'Manage Subscription',
  'paywall.terms': 'Terms of Service',
  'paywall.privacy': 'Privacy Policy',
  'paywall.freeTitle': 'Included free, forever',

  'settings.share': 'Share Prayer Companion',
} as const;

export type MessageKey = keyof typeof en;
export default en;
