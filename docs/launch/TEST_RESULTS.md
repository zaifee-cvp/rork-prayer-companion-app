# Test results (30 Nov 2026)

Evidence lives in this repo (unit tests, scripts) and in the session's browser runs. "Not tested" means no evidence; nothing is marked passed without a run.

## Commands run
| Command | Result |
|---|---|
| `npx tsc --noEmit` | Pass, 0 errors |
| `npx eslint .` | 0 errors, 53 warnings (unused imports/vars and stale disable comments, mostly pre-existing) |
| `npm test` (Node test runner via tsx, TZ=UTC) | 21/21 pass |
| `npx tsx scripts/accuracy-crosscheck.ts` | 14 cities x 3 dates: max 1 min vs adhan-js; presets (Moonsighting, Kuwait, Qatar, UAE) max 1 min; Qibla identical |
| `npm audit --omit=dev` | 22 advisories (5 high, 17 moderate), see SECURITY_AUDIT.md |
| `npx expo export -p web` | Pass |
| Browser e2e (Playwright, Chromium, 390x844 and 1440x900) | 48/48 pass |
| Visual probe (12 screens x 6 widths + dark/Premium) | No overflow, no JS errors, no failed requests; known web-only items listed below |

## Unit tests (21)
Added this batch: Qibla at-the-Kaaba threshold, accuracy vs adhan-js (14 cities x 3 dates, 1 min; 2 min at 60 degrees and above), method presets, Ramadan Umm al-Qura Isha, location helpers, radio directory parsing.

Earlier: Prayer-time baseline (4 cities x 4 dates, unchanged calculations), Qibla, DST offset per date, next-day Fajr rollover, countdown, dial wrap-around, true-heading, month stepping, Premium list matches real gates, Premium list never claims alerts/no-ads, `headlinePrice` (99¢ only for USD 0.99), i18n fallback/RTL, layout helper, Hijri Umm al-Qura (730 days, 0 mismatches) and adjustment.

## Functional checklist
| Item | Result | Evidence |
|---|---|---|
| All existing features preserved | Pass (web) | e2e: tabs, shortcuts, city change, day nav, monthly, Qibla tips, dhikr, Quran search/lock, 24h setting, onboarding, 404 |
| Prayer-time calculations verified | Pass vs independent library; **official tables not compared** | RELIGIOUS_ACCURACY_REPORT.md |
| Qibla calculations verified | Pass | cross-check script |
| Hijri calendar verified | Pass in Node/Chromium; **not on device** | unit test, e2e |
| All five prayer notifications available to free users | Pass (UI: 5 bells on, no paywall) | e2e "all five alerts free" |
| Notifications actually fire | Not tested | needs device; Maestro flow 02 turns all five on, the firing itself is a manual check (see `.maestro/README.md`) |
| Azan playback | Not tested | needs device |
| Quran reading | Pass (web, surah 1 renders from API) | screenshots |
| Quran translations | Partially (picker and default translation render) | web |
| Quran radio | Station picker, change, remembered choice: pass (e2e). Stream health: 13 qurango.net stations return audio/mpeg (curl). Playback on device not tested |  |
| Dhikr counter | Pass | e2e count/reset/free mode |
| Dhikr streak tracking | Not tested end to end | needs Premium on device over 2+ days |
| Monthly timetable | Pass (locked for free; renders for Premium) | e2e + screenshots |
| Light and dark mode | Pass | screenshots |
| Location settings | Pass: city list, manual coordinates (Medan), invalid input rejected, back to city. Use my location **not tested** (needs device + new build) | e2e |
| Calculation settings | Pass (24h; methods list renders) | e2e |
| Offline | Not tested on device; code path: prayer/Qibla/Hijri/dhikr have no network calls; Quran uses 7-day cache | code review |
| App sharing | Row present; OS share sheet not tested | e2e |

## Subscription checklist
| Item | Result |
|---|---|
| Free plan works correctly | Pass (web) |
| Annual product configured | **Not done** (your store consoles) |
| US$0.99 availability | Apple: valid price point (US$0.29 minimum). Google: not verified |
| Localized price displayed | Logic unit-tested; on-device **not tested** |
| Monthly option removed from purchase UI | Pass (e2e: no Monthly plan on paywall) |
| Existing subscriber entitlements preserved | By design (entitlement-based); not tested with a real monthly sub |
| Successful / failed / cancelled purchase | Not tested (needs dev build + RevenueCat Test Store or store sandbox) |
| Restore Purchases | Button present and wired; not tested against a store |
| Expiration, refund, renewal, grace period | Not tested (store sandbox needed) |
| Entitlement protection | Code review only (RevenueCat overrides cached flag when online) |

## Technical checklist
| Item | Result |
|---|---|
| Source audit | Done |
| Dependency audit | Done (findings open) |
| Static analysis | Done |
| Unit tests | Done |
| Integration / e2e (web) | Done |
| Android native build | Not run this session (last dev build: earlier today) |
| iOS native build | Not run (no Apple account yet) |
| Low-memory device, battery, network interruption, device restart, permission handling, timezone change on device | Not tested |
| DST changes | Unit-tested (per-date offset) |
| Accessibility | Web: contrast, 12px minimum, 44/48dp targets, focus rings, labels; screen reader on device not tested |
| Regression | Pass (web e2e + baseline) |

## Known web-only warnings
- React Native `Switch` renders 40x20 in a browser (native size is normal).
- "Audio temporarily unavailable" row in Settings (existing; decision pending).
- Qibla dial SVG text reported as low contrast by the probe; visually confirmed readable (false positive).

## Native UI tests (Maestro), written, not yet run
`expo/.maestro/` holds 9 flows. They need a development or preview build on a phone or emulator, which this session does not have, so **none have been run**. Every text and testID they look for was checked against the source. Run: `maestro test .maestro/` from `expo/`.

## Right-to-left check (web)
Arabic direction forced in the browser: no horizontal overflow on any tab; chevrons flip. The only overlap seen was the web-only Switch rendering. Device RTL not tested.

## Localisation coverage
About 180 strings moved from screens into `expo/i18n/en.ts` this batch. Not yet in the catalog (must move before a second language ships): prayer display names (`PRAYER_DISPLAY_NAMES`), calculation method names, city names, Hijri month names, dhikr content, surah names and meanings, and sentences built with template literals (for example the Prayer tab's "Alerts: ..." line and the Qibla "from {city}" subtitle). Arabic text and Quran content are not translated by design.
