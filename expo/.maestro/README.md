# Native UI tests (Maestro)

These run on your real phone (or an emulator) against an installed build of the app. They cover what the browser tests cannot: permissions, location, radio audio, sensors and purchases.

## Setup (once, on your PC)
1. Install Maestro: https://docs.maestro.dev/getting-started/installing-maestro (Windows is supported; it needs Java 17 and Android platform-tools/adb).
2. Plug in your Android phone with USB debugging on; `adb devices` must list it.
3. Install a **preview** or **development** build of the app on the phone (`eas build --profile development --platform android`).

## Run
From the `expo` folder:
- All automatic flows: `maestro test .maestro/`
- One flow: `maestro test .maestro/05-radio.yaml`
- The Test Store purchase (tagged manual): `maestro test --include-tags manual .maestro/09-purchase-test-store.yaml`

Each run prints PASS/FAIL per step and saves screenshots of failures in `~/.maestro/tests/`.

## What each flow checks
| Flow | Checks |
|---|---|
| 01 | Fresh install onboarding, every tab opens |
| 02 | Free plan turns on all five alerts with no paywall (allows notifications if asked) |
| 03 | Manual coordinates, invalid input rejected, back to a listed city |
| 04 | Use my location with the permission prompt (needs location on) |
| 05 | Radio starts, LIVE shows, station change, stop |
| 06 | Dhikr counts taps and resets |
| 07 | Qibla bearing, distance, tips; compass starts |
| 08 | Paywall: annual only, store price, restore, manage, Continue with Free |
| 09 | Test Store purchase unlocks surah 2 (development build) |

## Still checked by hand
- An alert actually arrives at prayer time with the azan sound (set a prayer adjustment so one falls 3 minutes from now, lock the phone, wait).
- Alerts still arrive after restarting the phone.
- Changing the phone's time zone moves today's times and alerts.
- TalkBack/VoiceOver reads every button on Home, Prayer, Qibla and the paywall.
