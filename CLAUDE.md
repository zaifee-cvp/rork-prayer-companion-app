# Prayer app — implementation brief
Act as a senior mobile UI/UX engineer. Audit the existing repository first: identify framework, screens, routes, theme tokens, localization, prayer calculation, sensors, notifications, audio, Quran data, subscription entitlements and tests. Implement a production-quality redesign in the existing framework. Do not replace the app or remove functionality. Do not change billing or religious calculations as part of styling.

## Reference hierarchy
- references/selected-layout.png: user-selected layout and card hierarchy; ignore its emerald palette and Singapore skyline.
- references/worldwide-colour-concept.png: global visual direction, no city landmarks.
- references/*.jpg: original app and authoritative colour/feature references. Existing source theme tokens take precedence over approximate colours below.
- assets/*.svg: original reusable decorative vectors supplied with this brief; use native SVG support or convert to local PNG at suitable densities if required. Never use a screenshot as the UI.

## Design system
Preserve existing sage green, muted gold and warm ivory. Suggested fallback tokens only: primary #709F94, dark #47766C, gold #C29A67, background #F5F4EF, surface #FFFFFF, text #202524, secondary #626866, active #EAF2EF. Use existing font or a legible system sans; Arabic font must preserve diacritics. Use 16–20dp margins, 12–16dp gaps, 18–24dp card radii, restrained shadows, minimum 48dp Android / 44pt iOS touch targets, accessible contrast, scalable type. Use a consistent outline icon family. Support existing dark mode if present; otherwise implement a theme variant only if safe. No hardcoded city, date, prayer time, bearing or subscription price.

## Home
Use a generic mosque silhouette and Islamic arch decoration, not a recognizable city skyline. Keep existing app name/logo. Display actual selected location, next prayer name/time, live countdown and progress ring, Gregorian and Hijri dates, compact six-row timetable (sunrise is not a prayer), highlighted next prayer, four quick actions Quran/Qibla/Dhikr/Live Quran Radio, Qibla summary and non-obstructive Premium card. At narrow widths use a 2x2 shortcut grid and stack lower cards; never shrink text to fit the screenshot. Keep bottom navigation Home, Prayer, Qibla, Quran, More, respecting safe areas. Use scrolling content, not fixed screenshot coordinates. Decorative backgrounds may change with local prayer period but never affect calculations.

## Prayer screen
Dedicated daily timetable, date navigation and existing monthly timetable access/entitlements. Show existing alert controls and status, calculation method/settings if already supported. Keep next-prayer card compact. Handle midnight, next-day Fajr, DST, time zone changes, offline cached data and unavailable location. Preserve existing calculation source and verify against baseline; do not treat screenshot times as authoritative.

## Qibla
Large responsive compass, clear cardinal labels, Kaaba marker, actual bearing and relative turn instruction, distance and calibration status. Preserve existing sensor implementation and validate true/magnetic north handling, wraparound and orientation. Do not label sensor accuracy as good without reliable data. Provide permission denied/no sensor states and calibration guidance. Do not fake alignment.

## Quran, Dhikr, Radio, More and Premium
Restyle all existing screens with shared components. Quran: preserve text, translations, audio, bookmarks and reading progress where available; support RTL and Arabic shaping. Dhikr: preserve counter and reset behavior; haptics optional and controllable. Radio: retain stream sources, playback controls and error states. More: group existing settings and account actions. Premium: show only actual entitlements from current billing configuration; no invented offline Quran feature or price. Keep purchase/restore flows intact. Remove overlapping floating upgrade CTA, not subscription enforcement.

## Implementation
Create shared theme tokens and reusable components (prayer hero, progress ring, prayer row, date header, quick action, section card, compass, premium card, navigation). Use real data and existing state/services. Decorative assets must be bundled locally and accessible as decorative images. Keep navigation, translations and permissions intact. Avoid unnecessary dependencies. Do not introduce tracking or new network services. Maintain existing accessibility semantics. Make incremental changes and document files changed. Do not deploy or publish without approval.

## Verification and acceptance
1. Record baseline build/test results and existing feature inventory before editing.
2. Run project lint, type checks, unit tests and production build after changes; add tests for new components and regression paths.
3. Test all five tabs, shortcuts, prayer countdown rollover, date/time zone changes, Qibla calibration and permissions, Quran rendering, radio playback, dhikr, premium gating and restore purchases using safe test environments.
4. Verify layouts at 320, 360, 390 and 430 logical pixels, landscape if supported, large text, RTL, dark mode if supported, safe areas and scrolling. No clipped or overlapping content.
5. Test location changes using Singapore, London, Jakarta and a high-latitude location; verify existing calculation conventions remain intact. Check offline and denied permissions.
6. Capture before/after screenshots for every screen on available emulator/device. Report pass/fail, commands, limitations and unresolved issues; never claim a test passed without running it.
7. Deliver implementation, asset attribution (supplied vectors are original), change log, test report and rollback instructions. Do not silently change features or commercial rules.
