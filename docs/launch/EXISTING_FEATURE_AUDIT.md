# Existing feature audit

Stack: Expo SDK 54, React Native 0.81, expo-router (tabs Home, Prayer, Qibla, Quran, More + modals Paywall, Dhikr, Radio, Onboarding), TypeScript, React Query, AsyncStorage, react-native-purchases (RevenueCat), expo-notifications, expo-av, expo-sensors, react-native-svg. No backend, no accounts, no analytics, no ads. Earlier redesign audit: `docs/redesign/AUDIT.md`.

| Feature | Where | Data source | Works offline | Before | After this batch |
|---|---|---|---|---|---|
| Prayer times (6 rows incl. sunrise) | `utils/prayer-times.ts` | On-device astronomy, 10 methods, Hanafi/Shafi Asr, 3 high-latitude rules, per-prayer minute adjustments | Yes | Free | Free |
| Location | `constants/cities.ts`, CityPickerModal | Fixed list of 40 cities. **No GPS, no custom coordinates** | Yes | Free | Free (gap, see readiness) |
| Time zone | Settings | Device time zone or a manual list; DST per date | Yes | Free | Free |
| Prayer notifications + azan sound | `utils/notifications.ts` | Local notifications, 6-day rolling window (iOS 64 limit), Android exact-alarm prompt | Yes | Free: 1 prayer; Premium: 5 | **Free: all 5** |
| In-app azan playback | `utils/azan-player.ts` | Bundled MP3 (2 adhans, CC0 and CC BY-SA) | Yes | Free | Free |
| Qibla | `utils/qibla.ts`, Qibla tab | Great-circle bearing on device; magnetometer + accelerometer, declination per city | Yes | Free | Free |
| Hijri date | `utils/hijri.ts` | Arithmetic (tabular) calendar on device | Yes | Free | Free |
| Quran list, search, 49 translations | Quran tab | Surah metadata bundled; verses from `api.quran.com/api/v4` | Cached surahs only (7 days) | 4 surahs free (1, 112, 113, 114) | Same |
| Quran all 114 surahs | Quran tab | same | same | Premium | Premium |
| Reciter playback | Settings row | everyayah.com | No | Disabled ("Audio temporarily unavailable") | Unchanged (decision pending) |
| Live Quran radio | `app/radio.tsx` | 5 stream URLs with fallback (qurango, radiojar, mp3quran) | No | Free | Free |
| Dhikr / tasbih counter | `app/dhikr.tsx` | AsyncStorage history; haptics toggle | Yes | Free | Free |
| Dhikr streak | Dhikr screen | Derived from local history | Yes | Premium | Premium ("Dhikr progress tracking") |
| Monthly timetable | `/prayer/monthly` | On-device | Yes | Premium | Premium |
| Light/dark mode, 24h clock | Settings | Local | Yes | Free | Free |
| Review prompt | ReviewProvider | expo-store-review, Home only after 3 s | n/a | — | Now waits while the azan is playing |
| Subscriptions | AppProvider, Paywall, Settings | RevenueCat; entitlement `premium`; products `quran_premium_monthly`, `quran_premium_yearly` | Last known status cached | Monthly + yearly on sale | **Yearly only on sale**; monthly holders keep Premium |
| Restore / Manage subscription | Paywall, Settings | RevenueCat restore; store subscription pages | n/a | Restore on paywall; manage in Settings | Both on paywall and Settings |
| Share app | — | — | — | None | Settings > Share Prayer Companion |
| Legal pages | cvidspro.com/prayer-companion/privacy, /terms, /support | Static | — | Live, mention monthly plan | Drafts updated in this repo; **live pages need redeploy** |

## Premium gates in code (source of truth)
- Quran: `PREVIEW_SURAHS = [1, 112, 113, 114]` in `constants/quran-data.ts`.
- Monthly timetable: `PremiumGate` on `app/(tabs)/prayer/monthly.tsx`.
- Dhikr streak: `settings.isPremium && dhikrStreak > 0` in `app/dhikr.tsx`.
- Alerts: no gate (removed in this batch from Prayer tab and Settings).
