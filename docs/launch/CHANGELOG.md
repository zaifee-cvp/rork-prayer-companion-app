# Changelog

## 30 Nov 2026 – launch-readiness batch (after `backup-30-Nov-2026-b12`)
### Changed (religious calculations; reviewed, see RELIGIOUS_ACCURACY_REPORT.md)
- Prayer times are now solved per prayer from the sun's position at that moment (two refinement passes) instead of one noon position. Effect: within 1 minute of adhan-js for 14 cities x 3 dates; 37 of 120 baseline values moved by 1–4 minutes, mostly Isha and Fajr at high latitude.
- High-latitude safe bounds now follow adhan's "middle of the night" rule at every latitude for angle methods.
- New methods: Moonsighting Committee (seasonal Fajr/Isha), Kuwait, Qatar. UAE (GAIAE) now applies its official +/-3 minute offsets.
### Added
- Alerts reschedule when the phone's time zone changes (also on return to the app); schedules stay de-duplicated (cancel-all then schedule, one queue).
- Maestro native UI tests (`expo/.maestro/`, 9 flows) for onboarding, alerts, location, radio, dhikr, Qibla, paywall and Test Store purchase.
- Store screenshots (iPhone 6.9", 6.5", Android phone) and Google Play feature graphic in `docs/launch/store-assets/`.
- Permission request drafts (not sent): `docs/launch/EMAIL_DRAFTS.md`.
- Qibla: within 1 km of the Kaaba (the Makkah city entry) the screen says to face the Kaaba directly instead of showing a turn instruction from a meaningless bearing.
### Accessibility and localisation
- About 180 hard-coded strings moved into the i18n catalog; notification text translated through the catalog.
- Back and forward chevrons flip in right-to-left languages.
- 56 touchables gained a button role; choice rows announce "selected"; missing labels added.
- Surah header reads "N verses · Arabic name" so English and Arabic no longer reorder.
### Removed
- Unused packages: `expo-image`, `expo-web-browser`, `react-native-worklets`, and the direct `@expo/vector-icons` entry (Expo still provides it). `expo-system-ui` was kept: Android needs it for automatic dark mode. Other packages that look unused are required peers or plugins.

## 30 Nov 2026 – fixes batch (after `backup-30-Nov-2026-b11`)
### Added
- Location: "Use my location" (when-in-use permission, one reading rounded to ~100 m, stored on device) and "Enter coordinates" in the city picker and onboarding. Needs a new native build (`expo-location`).
- Radio: station picker with 11 featured stations and the full mp3quran.net directory (cached 7 days), mirror fallback, remembered station, credit line.
- `quran-proxy/`: Quran Foundation authenticated proxy (not deployed); app uses it when `EXPO_PUBLIC_QURAN_API_BASE` is set.
### Fixed
- Radio: 3 of 5 stream URLs were dead (qurango.com 404, backup.qurango.com unreachable) and one was a single surah file; now healthy qurango.net streams.
- Umm al-Qura Isha is 120 minutes after Maghrib during Ramadan.
- Translation footnote numbers no longer appear inside verses.
- Removed the non-working "Reciter Playback – Audio temporarily unavailable" row.
- Privacy policy (repo copy and draft) describes on-device location and the radio directory.

## 30 Nov 2026 – launch batch (commit after `backup-30-Nov-2026-b10`)
### Changed
- All five prayer alerts are free (removed the 1-alert limit on the Prayer tab and in Settings).
- Premium is sold as one annual subscription; the monthly plan is no longer offered. Existing monthly subscribers keep Premium.
- New paywall: "PRAYER COMPANION PREMIUM / 365 Days of Faith. Just {local price}.", four real Premium benefits, store price per year, Unlock Premium, Continue with Free, Restore Purchases, Manage Subscription, Terms of Service, Privacy Policy, full renewal terms, "Included free, forever" list.
- Home Premium row: "All 114 surahs and monthly timetable".
- Hijri date now follows the Umm al-Qura calendar (previously tabular, usually 1 day ahead), with fallback.
- Quran cache entries older than 7 days are deleted (Quran Foundation terms); API responses are validated.
- Review prompt waits while the azan is playing.
- Settings attribution: "Quran.com (Quran Foundation)".
- Legal pages (repo copies): annual-only subscription, 7-day Quran cache.
### Added
- Settings > Share Prayer Companion.
- Settings > Hijri date > Adjust by days (-2..+2).
- Calculation methods: Kemenag (Indonesia) and UAE (GAIAE).
- i18n layer (`expo/i18n`): English catalog, 9 planned languages, RTL for Arabic/Urdu, unreviewed languages never shown.
- `constants/app-links.ts` (one home for public links), `constants/premium.ts` free list and price headline helper.
- Download landing page (`landing/`), not deployed.
- `scripts/accuracy-crosscheck.ts` and dev dependency `adhan` (tests only).
- 15 launch documents in `docs/launch/`.

## 30 Nov 2026 – earlier batches
Redesign, fit-to-screen, QA fixes: see `docs/redesign/REPORT.md`.
