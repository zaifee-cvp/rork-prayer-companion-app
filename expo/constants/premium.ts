/** What Premium unlocks. Single source for the paywall and the Home Premium card,
 * so marketing copy can't drift from the real gates (PREVIEW_SURAHS, monthly
 * timetable, notification limit, dhikr streak). */
export const PREMIUM_FEATURES = [
  { key: 'quran', short: 'Full Quran, all 114 surahs', long: 'The complete Quran — all 114 surahs' },
  { key: 'alerts', short: 'All 5 prayer alerts', long: 'Notifications for all five prayers' },
  { key: 'monthly', short: 'Monthly timetable', long: 'Monthly prayer timetable' },
  { key: 'streak', short: 'Dhikr streak', long: 'Dhikr streak tracking' },
] as const;
