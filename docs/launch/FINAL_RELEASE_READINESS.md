# Final release readiness

**Status: NOT READY FOR PRODUCTION.** The app code for the new pricing is done and passes every test that can run without a phone or store account. Launch is blocked by store setup, three content and coverage gaps, and native testing.

## Features preserved
Prayer times (10 calculation methods, now 15), Asr madhab, high-latitude rules, adjustments, 40-city list, time zone and DST, notifications with azan sound, in-app azan, Qibla compass, Hijri date, Quran reader with 48 translations and 7-day cache, 4 free surahs, live radio with fallback streams, dhikr counter and haptics, dhikr streak, monthly timetable, light/dark, 24h, onboarding, review prompt, restore and manage subscription, legal links.

## Features modified
- Alerts for all five prayers now free (was 1 free).
- Annual-only Premium; new paywall copy and layout; Continue with Free; Manage Subscription on the paywall.
- Hijri date now Umm al-Qura plus a user adjustment.
- Location: Use my location and manual coordinates.
- Radio: station picker (11 featured + full mp3quran directory), dead streams replaced, remembered choice.
- Umm al-Qura Isha 120 minutes in Ramadan; translation footnote digits removed; dead "Reciter Playback" row removed.
- Added Share, Kemenag and UAE methods, i18n layer.
- Quran cache expiry deletes old entries; API data validated.
- Prayer times solved per prayer (within 1 minute of adhan-js everywhere tested); Moonsighting Committee, Kuwait and Qatar methods; UAE offsets.
- Alerts reschedule on time zone change.
- About 180 strings moved to the i18n catalog; RTL chevrons; screen-reader roles, labels and selected states.
- Qibla shows "face the Kaaba directly" within 1 km of the Kaaba.
- Four unused packages removed.

## Tests
- Executed and passed: type check, lint (0 errors), 21 unit tests, accuracy cross-check (max 1 minute), web build, 48 browser e2e checks, web RTL check.
- Written, not yet run: 9 Maestro native flows (`expo/.maestro/`), which need the new build on a phone.
- Failed: none open.
- Not executed: everything that needs a device or store (notifications firing, azan playback, radio playback, sensors, purchases, restore against a store, renewal, expiry, refund, grace period, offline on device, restart, low memory, battery, screen reader, iOS build). Details in TEST_RESULTS.md.

## Release blockers (in order)
1. **Store accounts and products.** Apple Developer and Google Play accounts; `quran_premium_yearly` at US$0.99 in both; RevenueCat production keys; Apple P8 key; Google service account. (You.)
2. **Location coverage: fixed in code.** "Use my location" (when-in-use permission, one reading, rounded to ~100 m, kept on the phone) and manual coordinates, in the city picker and onboarding. Needs a **new EAS development build** (native module `expo-location`); until then the button explains that an update is needed and the city list still works.
3. **Quran API: proxy built, not deployed.** `quran-proxy/` + `EXPO_PUBLIC_QURAN_API_BASE`. Needs your Quran Foundation Developer Console credentials and approval to create a Vercel project. Until then the app keeps the public endpoint.
4. **Licensing in writing.** Drafts ready in EMAIL_DRAFTS.md (mp3quran.net, Saheeh International, OUP, JAKIM, KFGQPC); you send them. **Malaysia:** KDN approval is needed to publish Quran text digitally there; apply or leave Malaysia out of the first release.
5. **Live legal pages** still describe a monthly plan: deploy the updated Privacy, Terms and Subscription Terms to cvidspro.com (cvids repo).
6. **Native test pass** on Android and iOS, including a sandbox purchase, restore, cancel and expiry.
7. **Official timetable comparison** for MUIS, JAKIM, Kemenag, Umm al-Qura and Diyanet.

## Remaining technical risks
- Dependency advisories in build tooling; fix with a planned Expo SDK upgrade.
- Remaining hard-coded text: prayer, method, city, Hijri month, surah and dhikr names, plus some sentences built from variables, are not yet in the catalog (see TEST_RESULTS.md, localisation). They must move before a second language ships.
- Hijri via platform calendar not yet confirmed on a real phone (falls back to tabular if missing).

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
Ship order: (1) location, (2) Quran source, (3) store setup and closed test, (4) native test pass, (5) launch in English to Singapore and Indonesia first (Malaysia once KDN approves) through mosque screens (Jemaah App) and Umrah agencies, then add reviewed Malay and Indonesian.
