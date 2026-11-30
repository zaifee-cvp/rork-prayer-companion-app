# Implementation plan: commercial launch (US$0.99/year)

Date: 30 Nov 2026. Repo: `zaifee-cvp/rork-prayer-companion-app` (app in `expo/`). Backup tag before this batch: `backup-30-Nov-2026-b10` (local tag; the cloud session cannot push tags).

## Principles
- No rebuild. Existing features, colours and integrations stay. Only the monthly plan is removed from sale.
- Changes are small and reversible. Everything that needs a store console, a signed build, a lawyer or a translator is listed as a blocker, not faked.
- No publishing and no live store or subscription changes without approval.

## Phases

| # | Work | Status |
|---|---|---|
| 1 | Audit code paths (entitlements, alerts, Quran API, radio, azan, RevenueCat) | Done (EXISTING_FEATURE_AUDIT.md) |
| 2 | Entitlements: all 5 prayer alerts free; Premium = Quran 114 surahs, translations for every surah, monthly timetable, dhikr progress | Done |
| 3 | Annual-only paywall with brief copy, localized store price, Unlock Premium / Continue with Free, Restore, Manage Subscription, Terms, Privacy, renewal terms | Done |
| 4 | Share App (Settings), one config file for public links | Done |
| 5 | Quran cache: delete after 7 days (Quran Foundation rule), validate API data | Done |
| 6 | i18n layer (English catalog, 9 planned languages, RTL for Arabic/Urdu, unreviewed languages never shown) | Done for paywall, tabs, Premium row, Share; other screens still English literals |
| 7 | Download landing page with platform detection and QR | Built in `landing/`, not deployed |
| 8 | Religious accuracy cross-check (14 cities, independent library) | Done (RELIGIOUS_ACCURACY_REPORT.md) |
| 9 | Licensing, security, cost, scalability, legal drafts, ASO | Done as documents |
| 10 | GPS / custom location | Not started. Recommended next batch (needs a new native build). See FINAL_RELEASE_READINESS.md |
| 11 | Quran API migration to Quran Foundation authenticated API or bundled Tanzil text | Not started. Release risk. See API_AND_CONTENT_LICENSING.md |
| 12 | Native device tests (Maestro), store sandbox purchases | Needs your phone/dev build and store accounts |

## Order for the next batches
1. Location: "Use my location" (expo-location, when-in-use only) plus manual coordinates; keep city list as fallback.
2. Quran content source: decide between Quran Foundation API via a tiny backend proxy (keeps 49 translations) or bundled Tanzil Arabic text plus licensed translations (fully offline).
3. Translate remaining screen strings into the i18n catalog; commission reviewed Malay and Indonesian first (largest markets for your channels).
4. Native test pass on Android and iOS with the store sandboxes.
