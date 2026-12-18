# Buyer-intent SEO audit — December 18, 2026

## Verdict
Create a dedicated buyer-representation destination for each of Swampscott, Marblehead and the North Shore. The current sitemap has general buy/sell hubs and many property-search and educational guides, but no destination explicitly dedicated to hiring a buyer's agent. The observed buyer-intent query footprint is minimal.

## Evidence and limitations
* Google Search Console, property sc-domain:avrealtymanagement.com, Nov 18–Dec 15 2026, query/page breakdown (free): "real estate swampscott" — average position 4, two impressions, zero clicks, homepage; "best real estate brokerage north shore ma" — average position 29, one impression, zero clicks, homepage. No Marblehead buyer-intent query reported. None of the six exact target queries below appeared in the returned town-specific rows. Search Console may omit low-volume queries; average positions are not live rankings.
* Six independent public web searches performed Dec 18, 2026; AV Realty was not among the six returned results for each. This is a web retrieval sample, not a controlled Google SERP or Google Maps ranking. Exact rank and keyword volumes are unverified; paid rank/volume/local-grid tools deliberately omitted to honor zero extra cost.

| Search | Examples from returned results | AV Realty |
|---|---|---|
| Swampscott MA real estate agent | Jack Conway, Beth Jacobs, Paula DAngelo-Pickett | Not returned |
| Swampscott MA buyer's agent | Sofia Bikos, Maureen Ames, Jack Conway | Not returned |
| Marblehead MA real estate agent | Lynda Murray, Liz Walters, Jack Attridge | Not returned |
| Marblehead MA buyer's agent | Stephanie Moio, Linda Hayes, Jack Attridge | Not returned |
| North Shore MA real estate agent | MerryFox, Turcotte Homes, Nancy Peterson | Not returned |
| North Shore MA buyer's agent | Paul DiPietro, Buyers Brokers Only, Sullivan Team | Not returned |

## Competitor findings
- [Jack Conway Swampscott](https://www.jackconway.com/office-swampscott): local office page, housing types and agent visibility. AV should make the connection between town knowledge and an identifiable broker explicit.
- [Sofia Bikos](https://www.compass.com/agents/sofia-bikos/): named agent, local ties, buyer and seller specialty. AV should lead with Anthony, not an anonymous brand.
- [Linda Hayes](https://www.realtor.com/realestateagents/5673bede0fa417010071c0af): visible transaction history and reviews. AV should request genuine buyer reviews and add authorized case studies when available; no fabricated proof.
- [MerryFox buyer services](https://merryfoxrealty.com/buyers/): regional purchase-specific page covering multiple property types. AV should make the purchase process and precise next action easier to find.
- [Buyers Brokers Only](https://www.buyersbrokersonly.com/rosa): explicit buyer-focused positioning. AV is not an exclusive buyer-only brokerage, so distinguish it through broker-led ownership and property-management experience, not unsupported exclusivity.

## Intent map and implementation
| Existing or new URL | Primary job | Decision |
|---|---|---|
| swampscott-real-estate.html, marblehead-real-estate.html, north-shore-real-estate.html | General buy/sell/invest brokerage | Keep broad titles, content, forms and MLS links; add prominent buyer links |
| swampscott-buyers-agent.html | Hire a Swampscott buyer's agent | New, commute/condo/coastal ownership and personalized intake |
| marblehead-buyers-agent.html | Hire a Marblehead buyer's agent | New, historic-home/harbor/parking/insurance questions |
| north-shore-buyers-agent.html | Hire a regional buyer's agent | New, cross-town comparison, first home and multifamily considerations |
| swampscott-homes-for-sale.html, marblehead-homes-for-sale.html and condo/neighborhood guides | Find/compare homes | Keep existing scope and add contextual representation links |
| swampscott-first-time-home-buyer.html, north-shore-first-time-homebuyer-guide.html | Educational first-time purchase | Keep distinct guide scope; link to representation |
| north-shore-multifamily-real-estate.html | Evaluate investment purchase/sale | Keep distinct scope; link to regional representation |
| about.html | Broker identity | Link to buyer service from Anthony's profile |

No duplicate buyer-specific URLs exist in the reviewed sitemap; all three new URLs are self-canonical, in the sitemap, and have unique title, description, service and breadcrumb data. Distinct intent and linking reduce overlap risk; monitor actual query/page associations rather than assume cannibalization. Existing home-search destinations remain listing-focused; none are replaced or redirected. No homepage edits.

## Conversion and measurement
Existing Web3Forms action and account reused. New intake captures timing, price range, property type and preferences; required email/name; no sensitive financial information requested. JS emits buyer_cta_click, buyer_form_submit_attempt and generate_lead on positive provider confirmation with buyer_market and lead_type only (no submitted personal data). Native form fallback remains; shared thank-you counts as before for native forms and does not duplicate confirmed AJAX conversion. Register buyer_market/lead_type as GA4 event-scoped custom dimensions if desired. Existing MLS IDX opens in a separate tab; no invented live listings. Reused original broker headshot as compressed WebP; no fabricated testimonials, rankings, or sales claims.

## Validation and next steps
Static HTML, structured data JSON, canonical URLs, local links, unique sitemap and required fields checked. JS syntax and mocked success/failure conversion tests passed. Playwright browser test included; local Chromium executable could not launch (missing browser binary), so visual rendering and actual provider delivery remain unverified. Run browser test using an available Chromium executable (CHROMIUM_PATH) and submit one authorized live test only after deployment. No production deployment, real email submissions, paid tools or credit purchases.

After approval/merge: inspect and request indexing for the three new URLs; monitor query/page impressions and click-through weekly. Track organic generate_lead and reconcile with actual inquiries. Request honest buyer reviews from prior clients, add a verified anonymized buyer case study with consent, and maintain accurate Google Business Profile real estate services. Search rankings vary by location, personalization and time; no top-three or first-place guarantee.
