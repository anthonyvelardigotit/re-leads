# GA4 conversion tracking

## Deployment behavior

All public pages use `/analytics.js` with the existing measurement ID
`G-4F3M6JQ60E`. Only avrealtymanagement.com and www.avrealtymanagement.com
load the Google tag. Preview and local hosts receive an inert gtag shim.
Historical preview data is not deleted. Use the live hostname in reports
when comparing historical page performance.

The eight dedicated buyer forms still submit through their existing AJAX
handler and record a lead only when Web3Forms returns a successful response.
Other Web3Forms forms keep normal browser submission and all existing fields.
A valid native submit writes a short-lived, random confirmation token and
adds it to the existing success redirect. A matching thank-you arrival in
the same browser tab consumes the pending record once. A direct thank-you
visit, mismatched or expired token, reload, or buyer AJAX redirect does not
count. This is a correlated browser-side success redirect, not independent
server-side verification. If JavaScript, storage or crypto is unavailable,
the original native form remains functional, but the lead may be unmeasured.

All lead events use `generate_lead` (already a GA4 key event).
No other action should be marked as a key event merely because it is a click.
The event has fixed, non-PII parameters:
- `lead_type`: buyer_representation, seller_representation, property_management,
  rent_analysis, tenant_placement, home_valuation, investment_inquiry,
  owner_consultation, rental_inquiry, real_estate_inquiry, or general_inquiry.
- `form_source`: normalized existing page slug (home for the homepage).
- `market`: inferred from the existing page slug, or unspecified.
- `cta_type`: fixed category of click when relevant.
- `buyer_market`: retained on existing buyer-specific events.

Diagnostic events: `lead_form_submit_attempt`, `buyer_form_submit_attempt`,
`buyer_cta_click`, `management_cta_click`, `rent_analysis_cta_click`,
`contact_cta_click`, `phone_click`, `email_click`, `sms_click`,
`mls_search_click`; existing calculator events remain unchanged.
These do not signify verified leads.

## GA4 property setup (manual, after deploying)

1. Confirm existing `generate_lead` stays marked as a key event. Do not
   mark the click or submit-attempt events as key events.
2. In Admin, under Data display > Custom definitions, create event-scoped
   custom dimensions for the following exact event parameter names:
   - Lead type — `lead_type`
   - Form source — `form_source`
   - Market — `market`
   - CTA type — `cta_type`
3. Use Realtime / DebugView to verify events once production is deployed.
   A genuine submission (performed only with owner approval) should
   appear once in the provider inbox and once as a GA4 lead; a failed
   submission or direct thank-you visit should not be a key event.
4. Build an Exploration showing event count and key events by Lead type,
   Form source and Market. Allow time for reporting data to populate.
   Custom definitions do not retroactively categorize historical events.
5. Consider using a test property or debug mode for future testing. Do not
   remove production traffic using broad IP filters without validation.

## Local regression tests

Run `node tests/analytics.test.cjs`, `node tests/buyer-tracking.test.cjs`,
`node tests/buyer-pathways.test.cjs` and `python3 tests/seo-architecture.py`.
All tests use mocks or static markup; none sends actual form submissions,
Google events, or modifies the GA4 property.
