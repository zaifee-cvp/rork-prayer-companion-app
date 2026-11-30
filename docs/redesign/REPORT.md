# Prayer Companion redesign: implementation and verification report

Date: 30 Nov 2026. Baseline commit `19741da`. Redesign commits: `155b537` (batch 0),
`5dd319b` (1-2), `3957c89` (3), `3473262` (4), plus the verification commit that adds this report.
Brief: `/CLAUDE.md`. Nothing was published to the stores.

## Inputs and an important gap
- Used: `CLAUDE.md`, the two Home mockups supplied in chat (selected layout; its emerald
  palette and Singapore skyline ignored as instructed), the existing app as colour/feature source.
- **Not received:** `references/*.png|jpg` and `assets/*.svg`. All decorative vectors were
  therefore drawn from scratch for this project (`components/home/HomeArt.tsx`: generic mosque,
  pointed Islamic arches, logo mark, tasbih icon; `MiniQiblaCompass`). They are original and
  contain no landmarks. If the supplied SVGs arrive they can replace these one-for-one.

## Design system
- Colours kept: sage `#6B9E91`, muted gold `#C4A265`, ivory `#F7F6F3` (existing tokens take
  precedence over the brief's fallbacks). Added `active`, `heroFrom/heroTo` (deep sage so white
  text is >= 4.9:1), `decor`, `shadow` for light and dark.
- `constants/layout.ts`: 20dp margins, 12-16dp gaps, 20dp card radius, 48dp touch target,
  `isRoomy()` breakpoint (width >= 390dp and font scale <= 1.15). Below it layouts reflow
  (2x2 shortcuts, stacked cards); text is never shrunk to fit.
- Shared components (`components/ui`): AppHeader, PrayerHero (+ existing CountdownRing as the
  progress ring), PrayerRow, DateHeader, QuickActions, SectionCard, QiblaSummaryCard,
  PremiumCard, CityPickerModal, EmptySearch; navigation restyled in `app/(tabs)/_layout.tsx`.

## Changes by screen
| Screen | What changed |
|---|---|
| Home | Header (logo, app name, real city, notifications/settings, location picker), next-prayer hero with live countdown and gold ring, 6-row timetable with Gregorian + Hijri date and highlighted next prayer, Quran/Qibla/Dhikr/Live Quran Radio shortcuts, Qibla summary (live while focused), in-flow Premium card (free users), Continue Reading. Ramadan banner, azan banner, review prompt, onboarding redirect preserved. |
| Prayer | Compact hero, day navigation (yesterday/today/tomorrow/any day) with Hijri date, per-prayer alert bells using the Settings rule (1 free, 5 Premium), calculation method/madhab row, monthly timetable (3-row teaser when locked). |
| Qibla | Responsive compass up to 320dp, drawn Kaaba marker, turn instruction, bearing from true north, distance, Restart, honest status, calibration guidance, no-sensor notice. |
| Quran / Surah | Shared spacing and radii; title row overflow fixed; surah number badge grows with text. Text, translations, audio, gating and reading progress unchanged. |
| Dhikr | Shared styling; vibration now optional (Settings > Dhikr). Counter and reset unchanged. |
| Radio | Shared styling; streams, controls and error states unchanged. |
| Settings | Shared city picker; Home bell deep-links to Prayer Notifications; new Dhikr vibration switch. |
| Paywall | Feature list from `constants/premium.ts` (same as Home card); honest headline. Purchase/restore unchanged; prices only from the store. |

## Behaviour changes (deliberate, all reported)
1. **Compass true north (bug fix).** The compass compared a magnetic-north heading with the
   true-north Qibla bearing. Each city now stores its WMM2025 magnetic declination; headings are
   corrected. Removed errors of up to 12.8 deg (New York -12.5, Los Angeles +11.3, Sydney +12.8,
   Tokyo -7.9, Toronto -10.1; Singapore +0.2). The Qibla bearing maths is unchanged.
2. **Monthly timetable month stepping (bug fix).** From the 31st it skipped months; now steps
   from the 1st.
