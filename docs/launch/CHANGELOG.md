# Changelog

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
