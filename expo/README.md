# Prayer Companion

Prayer times, Qibla compass, Quran reader, dhikr counter and live Quran radio. iOS and Android, built with Expo (React Native).

Free: prayer times for 41 cities with 10 calculation methods, Qibla, Hijri date, dhikr counter, live radio, 4 surahs and one prayer notification. Premium (subscription via RevenueCat): the complete Quran, notifications for all five prayers, a monthly timetable and dhikr streaks.

## Stack

Expo SDK 54 · expo-router · expo-notifications (local, rolling 6-day schedule) · expo-av · react-native-purchases · TanStack Query · AsyncStorage. No backend, no accounts, no analytics. Quran text and translations come from the Quran.com API at read time.

## Run

    cd expo
    npm install
    npx expo start

Notifications and purchases need a development or preview build, not Expo Go:

    eas build -p android --profile preview
    eas build -p ios --profile preview

RevenueCat SDK keys are read from EXPO_PUBLIC_REVENUECAT_IOS_API_KEY, EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY and EXPO_PUBLIC_REVENUECAT_TEST_API_KEY, set as EAS environment variables per build profile.

## Audio credits

Classic Adhan: Adam-synagda, CC0 1.0, via Wikimedia Commons. Traditional Adhan: Andrewler, CC BY-SA 4.0, via Wikimedia Commons (trimmed for the notification sound).

## Legal

Privacy policy: https://cvidspro.com/prayer-companion/privacy · Terms: https://cvidspro.com/prayer-companion/terms

© C-Vids Productions, Singapore.
