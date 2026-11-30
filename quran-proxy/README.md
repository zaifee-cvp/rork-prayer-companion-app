# Quran Foundation proxy (not deployed)

Lets the app use Quran Foundation's authenticated Content API without putting the client secret in the app.

1. Register at the Quran Foundation Developer Console and request Content API access.
2. Create a Vercel project from this folder; set `QF_CLIENT_ID` and `QF_CLIENT_SECRET` (and `QF_AUTH_URL` / `QF_API_BASE` if the console shows different URLs).
3. Test: `GET https://<project>.vercel.app/verses/by_chapter/1?translations=20&fields=text_uthmani&per_page=300` returns `{ "verses": [...] }`.
4. In EAS, set `EXPO_PUBLIC_QURAN_API_BASE=https://<project>.vercel.app` for preview/production and rebuild. Without it the app keeps using the public Quran.com endpoint.

Cost: free tier covers expected traffic; the app caches each surah for 7 days on the phone and the proxy caches at the edge for 1 day.
