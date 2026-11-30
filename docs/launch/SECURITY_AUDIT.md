# Security audit

Scope: `expo/` source, `app.json`, `eas.json`, dependencies. Static review plus `npm audit`. No penetration testing.

## Findings
| # | Area | Finding | Severity | Status |
|---|---|---|---|---|
| 1 | Secrets in bundle | Only public RevenueCat SDK keys via `EXPO_PUBLIC_*`; no secret keys, no other credentials in source | — | OK (the earlier pasted `sk_` key was revoked) |
| 2 | Entitlement manipulation | Premium flag is cached in AsyncStorage and overwritten from RevenueCat on launch/foreground when online. A rooted device could flip the local flag while offline | Low | Accepted: worth US$0.99/yr; no server content to protect except Quran API, which is public anyway |
| 3 | Purchase verification | Receipts validated by RevenueCat servers with Apple/Google; app never trusts a client-side receipt | — | OK |
| 4 | Network | All requests HTTPS (Quran API, radio, RevenueCat) | — | OK |
| 5 | API responses | Quran verse data was rendered without validation | Low | **Fixed**: shape check before cache/display |
| 6 | Permissions | Android: `SCHEDULE_EXACT_ALARM`, notifications, and location while using the app (only when the user taps Use my location; one reading, rounded to about 100 m, kept on the phone). Background location is blocked in `app.json`. No contacts, camera, microphone or storage | — | OK; minimal |
| 7 | Data collection | No analytics, no ads SDK, no tracking, no accounts | — | OK |
| 8 | Dependencies (prod tree) | 22 advisories: 5 high (decode-uri-component via expo-router query-string, image-size, postcss, source-map-js, undici), 17 moderate; most are build-tool packages not shipped in the app | Medium | Not fixed: `npm audit fix` moved Expo 54.0.37 -> 54.0.38 and added native modules, which would break your current dev build. Fix by upgrading the Expo SDK in a planned batch with a fresh EAS build |
| 9 | Unused dependencies | depcheck reported `@expo/vector-icons`, `expo-image`, `expo-system-ui`, `expo-web-browser`, `react-native-worklets` unused | Low | **Fixed (30 Nov):** four removed; `expo-system-ui` kept (needed for Android dark mode). Lockfile otherwise unchanged. Needs a new EAS build, which is needed anyway for `expo-location` |
| 10 | Console logging | Verbose `console.log` of RevenueCat entitlement objects in production | Low | Not changed (an earlier attempt to strip logs was blocked); they contain no secrets |
| 11 | Deep links | Scheme `prayercompanion://`; routes only open screens, no actions | — | OK |
| 12 | Support email | `support@cvidspro.com` (ImprovMX catch-all to your inbox per your setup); MX not re-checked this session | Low | Verify MX before launch |

## Privacy law
- Singapore PDPA: no personal data collected by you; RevenueCat holds an anonymous app user ID and receipts. Policy states this.
- GDPR: no personal data processed by you beyond what RevenueCat processes as your processor; list RevenueCat as a processor (done in policy). No consent banner needed (no tracking).