3. **DST per day.** When following the device time zone, other days (day view, monthly table,
   tomorrow's Fajr) use that day's own UTC offset. Today's times are untouched.
4. **After Isha** the hero counts down to tomorrow's Fajr instead of showing "Rest well".
5. **Compass sensors pause** when the Qibla tab or Home isn't focused (battery).
6. **Honesty fixes:** "Good" accuracy label replaced by field-strength wording; "calibrated ...
   precise" claim removed; paywall headline no longer implies interruptions are removed.
7. **New setting** `dhikrHaptics` (default on, so behaviour is unchanged until switched off).
8. Billing, entitlements, prayer/Qibla/Hijri calculations: **unchanged** (proven below).

## Verification
| Check | Command | Result |
|---|---|---|
| Type check | `npx tsc --noEmit` | PASS |
| Lint | `npx expo lint` | PASS (0 errors, 12 warnings, none new in redesigned files' logic) |
| Unit tests (new, 10) | `npm test` | PASS 10/10 |
| Calculation regression | `TZ=UTC npx tsx scripts/prayer-baseline.ts` vs `prayer-baseline.json` | IDENTICAL (5 locations x 4 dates x 6 times, Qibla, distance, Hijri) |
| Android bundle | `npx expo export --platform android` | PASS (checked after each batch) |
| Web build for screenshots | `npx expo export --platform web` | PASS |
| Layout 320/360/390/430 | headless Chrome on the web build, all 10 routes, top + scrolled | PASS: no clipping/overlap after fixes (time-wrap at 320 fixed) |
| Dark mode | same, 6 screens | PASS |

Unit tests cover: baseline regression (Singapore, London, Jakarta, Oslo, Reykjavik), declination
and true heading, dial rotation wrap-around after many turns, turn instruction, status wording,
month stepping from the 31st, per-date offsets, Isha-to-Fajr rollover, Premium list vs gates.

## Not verified here (needs the phone) - limitations
- Screenshots are from the **web build**, not a device: sensors, notifications, audio, RevenueCat
  and the system font scale do not run there. Large-text behaviour is implemented (breakpoint uses
  font scale; rings grow; no shrink-to-fit) but must be checked on the phone.
- Not run: live compass calibration and permission-denied states on a device, notification
  scheduling, azan playback, radio playback, purchase and restore (needs the RevenueCat Test Store
  development build), offline mode, time-zone change on device. Before/after device screenshots
  were not captured.
- Landscape: app is portrait-only (`app.json`), so not applicable. RTL: the app has no RTL UI
  locale; Arabic Quran text renders right-to-left with diacritics (seen in surah screenshots).
- Pre-existing, unchanged: with "Use device time zone" on, times use the phone's zone even if the
  selected city is elsewhere (existing design). Only 40 cities; no GPS location.

## Screenshots
`docs/redesign/screenshots/`: before/after at 360px for every screen (01-05), dark mode (06),
320px (07), Home at 320/360/390/430 (08).

## Rollback
- Everything: `git revert --no-edit 19741da..HEAD` (or check out `19741da`), then rebuild.
- One batch: `git revert <commit>` using the hashes at the top (batches are independent commits;
  batch 3 depends on batch 1-2 components).
- Backup tags `backup-30-Nov-2026-b5..b7` exist in the working clone only (tags can't be pushed
  from this environment); use the commit hashes above.

## Fit to screen (30 Nov 2026, batch 8)

Request: each page fits without scrolling. Approach chosen: compact to fit at normal text size; large text scrolls instead of cutting text; long content pages still scroll.

| Screen | 360x740 | 390x740 | 430x740 | Notes |
|---|---|---|---|---|
| Home | FITS | FITS | FITS | One-row header (city under app name, tap to change). Compact hero. Date is the timetable title; whole title row opens Prayer. Rows spread evenly on tall phones. Qibla bearing shown in the Qibla tile; Continue Reading shown in the Quran tile. Slim Premium row (free users only). |
| Prayer | FITS | FITS | FITS | Next-prayer strip, one date block, bells kept at 48dp. Monthly timetable moved to its own page (`/prayer/monthly`), same Premium gate and 3-row teaser. |
| Qibla | FITS | FITS | FITS | Dial size = height left after the other content (200 to 320dp). Bearing, phone heading, distance in one row. Tips collapsed; label turns gold "Calibrate your compass" when accuracy is not high. |
| Dhikr | FITS | FITS | FITS | Ring sized from screen height (150 to 200dp). Sequence shown as a 5-step progress strip. Hadith on completion scrolls. |
| Paywall | purchase area fits | same | same | Features, both plans, purchase button and Restore are above the fold. The auto-renew terms and the collapsible Free vs Premium comparison sit below and scroll (terms kept in full). |
| Monthly, Quran list, surah, More, Radio | scroll | | | Long by nature, unchanged. |

Below 340dp wide (e.g. 320) Home and Prayer stack and scroll; text is never shrunk.

Removed (no longer used): `components/ui/QiblaSummaryCard.tsx`, `components/home/MiniQiblaCompass.tsx`. New: `app/(tabs)/prayer/monthly.tsx`, `hooks/usePrayerTimesFor.ts`, `fitsCompactRow()` in `constants/layout.ts`.

Verification: `npx tsc --noEmit` clean; eslint 0 errors (7 old warnings); `npm test` 11/11 pass including the prayer-time baseline (calculations untouched). Fit measured by script on the web build (scroll height minus view height). Not verified here: real device large-text setting (the web build does not scale with it) and live sensors. Sheet: `screenshots/09-fit-to-screen-360x740.png`.

Rollback: `git reset --hard backup-30-Nov-2026-b8` (tag is local; this environment cannot push tags) or `git revert` the batch 8 commit.

## Visual and functional QA (30 Nov 2026, batch 9)

Run on the web build in Chromium: 12 screens x 6 viewports (360 to 1920) free/light, plus Premium light, Premium dark and free dark at phone widths (120 probe runs), and 40 functional checks at 390 and 1440.

Fixed:
- Contrast: light accent text #51786E -> #47766C (brand dark sage); next-prayer highlight was 4.33:1, now 4.53:1. White text on light sage (#6B9E91, 3.03:1) on Dhikr mode/preset buttons, surah view toggles and Radio "Start Listening" moved to #51786E (4.93:1). Dhikr transliteration used the ring colour (2.81:1), now accent text.
- Text under 12px raised to 12px: tab labels, Settings section labels, surah toggles and verse numbers, Dhikr step numbers and hadith source, Radio LIVE badge and disclaimer, paywall BEST VALUE badge (was 9px), compare headers, renewal terms, Qibla NE/SE/SW/NW labels.
- Qibla dial letters fell back to Times on web: SVG text now uses the system font.
- Back buttons on surah and radio were 40x22: now 44x44.
- Quran search input 15px -> 16px (iOS zooms in below 16px).
- Alert bells, plan choices, tips and compare toggles now expose checked/expanded state (aria-checked / aria-expanded) as well as accessibilityState.
- Web preview only: the app shows in a phone-width column (max 480) instead of stretching across a desktop browser. Native builds are untouched.

Results after fixes: no page overflow at any width, no clipped text, no JS errors, no failed requests, CLS max 0.011, no emoji, no SGD, no old phone numbers. 40/40 functional checks pass (tabs, all Home shortcuts, city change, day navigation, alert toggle and free 1-alert limit, monthly lock and back, Qibla tips, Dhikr count/reset/free mode, paywall compare/plan/restore, Quran search and free lock, 24-hour setting, keyboard focus, onboarding from a fresh install, 404 Go Home).

Open, needs a decision: Settings shows "Reciter Playback - Audio temporarily unavailable" (existing feature row, disabled). Remove the row or restore reciter audio; not changed here. Web-only warning: React Native Switch renders 40x20 in a browser (native size is normal).

Rollback: `git reset --hard backup-30-Nov-2026-b9` or revert the batch 9 commit.
