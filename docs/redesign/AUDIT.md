# Prayer Companion: pre-redesign audit (30 Nov 2026)

Baseline commit: `19741da` (tag `backup-30-Nov-2026-b5`).

## Stack
Expo SDK 54, React Native 0.81, expo-router (typed routes, tabs), TypeScript, React Query,
AsyncStorage, react-native-svg, expo-linear-gradient, lucide-react-native icons.
No localization library (English UI only); Arabic appears as Quran content.

## Screens and routes
| Route | Screen | Notes |
|---|---|---|
| `(tabs)/(home)` | Home | next prayer, countdown ring, dates, 6-row timetable, radio, Qibla/Dhikr shortcuts, Continue Reading, Premium banner, Ramadan banner, azan banner, review prompt |
| `(tabs)/prayer` | Prayer | next-prayer hero, today list, monthly timetable (Premium) |
| `(tabs)/qibla` | Qibla | live compass (magnetometer + accelerometer tilt compensation), Kaaba bearing, distance, calibration state |
| `(tabs)/quran` | Quran list | Surah / Juz / Translation tabs, search, Live Radio entry |
| `(tabs)/quran/[surahId]` | Surah reader | Arabic, transliteration, translation toggles, font sizes, verse audio, premium gate |
| `(tabs)/more` | Settings | purchase/restore/manage, city, timezone, method, madhab, high-latitude, theme, 24h, notifications, azan sound, adjustments, legal, support |
| `/dhikr` | Dhikr | tasbih sequence and free counter, presets, streak (Premium) |
| `/radio` | Live radio | stream playback, error/retry |
| `/paywall` | Premium | RevenueCat offerings, trial from store, restore, legal |
| `/onboarding` | Onboarding | city pick and setup |

## Integrations (no new ones may be added)
RevenueCat (entitlement `premium`, offering `default`, `$rc_monthly`/`$rc_annual`),
Quran.com API (text/translations), EveryAyah (verse audio), radio streams
(mp3quran.net, radiojar.com, qurango.com), expo-notifications (local only),
expo-av (azan/radio audio), expo-sensors (compass), expo-store-review.

## Entitlements (must not change)
Free: prayer times, Qibla, Hijri date, radio, dhikr counter, 4 surahs (`PREVIEW_SURAHS`), 1 prayer notification.
Premium: all 114 surahs (list, Juz tab and surah screen gate), all 5 notifications, monthly timetable, dhikr streak.

## Settings (`AppSettings`)
onboardingComplete, isPremium, themeMode, calculationMethod, madhab, highLatRule, adjustments,
useDeviceTimezone, manualTimezone, selectedCityIndex, use24hFormat, enabledNotificationPrayer(s),
reminderBeforePrayer, reminderMinutesBefore, azanAtPrayerTime, quranTranslationId, showTransliteration,
showArabic, showTranslation, transliterationFontSize, arabicFontSize, selectedReciterId,
autoPlayNextAyah, azanSoundId, azanPlaybackEnabled, lastReadSurah.

## Calculations (styling must not touch)
`utils/prayer-times.ts`, `utils/qibla.ts`, `utils/hijri.ts`. Baseline output for Singapore,
London, Jakarta, Oslo and Reykjavik on 4 dates: `docs/redesign/prayer-baseline.json`
(generator: `expo/scripts/prayer-baseline.ts`, run with `TZ=UTC`).

## Baseline checks
- `npx tsc --noEmit`: pass
- `npx expo lint`: 0 errors
- `npx expo export --platform android`: pass
- Unit tests: none existed before the redesign.

## Known gaps found during the audit
- Only 41 cities; no GPS location (privacy policy states this).
- Qibla compass kept its sensors running after leaving the tab (fixed: pauses when not focused).
