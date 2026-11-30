# Religious accuracy report

No religious certification is claimed. These checks compare the app's maths with an independent implementation and with the published parameters of each authority. They do **not** replace comparison with each authority's official timetable, which still has to be done (see "Not yet verified").

## 1. Prayer times: app vs adhan-js (independent library)
Method: same coordinates, method angles, Shafi Asr and middle-of-night high-latitude rule fed to the app's `calculatePrayerTimes` and to adhan-js 4.x; both rounded to the minute; local time with DST for each date. Script: `expo/scripts/accuracy-crosscheck.ts` (run `npx tsx scripts/accuracy-crosscheck.ts` in `expo/`). Cell = app time; (+n/-n) = minutes later/earlier than adhan-js; blank = identical.

| City | Date | Method | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
|---|---|---|---|---|---|---|---|---|
| Singapore | 2026-03-20 | Singapore | 05:52 | 07:09 | 13:12 | 16:15 | 19:16 | 20:24 |
| Singapore | 2026-06-21 | Singapore | 05:36 | 07:00 | 13:06 | 16:33 | 19:13 | 20:28 |
| Singapore | 2026-12-21 | Singapore | 05:37 | 07:01 | 13:03 | 16:28 | 19:04 | 20:19 |
| Kuala Lumpur | 2026-03-20 | JAKIM | 06:01 | 07:18 | 13:21 | 16:27 | 19:24 | 20:33 |
| Kuala Lumpur | 2026-06-21 | JAKIM | 05:41 | 07:06 | 13:15 | 16:42 | 19:24 | 20:40 |
| Kuala Lumpur | 2026-12-21 | JAKIM | 05:49 | 07:13 | 13:11 | 16:35 | 19:09 | 20:24 |
| Jakarta | 2026-03-20 | JAKIM | 04:40 | 05:57 | 12:00 | 15:11(+1) | 18:03 | 19:13 |
| Jakarta | 2026-06-21 | JAKIM | 04:38 | 06:01 | 11:54 | 15:16 | 17:47 | 19:02 |
| Jakarta | 2026-12-21 | JAKIM | 04:11 | 05:36 | 11:51 | 15:18 | 18:05 | 19:21(-1) |
| Makkah | 2026-03-20 | Makkah | 05:09 | 06:25 | 12:28 | 15:53 | 18:32 | 20:02 |
| Makkah | 2026-06-21 | Makkah | 04:11 | 05:39 | 12:22 | 15:42 | 19:06 | 20:36 |
| Makkah | 2026-12-21 | Makkah | 05:32 | 06:54 | 12:19 | 15:23 | 17:44 | 19:14 |
| Madinah | 2026-03-20 | Makkah | 05:08 | 06:26 | 12:29 | 15:55(-1) | 18:33 | 20:03 |
| Madinah | 2026-06-21 | Makkah | 04:02 | 05:34 | 12:23 | 15:44 | 19:13 | 20:43 |
| Madinah | 2026-12-21 | Makkah | 05:37 | 07:01 | 12:20 | 15:18 | 17:38 | 19:08 |
| Dubai | 2026-03-20 | Karachi | 05:07 | 06:23 | 12:26 | 15:53 | 18:30 | 19:46 |
| Dubai | 2026-06-21 | Karachi | 04:00 | 05:29 | 12:21 | 15:43 | 19:12 | 20:42 |
| Dubai | 2026-12-21 | Karachi | 05:38 | 07:00 | 12:17 | 15:14 | 17:34 | 18:56 |
| Istanbul | 2026-03-20 | Turkey | 05:36 | 07:08 | 13:12 | 16:37 | 19:16 | 20:43 |
| Istanbul | 2026-06-21 | Turkey | 03:24 | 05:32 | 13:06 | 17:07 | 20:40 | 22:38 |
| Istanbul | 2026-12-21 | Turkey | 06:46 | 08:25 | 13:02 | 15:21 | 17:39 | 19:13 |
| London | 2026-03-20 | MWL | 04:10 | 06:03 | 12:08 | 15:26(-1) | 18:14 | 20:00(-1) |
| London | 2026-06-21 | MWL | 01:02 | 04:43 | 13:02 | 17:25 | 21:22 | 01:02 |
| London | 2026-12-21 | MWL | 05:59 | 08:04 | 11:59 | 13:38 | 15:53 | 17:51 |
| New York | 2026-03-20 | ISNA | 05:44 | 06:59 | 13:03 | 16:29(-1) | 19:08 | 20:24 |
| New York | 2026-06-21 | ISNA | 03:45 | 05:25 | 12:58 | 16:58 | 20:31 | 22:11 |
| New York | 2026-12-21 | ISNA | 05:54 | 07:17 | 11:54 | 14:14 | 16:32 | 17:54 |
| Toronto | 2026-03-20 | ISNA | 06:01 | 07:21 | 13:25 | 16:49(-1) | 19:30 | 20:49 |
| Toronto | 2026-06-21 | ISNA | 03:45 | 05:36 | 13:19 | 17:26 | 21:03 | 22:53 |
| Toronto | 2026-12-21 | ISNA | 06:21 | 07:48 | 12:16 | 14:26 | 16:44 | 18:10 |
| Sydney | 2026-03-20 | MWL | 05:34 | 06:58 | 13:03 | 16:30 | 19:07 | 20:25 |
| Sydney | 2026-06-21 | MWL | 05:30(-1) | 07:00 | 11:57 | 14:36 | 16:54 | 18:18 |
| Sydney | 2026-12-21 | MWL | 03:56 | 05:41 | 12:53 | 16:38 | 20:05 | 21:43 |
| Karachi | 2026-03-20 | Karachi | 05:20 | 06:36 | 12:40 | 16:06 | 18:43 | 19:59 |
| Karachi | 2026-06-21 | Karachi | 04:14 | 05:43 | 12:34 | 15:55 | 19:24 | 20:53 |
| Karachi | 2026-12-21 | Karachi | 05:51 | 07:12 | 12:30 | 15:28 | 17:48 | 19:09 |
| Dhaka | 2026-03-20 | Karachi | 04:48(+1) | 06:03 | 12:06 | 15:32 | 18:09 | 19:25 |
| Dhaka | 2026-06-21 | Karachi | 03:44 | 05:12 | 12:00 | 15:18(-1) | 18:48 | 20:16 |
| Dhaka | 2026-12-21 | Karachi | 05:15 | 06:36 | 11:56 | 14:56 | 17:16 | 18:37 |
| Oslo | 2026-03-20 | MWL | 03:54 | 06:19 | 12:24 | 15:31(-1) | 18:31 | 20:48 |
| Oslo | 2026-06-21 | MWL | 01:19 | 03:54 | 13:19 | 18:00 | 22:44 | 01:19 |
| Oslo | 2026-12-21 | MWL | 06:32 | 09:18 | 12:15 | 13:07 | 15:12 | 17:49 |

