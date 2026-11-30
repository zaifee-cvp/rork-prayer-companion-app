# API and content licensing

Not legal advice. Status as researched on 30 Nov 2026. "Unverified" means no written permission or licence was found; get it in writing before launch.

| Content | Source in app | Licence / terms found | Commercial use | Status |
|---|---|---|---|---|
| Quran Arabic text, verse numbers | `api.quran.com/api/v4` (legacy, unauthenticated) | Quran Foundation Developer Terms (updated 19 Nov 2026) | Allowed, including subscriptions and freemium; content must not be modified, sold or redistributed as data | **Risk:** QF now documents an OAuth2 client-credentials API whose credentials belong on a backend; the app still calls the legacy endpoint. No shutdown date published. |
| Quran translations (49) | same API | Covered by QF terms as QF content, but licensing varies by translation edition | Per edition; QF advises checking with rights holders for print/downloads | **Unverified per translation** (e.g. Saheeh International, Abdel Haleem, Taqi Usmani are copyrighted works) |
| Transliteration | same API (word fields) | QF terms | as above | OK under QF terms |
| Caching | AsyncStorage, 7 days | QF: general content may be cached at most 1 week; longer offline copies only via QF "Content Sync" | | **Compliant** after this batch (expired entries are deleted) |
| Attribution | Settings > About | QF requires credit in a reasonably accessible place | | **Done**: "Quran text and translations: Quran.com (Quran Foundation)" |
| Reciter audio | everyayah.com | No commercial licence found | Unknown | Feature disabled in app; keep disabled until licensed |
| Live radio | qurango.com, backup.qurango.com, radiojar.com stream, mp3quran.net | No published redistribution licence found | Unknown | **Unverified.** Streams play directly from the broadcaster (no rehosting). Ask each provider for written permission or switch to stations that publish embed terms. |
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
   - **A. Proxy (keeps all translations):** a 30-line serverless function holds the client secret, fetches from `apis.quran.foundation`, returns the same JSON shape; app keeps its 7-day cache. Needs one Vercel or Cloudflare project.
   - **B. Bundled text (fully offline):** ship Tanzil Uthmani text (verbatim copying allowed with attribution and a link to tanzil.net; changing it not allowed) and license 2–4 translations directly. Fewer translations, zero dependency.
3. Email radio providers (mp3quran, qurango, radiojar) for written permission, or replace stations.
4. Keep a `CREDITS` list in Settings for every source.

## What Claude did not do
No accounts were created and no permission requests were sent on your behalf.
