# Scalability report

## Architecture today
Everything that runs every day runs on the phone: prayer calculation, Qibla, Hijri date, notifications (scheduled locally), azan audio (bundled), dhikr storage, settings. There is no server, database or account system. Subscription status comes from RevenueCat; payments from Apple/Google.

Network use per user:
| Feature | Calls | Who pays |
|---|---|---|
| Quran verses | 1 request per surah opened, cached 7 days on the phone | Quran.com / Quran Foundation (free API) |
| Live radio | Direct stream from the broadcaster | Broadcaster |
| Subscriptions | RevenueCat SDK (customer info, offerings) | RevenueCat (1% above US$2,500/month) |
| Store review | OS dialog | Apple/Google |

## Cost per extra user
| Users | Our infrastructure cost | Notes |
|---|---|---|
| 10,000 | US$0 | |
| 100,000 | US$0 | |
| 500,000 | US$0 | |
| 1,000,000 | US$0 to ~US$15/month | Only if Quran moves behind our own proxy |
| 5,000,000 | US$0 to ~US$60/month | Same |

Free users cost nothing in infrastructure, which is what makes US$0.99 workable.

## Risks at scale
1. **Quran API dependency (highest).** The app calls the legacy unauthenticated `api.quran.com/api/v4`. Quran Foundation now documents an OAuth2 client-credentials API whose credentials belong on a backend, not in a mobile app. No shutdown date is published for the legacy endpoint. At millions of users an unannounced change would break Quran reading for everyone. Options:
   - A. Small proxy (Cloudflare Worker or Vercel function) holding Quran Foundation credentials; app keeps 7-day cache. Est. 30–80 million requests/month at 1M payers plus free users: about US$5–40/month on Workers paid pricing (estimate, not quoted).
   - B. Bundle the Tanzil Uthmani Arabic text in the app (licence allows verbatim redistribution with attribution) and license 2–4 translations directly. Zero runtime cost and fully offline; fewer translations.
2. **Radio streams** are third-party and unauthorised for redistribution as far as we can verify (see licensing). A station going down affects only radio; the app already falls back through 5 URLs.
3. **Location:** a 40-city list does not scale worldwide; users far from a listed city get times off by minutes to an hour. GPS/custom coordinates are needed before a worldwide launch.
4. **Notifications at scale** are on-device, so no push cost; reliability depends on OEM battery rules (documented in Settings).
5. **Support volume** grows with users; see cost projection.