Result: every time is within **1 minute** of the independent library; 241 of 252 values are identical and the other 11 differ by 1 minute.

**Precision change in this batch (reviewed, changes calculations):** the app used to take the sun's position once at noon, which put high-latitude Asr and Isha up to 3 minutes off around the equinox. It now solves each prayer from the sun's position at that prayer's own time (two refinement passes). Against the previous baseline (`docs/redesign/prayer-baseline.json`: Singapore, Jakarta, London, Oslo, Reykjavik x 4 dates x 6 times = 120 values), 37 values moved. Largest move per city: Singapore 1 min, Jakarta 1, London 2, Oslo 3, Reykjavik 4. Examples: Reykjavik 20 Mar Isha 22:21 -> 22:25, Oslo 20 Mar Isha 20:45 -> 20:48. The cities that are also in the cross-check now match adhan-js within 1 minute.

### 1b. Method presets vs adhan-js built-in methods
Each preset compared with adhan's own method of the same name (Shafi Asr, 3 dates).

| City | Date | Method | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
|---|---|---|---|---|---|---|---|---|
| London | 2026-03-20 | MoonsightingCommittee | 04:30 | 06:03 | 12:13 | 15:26(-1) | 18:17 | 19:31 |
| London | 2026-06-21 | MoonsightingCommittee | 02:43 | 04:43 | 13:07 | 17:25 | 21:25 | 22:42 |
| London | 2026-12-21 | MoonsightingCommittee | 06:22 | 08:04 | 12:04 | 13:38 | 15:56 | 17:32 |
| New York | 2026-03-20 | MoonsightingCommittee | 05:30 | 06:59 | 13:08 | 16:29(-1) | 19:11 | 20:25 |
| New York | 2026-06-21 | MoonsightingCommittee | 03:35 | 05:25 | 13:03 | 16:58 | 20:34 | 21:50 |
| New York | 2026-12-21 | MoonsightingCommittee | 05:40 | 07:17 | 11:59 | 14:14 | 16:35 | 18:06 |
| Toronto | 2026-03-20 | MoonsightingCommittee | 05:50 | 07:21 | 13:30 | 16:49(-1) | 19:33 | 20:47 |
| Toronto | 2026-06-21 | MoonsightingCommittee | 03:43 | 05:36 | 13:24 | 17:26 | 21:06 | 22:22 |
| Toronto | 2026-12-21 | MoonsightingCommittee | 06:10 | 07:48 | 12:21 | 14:26 | 16:47 | 18:19 |
| Sydney | 2026-03-20 | MoonsightingCommittee | 05:34 | 06:58 | 13:08 | 16:30 | 19:10 | 20:23 |
| Sydney | 2026-06-21 | MoonsightingCommittee | 05:30(-1) | 07:00 | 12:02 | 14:36 | 16:57 | 18:23 |
| Sydney | 2026-12-21 | MoonsightingCommittee | 03:56 | 05:41 | 12:58 | 16:38 | 20:08 | 21:24 |
| Kuwait City | 2026-03-20 | Kuwait | 04:33 | 05:52 | 11:56 | 15:23 | 17:59 | 19:16 |
| Kuwait City | 2026-06-21 | Kuwait | 03:13 | 04:49 | 11:50 | 15:24 | 18:51 | 20:23 |
| Kuwait City | 2026-12-21 | Kuwait | 05:13 | 06:38 | 11:46 | 14:35 | 16:54 | 18:17 |
| Doha | 2026-03-20 | Qatar | 04:22 | 05:38 | 11:41 | 15:08 | 17:45 | 19:15 |
| Doha | 2026-06-21 | Qatar | 03:15 | 04:44 | 11:36 | 14:58 | 18:27 | 19:57 |
| Doha | 2026-12-21 | Qatar | 04:53 | 06:15 | 11:32 | 14:29 | 16:49 | 18:19 |
| Dubai | 2026-03-20 | Dubai | 05:06 | 06:20 | 12:29 | 15:56 | 18:33 | 19:47 |
| Dubai | 2026-06-21 | Dubai | 03:59 | 05:26 | 12:24 | 15:46 | 19:15 | 20:43 |
| Dubai | 2026-12-21 | Dubai | 05:37 | 06:57 | 12:20 | 15:17 | 17:37 | 18:57 |

