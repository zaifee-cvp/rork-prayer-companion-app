# Pricing and entitlements

## Plans
| | Free | Premium |
|---|---|---|
| Price | US$0 | US$0.99 / year (store sets the local-currency price) |
| Prayer times, Qibla, Hijri date | Yes | Yes |
| Alerts for all five prayers + azan audio | Yes | Yes |
| Live Quran radio, dhikr/tasbih counter | Yes | Yes |
| Quran | 4 surahs (1, 112, 113, 114), any translation | All 114 surahs, any translation |
| Monthly prayer timetable | No | Yes |
| Dhikr progress (streak) | No | Yes |
| Ads | None | None |

Rules applied: annual only; no lifetime, no packs, no hidden charges; no ads in either version.

## Copy decisions (marketing honesty)
- "No Advertisements" is **not** listed as a Premium benefit: the free version has no ads either. The paywall says "No Ads. No Distractions. Just Faith." with "Prayer Companion has no ads, free or Premium."
- "All Premium Features" bullet dropped: every Premium feature is already listed, so the line would claim nothing real.
- "Quran Translations" is worded "Quran translations for every surah": free users can already pick any translation for the 4 free surahs.
- Headline "365 Days of Faith. Just 99¢." shows "99¢" only when the store returns exactly USD 0.99; elsewhere it shows the store's own price string (e.g. "RM4.50"). With no price loaded it shows "365 Days of Faith." only. Logic: `headlinePrice()` in `constants/premium.ts`, unit-tested.

## Is US$0.99/year possible?
- **Apple:** yes. Apple's lowest US price point is US$0.29, introduced for auto-renewable subscriptions in December 2022, with $0.10 steps up to $9.99, so $0.99 is a valid point.
- **Google Play:** sub-dollar prices exist and several markets go down to 10–30 US cents. The exact US minimum was **not verified** in this session. Confirm in Play Console when you create the yearly base plan (it rejects a price below the minimum).
- If either store refuses US$0.99, the closest valid point is the next step up (US$1.09 on Apple's $0.10 grid). Report back before changing it.
- Local prices: both stores convert automatically; you can override per country. The app never converts currency itself; it shows `product.priceString`.

## Store fees that apply
- Apple: 15% under the App Store Small Business Program (proceeds up to US$1M in the previous calendar year; you must enrol), and 15% for any subscriber after their first paid year.
- Google Play (US/UK/EEA from 30 Jun 2026): subscriptions carry a 10% service fee plus a 5% billing fee when you use Google Play Billing, so 15% in total.
- RevenueCat: free up to US$2,500 monthly tracked revenue, then 1% of tracked revenue.

## Entitlement mapping (RevenueCat)
- Entitlement: `premium` (unchanged). The app checks only this entitlement, never a product ID.
- Offering `default`: keep `$rc_annual` -> `quran_premium_yearly`. Remove `$rc_monthly` from the offering (dashboard) when ready; the app no longer shows it either way.
- Existing monthly subscribers (test users only today) keep Premium because `quran_premium_monthly` stays attached to `premium`. Do not delete the monthly product; just stop offering it.

## What you must configure (not done by Claude)
1. App Store Connect: yearly auto-renewable subscription `quran_premium_yearly` in a subscription group, price US$0.99, localized display name and description.
2. Play Console: subscription `quran_premium_yearly`, base plan yearly, auto-renewing, US$0.99; check the price is accepted.
3. RevenueCat: attach both store products to `premium`; offering `default` with annual package only; production public SDK keys into EAS (`EXPO_PUBLIC_REVENUECAT_*`), never secret keys.
4. Apple Small Business Program enrolment (15%).
