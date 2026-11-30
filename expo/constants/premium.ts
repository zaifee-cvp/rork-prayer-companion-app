/** What Premium unlocks. Single source for the paywall, the Home Premium row and
 * tests, so marketing copy can't drift from the real gates: PREVIEW_SURAHS (Quran),
 * the monthly timetable page and the dhikr streak. Prayer alerts are free for
 * everyone (all five), and there are no ads in either version, so neither is
 * listed as a Premium benefit. */
export const PREMIUM_FEATURES = [
  { key: 'quran', short: 'All 114 surahs', long: 'Complete Quran — all 114 surahs' },
  { key: 'translations', short: 'Translations', long: 'Quran translations for every surah' },
  { key: 'monthly', short: 'Monthly timetable', long: 'Monthly prayer timetable' },
  { key: 'streak', short: 'Dhikr progress', long: 'Dhikr progress tracking' },
] as const;

/** Free plan, shown on the paywall so people can see what they keep. */
export const FREE_FEATURES = [
  'Daily prayer times and alerts for all five prayers',
  'Azan audio',
  'Qibla direction',
  'Hijri calendar',
  'Live Quran radio',
  'Dhikr and tasbih counter',
  '4 surahs: Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Nas',
  'Light and dark mode, location and calculation settings',
] as const;

/** Headline price phrase from the store's own localized price. "99¢" only when the
 * store really charges USD 0.99; otherwise the store's price string as-is. */
export function headlinePrice(product: { price?: number; currencyCode?: string; priceString?: string } | undefined): string | null {
  if (!product?.priceString) return null;
  if (product.currencyCode === 'USD' && Math.abs((product.price ?? 0) - 0.99) < 0.001) return '99¢';
  return product.priceString;
}
