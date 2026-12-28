(() => {
  "use strict";

  // Only the public production site sends data to the GA4 property.
  // Keep a harmless gtag shim on previews for legacy calculator/buyer handlers.
  const production = ["avrealtymanagement.com", "www.avrealtymanagement.com"].includes(window.location.hostname);
  window.dataLayer = window.dataLayer || [];
  window.gtag = production
    ? function () { window.dataLayer.push(arguments); }
    : function () {};
  if (!production) return;

  const measurementId = "G-4F3M6JQ60E";
  const pendingKey = "av_pending_lead_v1";
  const tokenParam = "av_lead_token";
  const confirmationLifetime = 30 * 60 * 1000;
  const provider = "https://api.web3forms.com/submit";
  const confirmationUrl = "https://avrealtymanagement.com/thankyou.html";
  const pageTypes = {
  "home": "general_inquiry",
  "about": "general_inquiry",
  "north-shore-real-estate": "real_estate_inquiry",
  "swampscott-real-estate": "real_estate_inquiry",
  "marblehead-real-estate": "real_estate_inquiry",
  "salem-real-estate": "real_estate_inquiry",
  "nahant-real-estate": "real_estate_inquiry",
  "beverly-real-estate": "real_estate_inquiry",
  "danvers-real-estate": "real_estate_inquiry",
  "peabody-real-estate": "real_estate_inquiry",
  "north-shore-multifamily-real-estate": "investment_inquiry",
  "north-shore-real-estate-es": "real_estate_inquiry",
  "north-shore-property-management": "property_management",
  "swampscott-property-management": "property_management",
  "marblehead-property-management": "property_management",
  "salem-property-management": "property_management",
  "nahant-property-management": "property_management",
  "beverly-property-management": "property_management",
  "danvers-property-management": "property_management",
  "peabody-property-management": "property_management",
  "absentee-landlord-property-management": "property_management",
  "north-shore-tenant-placement": "tenant_placement",
  "home-watch-nahant": "property_management",
  "north-shore-home-selling-guide": "seller_representation",
  "north-shore-first-time-homebuyer-guide": "buyer_representation",
  "massachusetts-property-management-costs": "property_management",
  "rental-property-calculator": "investment_inquiry",
  "free-rent-analysis": "rent_analysis",
  "calculator": "buyer_representation",
  "north-shore-ma-apartments": "rental_inquiry",
  "rent-or-sell-north-shore": "owner_consultation",
  "seller-net-proceeds-calculator": "seller_representation",
  "multifamily-house-hacking-calculator": "investment_inquiry",
  "rent-or-sell-calculator": "owner_consultation",
  "property-management-fee-calculator": "property_management",
  "massachusetts-landlord-resource-center": "property_management",
  "resources": "general_inquiry",
  "market-reports": "general_inquiry",
  "swampscott-homes-for-sale": "buyer_representation",
  "swampscott-condos-for-sale": "buyer_representation",
  "swampscott-multifamily-homes": "investment_inquiry",
  "swampscott-home-valuation": "home_valuation",
  "swampscott-rental-valuation": "rent_analysis",
  "swampscott-tenant-placement": "tenant_placement",
  "swampscott-housing-market": "real_estate_inquiry",
  "swampscott-property-research": "real_estate_inquiry",
  "nahant-homes-for-sale": "buyer_representation",
  "nahant-condos-for-sale": "buyer_representation",
  "nahant-multifamily-homes": "investment_inquiry",
  "nahant-home-valuation": "home_valuation",
  "nahant-rental-valuation": "rent_analysis",
  "nahant-tenant-placement": "tenant_placement",
  "nahant-housing-market": "real_estate_inquiry",
  "nahant-property-research": "real_estate_inquiry",
  "marblehead-homes-for-sale": "buyer_representation",
  "marblehead-condos-for-sale": "buyer_representation",
  "marblehead-multifamily-homes": "investment_inquiry",
  "marblehead-home-valuation": "home_valuation",
  "marblehead-rental-valuation": "rent_analysis",
  "marblehead-tenant-placement": "tenant_placement",
  "marblehead-housing-market": "real_estate_inquiry",
  "marblehead-property-research": "real_estate_inquiry",
  "swampscott-waterfront-homes": "buyer_representation",
  "swampscott-commuter-rail-homes": "buyer_representation",
  "swampscott-first-time-home-buyer": "buyer_representation",
  "swampscott-downsizing": "real_estate_inquiry",
  "swampscott-selling-a-condo": "seller_representation",
  "swampscott-selling-tenant-occupied-property": "seller_representation",
  "swampscott-pre-listing-repairs": "seller_representation",
  "swampscott-rent-or-sell": "owner_consultation",
  "swampscott-house-hacking": "investment_inquiry",
  "swampscott-investment-property-analysis": "investment_inquiry",
  "swampscott-property-management-fees": "property_management",
  "swampscott-absentee-landlords": "property_management",
  "swampscott-rental-turnover": "property_management",
  "swampscott-lease-renewal": "property_management",
  "marblehead-neck-homes": "buyer_representation",
  "marblehead-old-town-homes": "buyer_representation",
  "marblehead-devereux-beach-homes": "buyer_representation",
  "marblehead-downsizing": "real_estate_inquiry",
  "marblehead-selling-a-historic-home": "seller_representation",
  "marblehead-selling-a-condo": "seller_representation",
  "marblehead-selling-an-inherited-home": "seller_representation",
  "marblehead-rent-or-sell": "owner_consultation",
  "marblehead-two-family-owner-occupancy": "investment_inquiry",
  "marblehead-investment-property-analysis": "investment_inquiry",
  "marblehead-property-management-fees": "property_management",
  "marblehead-absentee-landlords": "property_management",
  "marblehead-furnished-winter-rentals": "rental_inquiry",
  "marblehead-lease-renewal": "property_management",
  "little-nahant-homes": "buyer_representation",
  "nahant-short-beach-homes": "buyer_representation",
  "nahant-oceanfront-homes": "buyer_representation",
  "nahant-first-time-home-buyer": "buyer_representation",
  "nahant-selling-an-ocean-view-home": "seller_representation",
  "nahant-selling-an-inherited-home": "seller_representation",
  "nahant-pre-listing-repairs": "seller_representation",
  "nahant-rent-or-sell": "owner_consultation",
  "nahant-two-family-owner-occupancy": "investment_inquiry",
  "nahant-investment-property-analysis": "investment_inquiry",
  "nahant-property-management-fees": "property_management",
  "nahant-absentee-landlords": "property_management",
  "nahant-furnished-winter-rentals": "rental_inquiry",
  "nahant-rental-vacancy-cost": "property_management",
  "salem-homes-for-sale": "buyer_representation",
  "salem-downtown-condos-for-sale": "buyer_representation",
  "salem-multifamily-homes": "investment_inquiry",
  "salem-first-time-home-buyer": "buyer_representation",
  "salem-home-valuation": "home_valuation",
  "salem-selling-a-historic-home": "seller_representation",
  "salem-selling-tenant-occupied-property": "seller_representation",
  "salem-house-hacking": "investment_inquiry",
  "salem-adu-planning": "investment_inquiry",
  "salem-investment-property-analysis": "investment_inquiry",
  "salem-rental-valuation": "rent_analysis",
  "salem-tenant-placement": "tenant_placement",
  "salem-property-management-fees": "property_management",
  "salem-absentee-landlords": "property_management",
  "salem-rental-inspection-turnover": "property_management",
  "swampscott-buyers-agent": "buyer_representation",
  "marblehead-buyers-agent": "buyer_representation",
  "north-shore-buyers-agent": "buyer_representation",
  "moving-to-swampscott-ma": "buyer_representation",
  "swampscott-buyer-closing-costs": "buyer_representation",
  "swampscott-home-inspection-guide": "buyer_representation",
  "swampscott-home-offer-guide": "buyer_representation",
  "swampscott-rent-vs-buy": "buyer_representation",
  "thankyou": "general_inquiry"
};
  const knownTypes = new Set(Object.values(pageTypes));
  const markets = ["swampscott", "marblehead", "nahant", "salem", "danvers", "beverly", "peabody", "north-shore"];
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const slug = pathname => {
    const value = pathname.replace(/^\/+|\/+$/g, "").replace(/\.html$/, "") || "home";
    return own(pageTypes, value) ? value : "other";
  };
  const page = slug(window.location.pathname);
  const marketOf = source => markets.find(market => source === market || source.startsWith(market + "-")) || "unspecified";
  const details = source => ({
    form_source: source,
    market: marketOf(source),
    lead_type: pageTypes[source] || "general_inquiry",
  });

  // Use only fixed select choices, never names, contact details, addresses,
  // free-text messages, financial values, URLs or the raw submitted payload.
  const intent = {
    "buying a home": "buyer_representation", "buy a home": "buyer_representation",
    "buy my first home": "buyer_representation", "comprar mi primera casa": "buyer_representation",
    "comprar otra vivienda": "buyer_representation",
    "selling a home": "seller_representation", "sell a property": "seller_representation",
    "vender mi casa": "seller_representation",
    "property management": "property_management", "full-service management": "property_management",
    "general property management consultation": "property_management",
    "maintenance": "property_management", "management transition": "property_management",
    "transition away from self-management": "property_management",
    "remote or inherited ownership": "property_management", "inherited or remote ownership": "property_management",
    "moving away / remote ownership": "property_management", "inherited property": "property_management",
    "tenant placement": "tenant_placement", "tenant placement / leasing": "tenant_placement",
    "leasing / tenant placement": "tenant_placement", "rent analysis": "rent_analysis",
    "rental analysis / rent positioning": "rent_analysis", "request a free rent analysis": "rent_analysis",
    "finding a rental": "rental_inquiry", "multifamily investing": "investment_inquiry",
    "buy an investment property": "investment_inquiry", "sell an investment property": "investment_inquiry",
    "evaluate a multifamily property": "investment_inquiry", "buy a multifamily or investment property": "investment_inquiry",
    "buy an investment or rental property": "investment_inquiry",
    "comprar una propiedad de inversión": "investment_inquiry", "comprar una propiedad multifamiliar": "investment_inquiry",
    "vender una propiedad de inversión": "investment_inquiry",
    "decide whether to sell or rent my property": "owner_consultation",
    "compare selling versus renting": "owner_consultation", "comparar vender con alquilar": "owner_consultation",
  };
  // Exact, existing choices on the local real estate hubs.
  for (const town of ["Swampscott", "Marblehead", "Nahant", "Salem", "Beverly", "Danvers", "Peabody", "North Shore"]) {
    intent[("Buy a home in " + town).toLowerCase()] = "buyer_representation";
    intent[("Buy a home or condo in " + town).toLowerCase()] = "buyer_representation";
    intent[("Sell a " + town + " property").toLowerCase()] = "seller_representation";
    intent[("Relocate to " + town + " / North Shore").toLowerCase()] = "buyer_representation";
  }
  function formDetails(form) {
    const info = details(page);
    if (form.hasAttribute("data-buyer-form")) {
      info.lead_type = "buyer_representation";
      return info;
    }
    for (const field of ["service", "service_interest", "primary_goal", "interest", "goal"]) {
      const select = form.elements.namedItem(field);
      if (select && select.tagName === "SELECT") {
        const value = select.value.trim().toLowerCase();
        if (own(intent, value)) {
          info.lead_type = intent[value];
          break;
        }
      }
    }
    return info;
  }

  // Fixed parameter values only; callers cannot attach arbitrary form content.
  const ctaTypes = new Set(["call", "email", "sms", "mls", "personalized_search", "listing_review", "consultation", "buyer_agent", "management", "rent_analysis", "contact"]);
  function track(event, extra = {}) {
    const source = own(pageTypes, extra.form_source) ? extra.form_source : page;
    const params = details(source);
    if (knownTypes.has(extra.lead_type)) params.lead_type = extra.lead_type;
    if (ctaTypes.has(extra.cta_type)) params.cta_type = extra.cta_type;
    if (markets.includes(extra.buyer_market)) params.buyer_market = extra.buyer_market;
    try { window.gtag("event", event, params); } catch (_) { /* Tracking must never interrupt the site. */ }
  }
  window.avAnalytics = { track };

  // Native Web3Forms delivery stays unchanged. Add an opaque, per-attempt
  // confirmation token to the existing success redirect; a direct visit to
  // thankyou.html, reload, or stale token cannot produce a conversion.
  let confirmed;
  let cleanPageLocation;
  if (page === "thankyou") {
    const url = new URL(window.location.href);
    const token = url.searchParams.get(tokenParam);
    if (token !== null) {
      try {
        const pending = JSON.parse(window.sessionStorage.getItem(pendingKey) || "null");
        if (pending && /^[a-f0-9]{32}$/.test(token) && token === pending.token && Date.now() - pending.at >= 0 &&
            Date.now() - pending.at <= confirmationLifetime &&
            own(pageTypes, pending.form_source) && knownTypes.has(pending.lead_type)) {
          window.sessionStorage.removeItem(pendingKey);
          confirmed = pending;
        }
      } catch (_) { /* No storage or mismatched confirmation: do not count. */ }
      url.searchParams.delete(tokenParam);
      cleanPageLocation = url.href;
      // Do not send the opaque token in the GA4 page location.
      try { window.history.replaceState(window.history.state, "", url.href); } catch (_) {}
    }
  }

  window.gtag("js", new Date());
  if (cleanPageLocation) window.gtag("config", measurementId, {page_location: cleanPageLocation});
  else window.gtag("config", measurementId);
  const loader = document.createElement("script");
  loader.async = true;
  loader.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
  document.head.appendChild(loader);
  if (confirmed) track("generate_lead", confirmed);

  function randomToken() {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  document.addEventListener("submit", event => {
    const form = event.target;
    // The buyer AJAX path already prevents its native submit and records its
    // confirmed Web3Forms response. Other (non-lead) calculator forms are ignored.
    if (event.defaultPrevented || form.tagName !== "FORM" ||
        form.getAttribute("action") !== provider || form.method.toLowerCase() !== "post") return;
    const info = formDetails(form);
    track("lead_form_submit_attempt", info);
    const redirect = form.elements.namedItem("redirect");
    if (!redirect || !redirect.value.startsWith(confirmationUrl)) return;
    // Always reset any previous attempt first, ensuring the normal native
    // success redirect still works if storage/crypto is unavailable.
    redirect.value = confirmationUrl;
    try {
      const token = randomToken();
      window.sessionStorage.setItem(pendingKey, JSON.stringify({...info, token, at: Date.now()}));
      redirect.value = confirmationUrl + "?" + tokenParam + "=" + token;
    } catch (_) { /* Leave the normal redirect and delivery intact. */ }
  });

  document.addEventListener("click", event => {
    const link = event.target?.closest && event.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (/^tel:/i.test(href)) return track("phone_click", {cta_type: "call"});
    if (/^mailto:/i.test(href)) return track("email_click", {cta_type: "email"});
    if (/^sms:/i.test(href)) return track("sms_click", {cta_type: "sms"});
    let url;
    try { url = new URL(href, window.location.href); } catch (_) { return; }
    if (url.hostname === "idx.mlspin.com") return track("mls_search_click", {cta_type: "mls"});
    if (url.origin !== window.location.origin) return;
    const destination = slug(url.pathname);
    const type = pageTypes[destination];
    // Dedicated buyer controls already record the buyer CTA event themselves.
    if (link.hasAttribute("data-buyer-action")) return;
    if (destination === "free-rent-analysis") return track("rent_analysis_cta_click", {cta_type: "rent_analysis", lead_type: "rent_analysis"});
    if (destination.endsWith("-buyers-agent")) return track("buyer_cta_click", {cta_type: "buyer_agent", lead_type: "buyer_representation"});
    if (destination !== page && (type === "property_management" || type === "tenant_placement")) {
      return track("management_cta_click", {cta_type: "management", lead_type: type});
    }
    if (destination === page && ["#contact", "#consultation", "#buyer-consultation", "#support-contact"].includes(url.hash)) {
      if (["property_management", "tenant_placement", "rent_analysis"].includes(pageTypes[page])) {
        return track("management_cta_click", {cta_type: "consultation"});
      }
      if (pageTypes[page] === "buyer_representation") return track("buyer_cta_click", {cta_type: "consultation"});
      return track("contact_cta_click", {cta_type: "contact"});
    }
  });
})();
