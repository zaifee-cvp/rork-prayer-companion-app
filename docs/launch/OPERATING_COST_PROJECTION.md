# Operating cost projection at US$0.99/year

Not financial advice. Figures are estimates from published fee schedules (30 Nov 2026) and stated assumptions; check with an accountant before relying on them.

## Assumptions
- Price US$0.99/year everywhere (local prices will vary; many countries will be cheaper).
- 8% of the price is VAT/GST inside tax-inclusive storefronts (blended assumption). Apple and Google collect and remit these taxes in most countries; your proceeds are calculated after tax.
- Store fee 15% (Apple Small Business Program or year-2 rate; Google 10% service + 5% billing). 30% shown as the worst case requested.
- RevenueCat: free up to US$2,500 monthly tracked revenue, then 1% of all tracked revenue in that month (modelled on yearly gross / 12; launch months with clustered renewals could be higher).
- No servers today. Quran proxy (if adopted) US$0–40/month.
- Support: email only. 0.5% of payers write in once a year at ~US$2 per ticket if outsourced; free users add a similar volume.
- Fixed: Apple Developer US$99/year, Google Play US$25 one-off, domain/landing page on your existing Vercel Pro (no extra cost).

## Revenue and platform costs
| Paying subscribers | Gross | Tax inside price (8%) | Store fee 15% | RevenueCat | Net after store + RevenueCat (15%) | Store fee 30% | Net (30%) |
|---|---:|---:|---:|---:|---:|---:|---:|
| 10,000 | $9,900 | $792 | $1,366 | $0 | $7,742 | $2,732 | $6,376 |
| 50,000 | $49,500 | $3,960 | $6,831 | $495 | $38,214 | $13,662 | $31,383 |
| 100,000 | $99,000 | $7,920 | $13,662 | $990 | $76,428 | $27,324 | $62,766 |
| 250,000 | $247,500 | $19,800 | $34,155 | $2,475 | $191,070 | $68,310 | $156,915 |
| 500,000 | $495,000 | $39,600 | $68,310 | $4,950 | $382,140 | $136,620 | $313,830 |
| 1,000,000 | $990,000 | $79,200 | $136,620 | $9,900 | $764,280 | $273,240 | $627,660 |

Your brief's figure (US$990,000 less 15% = US$841,500) ignores sales tax inside the price and RevenueCat; with both, the 15% case is about **US$764,000**. RevenueCat starts charging at about 30,300 payers (US$30,000 gross a year).

## Other running costs (yearly)
| Item | 10k payers | 100k | 1M |
|---|---:|---:|---:|
| Hosting / database | $0 | $0 | $0 |
| Quran API | $0 (free API) | $0 | $0 |
| Quran proxy if adopted | $0–60 | $60–200 | $200–500 |
| Audio streaming | $0 (direct from broadcasters) | $0 | $0 |
| CDN / landing page | $0 | $0 | $0 |
| Monitoring (optional crash reporting) | $0 | $0–312 | $312+ |
| Customer support (est.) | $200 | $2,000 | $20,000 |
| Store memberships | $124 first year, $99 after | same | same |
| Maintenance (OS updates, SDK upgrades) | your time | your time | 1 part-time developer, est. $20,000+ |
| Income tax | depends on your company; not modelled | | |

## How many users you need
Conversion = share of active users who pay. Active users needed for each payer target:

| Target payers | 1% | 3% | 5% | 10% | 20% |
|---|---:|---:|---:|---:|---:|
| 10,000 | 1,000,000 | 333,333 | 200,000 | 100,000 | 50,000 |
| 50,000 | 5,000,000 | 1,666,667 | 1,000,000 | 500,000 | 250,000 |
| 100,000 | 10,000,000 | 3,333,333 | 2,000,000 | 1,000,000 | 500,000 |
| 250,000 | 25,000,000 | 8,333,333 | 5,000,000 | 2,500,000 | 1,250,000 |
| 500,000 | 50,000,000 | 16,666,667 | 10,000,000 | 5,000,000 | 2,500,000 |
| 1,000,000 | 100,000,000 | 33,333,333 | 20,000,000 | 10,000,000 | 5,000,000 |

Active users are not downloads: typically only a fraction of installs stay active after a month, so required downloads are higher again.

## Verdict
The app is profitable at any size because free users cost nothing to serve. The limit is reach, not cost: 1 million payers needs tens of millions of active users. Mosque screens (Jemaah App), Umrah agencies and community groups are the right first channels.
