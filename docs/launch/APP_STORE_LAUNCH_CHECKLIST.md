# App Store launch checklist

## Store listing copy (English)
- **Name (30 max):** "Prayer Companion: Quran & Qibla" is **31 characters, one over the limit on both stores.** Use **"Prayer Companion: Quran, Qibla"** (30).
- **Apple subtitle (30):** Prayer Times, Azan & Qibla (26)
- **Apple keywords (100):** `salah,namaz,adhan,athan,muslim,islamic,ramadan,hijri,dhikr,tasbih,prayer times,qibla finder,salat` (97). Words already in name/subtitle are not repeated; no competitor names.
- **Google short description (80):** Prayer times, azan alerts, Qibla and Quran. Free, with no ads. (62)
- **Full description:**

> Prayer Companion is a simple daily companion for Muslims, wherever you are.
>
> FREE, WITH NO ADS
> - Prayer times for your city, calculated on your phone with recognised methods (MWL, ISNA, Umm al-Qura, MUIS, JAKIM, Kemenag, Diyanet and more), Hanafi or standard Asr, high-latitude rules and minute adjustments
> - Azan alerts for all five prayers
> - Qibla direction with a live compass
> - Hijri date (Umm al-Qura, adjustable for local moon sighting)
> - Live Quran radio
> - Dhikr and tasbih counter
> - Four surahs: Al-Fatiha, Al-Ikhlas, Al-Falaq, An-Nas
> - Light and dark mode
>
> PREMIUM, ONE SMALL YEARLY PRICE
> - The complete Quran, all 114 surahs, with translations in many languages
> - Monthly prayer timetable
> - Dhikr progress tracking
>
> Premium renews yearly; cancel anytime in your store settings. Prayer times are calculated and can differ from your local mosque by a few minutes; please confirm locally where it matters.

- **Release notes (1.0):** First release: prayer times and alerts for all five prayers, Qibla, Hijri date, Quran, live radio and dhikr counter. No ads.
- **Slogans:** "365 Days of Faith. Just 99¢." only in the US storefront (it is not 99¢ elsewhere). "No Ads. No Distractions. Just Faith." works everywhere.
- **Localised descriptions:** need qualified translators (Malay, Indonesian first). Do not machine-translate religious terms.

## Graphics
- [x] Screenshots drafted in `store-assets/`: iPhone 6.9" (1320x2868), iPhone 6.5" (1284x2778), Android phone (1080x1920), 6 each: Home, Prayer, Monthly, Surah, Dhikr, Radio, with one-line captions. iPad not needed (`supportsTablet: false`). They are rendered from the app's web build with sample data from Singapore; before upload, glance at each against the phone build (fonts and switches can differ slightly on device).
- [ ] Qibla screenshot: take it on a real phone (the compass needs sensors; a web render would show "Compass unavailable").
- [x] Google feature graphic 1024x500: `store-assets/google-feature-graphic-1024x500.png`.
- [ ] App icon 1024x1024 (no transparency on iOS).

## Apple App Store Connect
- [ ] Apple Developer account (US$99/yr), Agreements, Tax and Banking signed.
- [ ] Bundle ID `net.cvidsproductions.prayercompanion`; app record created.
- [ ] Subscription group + `quran_premium_yearly`, US$0.99, review screenshot of the paywall, localized name/description.
- [ ] Small Business Program enrolment (15%).
- [ ] RevenueCat: App Store Connect API key / In-App Purchase key (P8) uploaded; fix iOS bundle ID in RevenueCat.
- [ ] App Privacy ("nutrition label"): **Data Not Collected** by the developer (location is used on device only and never sent to you; place names come from Apple's geocoder). Note: RevenueCat processes purchase history and an anonymous ID for app functionality; Apple's guidance treats data collected by third-party SDKs as collected by you, so declare **Purchases (Purchase History) – App Functionality – not linked to identity – not used for tracking** to be safe.
- [ ] Age rating questionnaire (4+).
- [ ] Privacy Policy URL, Support URL, Terms (EULA) link in description or custom EULA.
- [ ] Export compliance: uses only standard HTTPS (exempt).

## Google Play Console
- [ ] Developer account (US$25), payments profile, merchant account.
- [ ] Package `net.cvidsproductions.prayercompanion`; upload AAB from EAS `production` profile.
- [ ] Subscription `quran_premium_yearly`, yearly base plan US$0.99 (check minimum is accepted).
- [ ] Service account JSON for RevenueCat; real-time developer notifications topic.
- [ ] Data safety: no data collected or shared by the developer; disclose **Purchase history** collected for App functionality by the payment/subscription SDK, encrypted in transit, not shared for advertising. Location is accessed only on the device when the user taps Use my location and is not transmitted to you, so it is not "collected" under Google's definition; answer the location-permission declaration accordingly.
- [ ] Exact alarm declaration (SCHEDULE_EXACT_ALARM, alarm-clock-like prayer alerts) in the App content form.
- [ ] Content rating questionnaire; target audience (not designed for children specifically, suitable for all).
- [ ] Closed testing with 12+ testers for 14 days (required for new personal developer accounts).

## RevenueCat
- [ ] Production public SDK keys in EAS env (`production` environment) – never `sk_` keys.
- [ ] Offering `default`: annual package only; entitlement `premium` attached to yearly (and the old monthly product).
- [ ] Webhooks optional (no backend needed).

## Web
- [ ] Deploy updated Privacy, Terms, Subscription Terms to cvidspro.com/prayer-companion/* (cvids repo).
- [ ] Deploy landing page `landing/` to cvidspro.com/prayer-companion; set `APP_STORE_URL` once the App Store ID exists.
- [ ] Verify support@cvidspro.com receives mail (MX).

## Before submitting
- [ ] New EAS build with `expo-location` (development and production profiles) and check the permission prompt text.
- [ ] Decide Quran API path (proxy or bundled text) and radio permissions.
- [ ] Native test pass: run `maestro test .maestro/` on the new build (9 flows, see `expo/.maestro/README.md`) plus the manual alert checks listed there.
- [ ] Send the permission emails in `EMAIL_DRAFTS.md` (radio, Saheeh International, Abdel Haleem, Basmeih/JAKIM, KFGQPC) and file the replies.
- [ ] Malaysia: apply to KDN for digital Quran-text approval, or leave Malaysia out of the store country list until approved (EMAIL_DRAFTS.md note 6).
