# Final release readiness

**Status: NOT READY FOR PRODUCTION.** The app code for the new pricing is done and passes every test that can run without a phone or store account. Launch is blocked by store setup, three content and coverage gaps, and native testing.

## Features preserved
Prayer times (10 calculation methods, now 12), Asr madhab, high-latitude rules, adjustments, 40-city list, time zone and DST, notifications with azan sound, in-app azan, Qibla compass, Hijri date, Quran reader with 49 translations and 7-day cache, 4 free surahs, live radio with fallback streams, dhikr counter and haptics, dhikr streak, monthly timetable, light/dark, 24h, onboarding, review prompt, restore and manage subscription, legal links.

## Features modified
- Alerts for all five prayers now free (was 1 free).
- Annual-only Premium; new paywall copy and layout; Continue with Free; Manage Subscription on the paywall.
- Hijri date now Umm al-Qura plus a user adjustment.
- Added Share, Kemenag and UAE methods, i18n layer.
- Quran cache expiry deletes old entries; API data validated.

## Tests
- Executed and passed: type check, lint (0 errors), 15 unit tests, accuracy cross-check, web build, 44 browser e2e checks, 120-run visual probe.
- Failed: none open.
- Not executed: everything that needs a device or store (notifications firing, azan playback, radio playback, sensors, purchases, restore against a store, renewal, expiry, refund, grace period, offline on device, restart, low memory, battery, screen reader, iOS build). Details in TEST_RESULTS.md.

## Release blockers (in order)
1. **Store accounts and products.** Apple Developer and Google Play accounts; `quran_premium_yearly` at US$0.99 in both; RevenueCat production keys; Apple P8 key; Google service account. (You.)
2. **Location coverage.** Only 40 fixed cities, no GPS or custom coordinates. A worldwide app gives users far from these cities wrong times (e.g. Medan vs Jakarta is about an hour). Fix: "Use my location" (when-in-use) plus manual coordinates. Needs `expo-location` and a new EAS build. Recommended next batch. (Claude, with your go-ahead.)
3. **Quran API.** App uses the legacy unauthenticated `api.quran.com`; Quran Foundation documents an authenticated API with backend-held credentials. Choose proxy or bundled Tanzil text. (Decision: you. Build: Claude.)
4. **Licensing in writing.** Radio streams (mp3quran, qurango, radiojar) and the 49 translations have no confirmed commercial permission. (You email; templates on request.)
5. **Live legal pages** still describe a monthly plan: deploy the updated Privacy, Terms and Subscription Terms to cvidspro.com (cvids repo).
6. **Native test pass** on Android and iOS, including a sandbox purchase, restore, cancel and expiry.
7. **Official timetable comparison** for MUIS, JAKIM, Kemenag, Umm al-Qura and Diyanet.

## Remaining technical risks
- High-latitude precision up to 3 minutes vs reference around the equinox.
- Umm al-Qura Isha is fixed at 90 minutes (120 in Ramadan is not automatic).
- Dependency advisories in build tooling; fix with a planned Expo SDK upgrade.
- Unused native dependencies still bundled (remove at SDK upgrade).
- Hijri via platform calendar not yet confirmed on a real phone (falls back to tabular if missing).
- Reciter audio row says "Audio temporarily unavailable": remove or license.

## Estimated operating costs
About US$0 per month in infrastructure at any user count today. Store fee 15%, RevenueCat 1% above US$2,500/month, sales tax inside the price. At 1M payers about US$764k net of store, tax and RevenueCat. See OPERATING_COST_PROJECTION.md.

## Required external credentials (never paste secret values in chat)
- RevenueCat public SDK keys (iOS, Android) for production in EAS.
- Apple In-App Purchase key (P8) uploaded to RevenueCat.
- Google Play service account JSON uploaded to RevenueCat.
- Quran Foundation client ID/secret (only if the proxy option is chosen; secret stays on the server).

## Manual store configuration
See APP_STORE_LAUNCH_CHECKLIST.md: subscription products, price, group, Small Business Program, privacy labels, Data safety, exact-alarm declaration, content rating, closed testing (12 testers for 14 days on a new Google personal account), screenshots, feature graphic, listing name (30 characters max: use "Prayer Companion: Quran, Qibla").

## Recommendation
Ship order: (1) location, (2) Quran source, (3) store setup and closed test, (4) native test pass, (5) launch in English to Singapore, Malaysia and Indonesia first through mosque screens (Jemaah App) and Umrah agencies, then add reviewed Malay and Indonesian.
