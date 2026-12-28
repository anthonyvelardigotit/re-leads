# Sitewide mobile enhancement — December 28, 2026

Base main: `8d0378b9140a4cc0669ca8278443753d3a5beede` (merged conversion tracking).
No new pages, URLs, service areas, paid services, dependencies in the website, deployment, or analytics configuration.

## Source audit and changes

- All 127 sitemap URLs, plus the existing 404 and thank-you pages, already have responsive viewport tags. There are 21 combinations of page stylesheet/navigation/form configurations. 124 pages contain 127 forms; 112 pages have an existing mobile quick-contact bar (111 also contain a form).
- Preserve existing link destinations, form markup, IDs already in use, visible copy, metadata, JSON-LD, sitemap, analytics and buyer scripts. One stylesheet, appended after the template CSS, supplies mobile overrides. The legacy thank-you menu still obeys its own open/closed state.
- At 900px and below, standardize wrapping two-column navigation and 44px targets (one column for very narrow screens), allow long words/values to wrap, constrain grid items, improve field font size and height, and keep focus visible. At 600px and below, use single-column form grids, preserve scrolling space for fixed bars, and allow controls to wrap.
- On pages that already have a quick-contact bar and a form, hide the existing bar while a form is in view or focused on phones; restore it when leaving the form. IntersectionObserver runs only on phone widths; focus behavior works even without it. No interception or changes to form submission, calculator logic, or analytics.
- Preserve original desktop logo and coastal hero downloads. Use the existing assets' mobile derivatives via media-selected picture sources and the CSS hero variable. Desktop HTML metadata/Open Graph URLs remain untouched.
  - Original hero.jpg: 326,681 bytes (1800×1391); hero-mobile.webp: 93,556 bytes (1200×927).
  - Original logo.png: 152,281 bytes (2048×1638); logo-mobile.webp: 8,116 bytes (256×205, lossless encoding after downsampling).
  - 377,290 fewer bytes (78.8%) where both mobile images replace their originals, excluding other requests. Not a measured page-speed or Core Web Vitals improvement.
- Homepage video remains available above 900px; use the static coastal image up to 900px (previously up to 600px) and honor reduced-motion/data-saving settings. Existing desktop contact CTA and scroll effects are unchanged. The video poster is assigned only when loading video so the mobile page does not eagerly fetch the desktop image.
- Defer the existing large about-page portrait until it approaches the viewport. The original is still about 8 MB; a future optimized portrait asset would reduce those bytes. Calculator table wrappers receive distinct labels and keyboard access.

## Verification

- All 10 non-browser regression and mobile unit/static suites pass: 127 sitemap canonical/metadata/internal-link checks, existing conversion pathways, buyer resources, buyer form and analytics attribution mocks, homepage motion and floating CTA, buyer calculator and new mobile cases.
- Base-to-candidate comparison of 129 HTML pages confirms byte-identical form markup, existing anchor destinations, metadata, JSON-LD, visible body copy, existing external scripts, analytics.js, buyer-representation.js, calculator script and sitemap.xml. No real forms submitted.
- `node tests/mobile-enhancements.test.cjs` exercises shared asset routing and CTA hide/show, multiple forms, input focus, resizing, desktop and no-observer fallbacks.
- `node tests/mobile-layout.browser.cjs` is provided for 320, 390, 768 and 1440px checks across 18 pages (including all three buyer agent and five priority management pages). It uses a local server and blocks external requests. It could not run in this environment: Playwright is installed but the Chromium executable is missing. The existing browser suite also requires Chromium. Actual device layout, page speed and conversion timing require preview/device verification before merge; do not interpret the source or unit checks as visual browser verification.
