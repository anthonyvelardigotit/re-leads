# Swampscott buyer resource expansion — December 18, 2026

## Baseline and intent ownership

Audited main following merge of PR 24. 25 town-specific HTML pages already exist. Preserve the buyer agent as the canonical representation/conversion hub and the real estate page as the broad town service hub. No duplicate URLs or new single-purpose pages for titles already covered.

| Existing URL (without .html) | Owns search intent |
|---|---|
| swampscott-real-estate | broad buy/sell brokerage |
| swampscott-buyers-agent | hire a buyer representative |
| swampscott-homes-for-sale | availability and MLS search |
| swampscott-condos-for-sale | condo listings and purchase |
| swampscott-multifamily-homes | multifamily and duplex search |
| swampscott-waterfront-homes | coastal homes and waterfront purchase |
| swampscott-commuter-rail-homes | transit-oriented home search |
| swampscott-first-time-home-buyer | first purchase process |
| swampscott-housing-market | market context |
| swampscott-property-research | records, permits, zoning and flood map tools |
| swampscott-house-hacking | owner-occupied multifamily |
| swampscott-investment-property-analysis | investment underwriting |
| swampscott-downsizing | simultaneous sale/purchase transition |
| swampscott-home-valuation | seller property value |
| swampscott-pre-listing-repairs | seller prep |
| swampscott-selling-a-condo | seller condo transaction |
| swampscott-selling-tenant-occupied-property | occupied sale |
| swampscott-rent-or-sell | owner decision: retain as rental or sell, not renter-to-buyer |
| swampscott-rental-valuation | rent estimate |
| swampscott-property-management | full management |
| swampscott-property-management-fees | management cost |
| swampscott-tenant-placement | leasing |
| swampscott-absentee-landlords | remote owner |
| swampscott-lease-renewal | renewal |
| swampscott-rental-turnover | turnover |

Free GSC: Nov 18–Dec 15 page rows: property management 67 impressions, 2 clicks, avg 5.8; real estate 3 impressions, 0 clicks, avg 7; homes for sale 1 impression, avg 7; condos 1 impression, avg 18. Sep 15–Dec 15 query/page rows containing Swampscott: real estate agency in swampscott (2 impressions, avg 1), real estate swampscott (2, avg 4), swampscott ma real estate (3, avg 7), swampscott real estate (3, avg 7.7); all homepage, zero clicks. These are tiny historical samples, not verified current rankings. Query data may omit anonymized rows; do not infer missing URLs are unindexed. Newly merged buyer hub needs crawl time.

## New pages and differentiation

- moving-to-swampscott-ma: relocation decision, compare daily routes, coordinate visit; not a listing hub or standalone commuter page.
- swampscott-buyer-closing-costs: settlement cash estimator and transaction costs, not a generic monthly mortgage calculator.
- swampscott-home-inspection-guide: condition, licensed inspection and state protections, distinct from public-records page.
- swampscott-home-offer-guide: property-specific offer preparation and contingencies, distinct from general buyer agency services.
- swampscott-rent-vs-buy: prospective buyer monthly cash flow, not existing owner rent-or-sell decision; explicitly not a break-even analysis.

No invented market stats, listings, customer reviews or volume. Prioritize depth over more narrowly overlapping luxury/waterfront or first-time guide variations. Free public search surfaced Marc Fiore relocation guide and market report, Nancy Peterson town guide, Jenny Golic town guide, Jeffrey Bowen town guide and Linda Hayes local sponsored market commentary. Observed strategy: location-specific information, local expertise and direct consultation paths; no copying of language, visual assets or statistics. Public search retrieval order is not a verified Google SERP ranking.

Sources (also linked where relevant in the new guides): town assessing https://www.swampscottma.gov/1224/Assessing ; beaches https://www.swampscottma.gov/1394/Swampscott-Beaches ; master plan https://www.swampscottma.gov/planning-board/links/swampscott-2025-master-plan ; station https://massbytrain.com/stations/swampscott/ ; inspection https://www.mass.gov/info-details/residential-home-inspections ; inspector fact sheet https://www.mass.gov/info-details/home-inspectors-consumer-fact-sheet ; lead history https://www.mass.gov/info-details/find-your-homes-lead-history ; FEMA https://msc.fema.gov/portal/home ; CFPB https://www.consumerfinance.gov/owning-a-home/loan-estimate/ and https://www.consumerfinance.gov/owning-a-home/closing-disclosure/ . Relocation photo reuses existing attributed Wikimedia asset (Ethomsen, CC BY-SA 4.0), no competitor imagery.

Existing Web3Forms/GA4 pipeline reused with individual form_source and consent copy; calculators are local-only, no personal data or calculations transmitted. Existing forms and homepage untouched. Sitemaps updated and each new resource linked from multiple existing pages. Test mocked provider success/failure only; no live inquiry. Browser executable unavailable in execution host; responsive styles inspected statically, not rendered.

After approval and deployment: verify live URLs and sitemap, request indexing of buyer hub and highest priority new URLs if needed, then monitor GSC pages/query pairs and GA4 landing page generate_lead weekly (do not mistake low impression volume for rankings). Improve/merge pages only if evidence shows sustained competition for the same intent.