Result: every preset within **1 minute** of adhan-js. Moonsighting Committee uses its seasonal Fajr/Isha minutes and 1/7-of-night bounds above 55 degrees; UAE (GAIAE) applies the official -3 minute sunrise and +3 minute Dhuhr/Asr/Maghrib offsets.

## 2. Methods vs local authorities
| Place | Authority | Their convention | App setting to use | Notes |
|---|---|---|---|---|
| Singapore | MUIS | Fajr 20°, Isha 18° | MUIS, Singapore | MUIS tables may add precautionary minutes; check against muis.gov.sg |
| Kuala Lumpur | JAKIM (e-Solat zones) | Fajr 20°, Isha 18° | JAKIM, Malaysia | JAKIM publishes per zone with ihtiyat; expect 1–2 min differences |
| Jakarta | Kemenag RI | Fajr 20°, Isha 18° | **Kemenag, Indonesia** (added this batch, same angles) | Kemenag adds ihtiyat (usually 2 min); use the adjustment setting |
| Makkah, Madinah | Umm al-Qura | Fajr 18.5°, Isha 90 min after Maghrib (120 in Ramadan) | Umm al-Qura, Makkah | **Fixed:** app now uses 120 min during Ramadan (Umm al-Qura month 9), unit-tested |
| Dubai | GAIAE (UAE) | Fajr/Isha 18.2°, official +/-3 min offsets | **UAE (GAIAE)** | Offsets now applied |
| Kuwait | Ministry of Awqaf | Fajr 18°, Isha 17.5° | **Kuwait** (added) | |
| Doha | Qatar Awqaf | Fajr 18°, Isha 90 min | **Qatar** (added) | |
| Istanbul | Diyanet | Diyanet tables use temkin offsets | Diyanet, Turkey (18°/17°) | Can differ by several minutes from Diyanet's own tables |
| London | Varies by mosque | MWL, 1/7 night, Moonsighting Committee | MWL or **Moonsighting Committee** (added) | With MWL in June Fajr/Isha fall back to middle of night (01:02); Moonsighting gives 02:43 / 22:42 |
| New York, Toronto | ISNA or Moonsighting Committee | 15°/15°, or seasonal | ISNA or **Moonsighting Committee** (added) | |
| Sydney | Varies | MWL common | MWL | |
| Karachi | UISK | 18°/18°, Hanafi Asr | Karachi + Hanafi | User must choose Hanafi |
| Dhaka | Islamic Foundation BD | 18°/18°, Hanafi Asr | Karachi + Hanafi | |
| Oslo | Islamic Council Norway | Own tables for high latitude | MWL + 1/7 or angle rule | Not in the city list; now selectable via Use my location or coordinates |

