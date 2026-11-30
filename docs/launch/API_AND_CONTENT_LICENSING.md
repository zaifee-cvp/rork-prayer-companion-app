# API and content licensing

Not legal advice. Status as researched on 30 Nov 2026. "Unverified" means no written permission or licence was found; get it in writing before launch.

| Content | Source in app | Licence / terms found | Commercial use | Status |
|---|---|---|---|---|
| Quran Arabic text, verse numbers | `api.quran.com/api/v4` (legacy, unauthenticated) | Quran Foundation Developer Terms (updated 19 Nov 2026) | Allowed, including subscriptions and freemium; content must not be modified, sold or redistributed as data | **Risk:** QF now documents an OAuth2 client-credentials API whose credentials belong on a backend; the app still calls the legacy endpoint. No shutdown date published. |
| Quran translations (48) | same API | Covered by QF terms as QF content, but licensing varies by translation edition | Per edition; QF advises checking with rights holders for print/downloads | **Unverified per translation** (e.g. Saheeh International, Abdel Haleem, Taqi Usmani are copyrighted works) |
| Transliteration | same API (word fields) | QF terms | as above | OK under QF terms |
| Caching | AsyncStorage, 7 days | QF: general content may be cached at most 1 week; longer offline copies only via QF "Content Sync" | | **Compliant** after this batch (expired entries are deleted) |
| Attribution | Settings > About | QF requires credit in a reasonably accessible place | | **Done**: "Quran text and translations: Quran.com (Quran Foundation)" |
| Reciter audio | everyayah.com | No commercial licence found | Unknown | Feature disabled in app; keep disabled until licensed |
| Live radio | mp3quran.net (Quran Audio Library) public radio directory `www.mp3quran.net/api/v3/radios`; streams on qurango.net | The directory is a documented public developer API that returns stream URLs for apps; no written licence or attribution terms are published on the API page | Not stated | **Improved, still unconfirmed in writing.** All stations now come from mp3quran's own public directory, play directly from their servers (no rehosting) and are credited on the radio screen and in Settings. Email mp3quran.net@gmail.com for written confirmation for a paid app. |
| Azan recordings | bundled MP3 | Wikimedia Commons: CC0 1.0 (Classic) and CC BY-SA 4.0 (Traditional) | Allowed; CC BY-SA needs attribution and share-alike for the recording | **OK**, credited in Settings. Keep the credit; do not claim the recording as ours. |
| Prayer-time maths | own code | own | yes | OK |
| Hijri | platform calendar (ICU / Foundation) | OS | yes | OK |
| Icons | lucide-react-native | ISC | yes | OK |
| Decorative vectors | original (HomeArt.tsx) | own | yes | OK |

## Expected Quran API cost at 1M users
Quran Foundation states the APIs are free, with no per-request, subscription or usage fees. Cost only arises if you run a proxy for the authenticated API (est. US$5–40/month at 1M payers on serverless pricing).

## Recommended path before launch
1. Register at Quran Foundation Developer Console (free) and request content access.
2. Choose one:
   - **A. Proxy (keeps all translations), now built:** `quran-proxy/` holds the client secret server-side and returns the same JSON; the app switches to it when `EXPO_PUBLIC_QURAN_API_BASE` is set. Not deployed (needs your Quran Foundation credentials and a Vercel project).
   - **B. Bundled text (fully offline):** ship Tanzil Uthmani text (verbatim copying allowed with attribution and a link to tanzil.net; changing it not allowed) and license 2–4 translations directly. Fewer translations, zero dependency.
3. Email mp3quran.net (mp3quran.net@gmail.com) for written confirmation that a paid app may play stations from its public radio directory.
4. Keep a `CREDITS` list in Settings for every source.

5. Malaysia: KDN requires approval for publishing Quran text digitally (including apps) and JAKIM approval for translations. Apply, or leave Malaysia out of the store countries until approved. Details and source in EMAIL_DRAFTS.md note 6.

## Permission requests
Drafts for mp3quran.net, Saheeh International, Oxford University Press (Abdel Haleem), JAKIM (Basmeih) and KFGQPC (Indonesian) are in `EMAIL_DRAFTS.md`. Not sent.

## What Claude did not do
No accounts were created and no permission requests were sent on your behalf.