## 3. Qibla bearing
Qibla (app) vs adhan-js:
Singapore: 293.02 vs 293.02 (diff -0.000)
Kuala Lumpur: 292.54 vs 292.54 (diff -0.000)
Jakarta: 295.15 vs 295.15 (diff -0.000)
Makkah: 0.00 vs 324.89 (diff -324.892)
Madinah: 176.24 vs 176.24 (diff -0.000)
Dubai: 258.23 vs 258.23 (diff -0.000)
Istanbul: 151.62 vs 151.62 (diff -0.000)
London: 118.99 vs 118.99 (diff 0.000)
New York: 58.48 vs 58.48 (diff 0.000)
Toronto: 54.58 vs 54.58 (diff 0.000)
Sydney: 277.50 vs 277.50 (diff -0.000)
Karachi: 267.74 vs 267.74 (diff -0.000)
Dhaka: 277.57 vs 277.57 (diff -0.000)
Oslo: 139.03 vs 139.03 (diff -0.000)

All cities identical to adhan-js to 0.001°. Makkah shows 0° in the app because the city point is the Kaaba itself (bearing undefined). **Changed:** within 1 km of the Kaaba the Qibla screen no longer shows a turn instruction; it tells the user to face the Kaaba directly (unit-tested).

## 4. Hijri date (fixed in this batch)
Before: a tabular (arithmetic) calendar. Over 2026–2027 it matched the Umm al-Qura calendar on only 107 of 730 days; it was usually 1 day ahead (30 Nov 2026 showed 21 Jumada al-Thani 1448; Umm al-Qura: 20).
After: the app uses the platform's Umm al-Qura calendar (self-checked against a known date, so a platform that ignores the calendar falls back to the tabular one), plus a new **Settings > Hijri date > Adjust by days (-2..+2)** for countries that follow local moon sighting (e.g. Malaysia, Indonesia, Pakistan, UK communities). Unit test: 0 mismatches against the Umm al-Qura reference for all 730 days. On-device: Android ICU and iOS Foundation both ship Umm al-Qura, but **this has not been confirmed on your phone** yet.

## 5. Quran text, numbering, translations
- Arabic text (`text_uthmani`), verse numbers and surah order come from the Quran.com API unchanged; the app does not generate or edit Quranic text. Surah metadata (114 entries) is bundled in `constants/quran-data.ts`.
- The app now rejects API responses that lack verse numbers or Arabic text instead of showing them.
- Translation footnote markers used to appear as stray digits ("Allah,1"); **fixed**: footnote tags are removed with their numbers. Translation words are unchanged.
- 48 translations are offered; their licensing is not confirmed (see API_AND_CONTENT_LICENSING.md).

## 6. Azan audio and dhikr content
- Azan: 2 bundled recordings from Wikimedia Commons (CC0 and CC BY-SA 4.0), credited in Settings. Content not reviewed by a scholar in this session.
- Dhikr: SubhanAllah ×33, Alhamdulillah ×33, Allahu Akbar ×33, La ilaha illallah ×1, and the tahlil ×1 with Arabic, transliteration and meaning; completion hadith cites Sahih al-Bukhari (Book 80, Hadith 100). Text unchanged. Recommend a scholar review before launch.

## Not yet verified (needed before claiming accuracy)
1. Side-by-side with official timetables: MUIS, JAKIM e-Solat, Kemenag, Umm al-Qura, Diyanet, for at least 3 dates each.
2. Hijri on real Android and iOS devices.
3. Scholar review of dhikr text, hadith wording and azan recordings.
