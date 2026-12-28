const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'analytics.js'), 'utf8');
const key = "av_pending_lead_v1";
const store = new Map();
const storage = {
  getItem: k => store.get(k) || null,
  setItem: (k, v) => store.set(k, v),
  removeItem: k => store.delete(k),
};

function setup(pathname, options = {}) {
  const host = options.host || "avrealtymanagement.com";
  const location = new URL("https://" + host + pathname);
  const listeners = {};
  const scripts = [];
  const window = {
    location,
    sessionStorage: options.storage || storage,
    crypto: {getRandomValues(array) {array.fill(options.randomByte || 13); return array;}},
    history: {state: null, replaceState(_state, _title, href) {window.cleaned = href;}},
  };
  const document = {
    createElement: tag => { assert.equal(tag, "script"); return {}; },
    head: {appendChild: script => scripts.push(script)},
    addEventListener: (name, fn) => listeners[name] = fn,
  };
  vm.runInNewContext(source, {window, document, URL, Uint8Array, Set, Date, Array});
  const events = name => window.dataLayer.filter(a => a[0] === "event" && a[1] === name);
  const click = (href, hasBuyerAction = false) => listeners.click({
    target: {closest: () => ({getAttribute: () => href, hasAttribute: () => hasBuyerAction})},
  });
  function submit(choice = {}, {prevented = false, buyer = false, action = "https://api.web3forms.com/submit"} = {}) {
    const redirect = {value: "https://avrealtymanagement.com/thankyou.html"};
    const form = {
      tagName: "FORM", method: "post", getAttribute: () => action,
      hasAttribute: name => buyer && name === "data-buyer-form",
      elements: {namedItem: name => name === "redirect" ? redirect :
        choice[name] ? {tagName: "SELECT", value: choice[name]} : null},
    };
    listeners.submit({target: form, defaultPrevented: prevented});
    return redirect.value;
  }
  return {window, listeners, scripts, events, click, submit};
}

const preview = setup("/", {host: "deploy-preview-29--example.netlify.app"});
assert.equal(preview.scripts.length, 0);
preview.window.gtag("event", "generate_lead");
assert.equal(preview.window.dataLayer.length, 0);

// GA loads only once and ordinary page views don't create leads.
const home = setup("/");
assert.equal(home.scripts.length, 1);
assert.equal(home.scripts[0].src, "https://www.googletagmanager.com/gtag/js?id=G-4F3M6JQ60E");
assert.equal(home.window.dataLayer.filter(a => a[0] === "config").length, 1);
assert.equal(home.events("generate_lead").length, 0);
home.click("tel:+19782773435");
home.click("mailto:test@example.com");
home.click("sms:+19782773435");
home.click("https://idx.mlspin.com/MLS.IDX/Search?AgentId=abc");
home.click("/marblehead-buyers-agent.html#buyer-start-title");
home.click("/north-shore-property-management.html");
home.click("/free-rent-analysis.html");
home.click("#contact");
for (const event of ["phone_click","email_click","sms_click","mls_search_click","buyer_cta_click",
  "management_cta_click","rent_analysis_cta_click","contact_cta_click"]) assert.equal(home.events(event).length, 1, event);
assert(!JSON.stringify(home.window.dataLayer).includes("test@example.com"));
const successRedirect = home.submit({service: "Property Management"});
assert.equal(home.events("lead_form_submit_attempt").length, 1);
assert.equal(home.events("generate_lead").length, 0);
assert.match(successRedirect, /thankyou\.html\?av_lead_token=[a-f0-9]{32}$/);
assert.equal(JSON.parse(store.get(key)).lead_type, "property_management");

// Direct entry or mismatched token does not consume the pending lead.
assert.equal(setup("/thankyou.html").events("generate_lead").length, 0);
assert.equal(setup("/thankyou.html?av_lead_token=wrong").events("generate_lead").length, 0);
assert(store.has(key));
const success = setup(new URL(successRedirect).pathname + new URL(successRedirect).search);
assert.equal(success.events("generate_lead").length, 1);
const params = success.events("generate_lead")[0][2];
assert.equal(params.lead_type, "property_management");
assert.equal(params.form_source, "home");
assert.equal(params.market, "unspecified");
assert.equal(success.window.cleaned, "https://avrealtymanagement.com/thankyou.html");
assert(!JSON.stringify(success.window.dataLayer).includes("av_lead_token"));
assert(!store.has(key));
assert.equal(setup("/thankyou.html").events("generate_lead").length, 0);
assert.equal(setup(new URL(successRedirect).pathname + new URL(successRedirect).search).events("generate_lead").length, 0);

// Second successful inquiry in the same tab is not suppressed by session-wide dedupe.
const danvers = setup("/danvers-property-management.html", {randomByte: 9});
const next = danvers.submit({service_interest: "Rent analysis"});
const result = setup(new URL(next).pathname + new URL(next).search);
assert.equal(result.events("generate_lead").length, 1);
assert.equal(result.events("generate_lead")[0][2].form_source, "danvers-property-management");
assert.equal(result.events("generate_lead")[0][2].market, "danvers");
assert.equal(result.events("generate_lead")[0][2].lead_type, "rent_analysis");

// Real estate intent comes from allowlisted choices; arbitrary input is ignored.
const re = setup("/marblehead-real-estate.html");
re.submit({goal: "Buy a home in Marblehead"});
assert.equal(JSON.parse(store.get(key)).lead_type, "buyer_representation");
re.submit({goal: "Sell a Marblehead property"});
assert.equal(JSON.parse(store.get(key)).lead_type, "seller_representation");
re.submit({goal: "My private address or name"});
assert.equal(JSON.parse(store.get(key)).lead_type, "real_estate_inquiry");
assert(!String(store.get(key)).includes("private address"));
const pending = JSON.parse(store.get(key));
pending.at = Date.now() - 31 * 60 * 1000;
store.set(key, JSON.stringify(pending));
assert.equal(setup("/thankyou.html?av_lead_token=" + pending.token).events("generate_lead").length, 0);

// Invalid/non-lead/default-prevented submissions aren't counted or modified.
const buyer = setup("/swampscott-buyers-agent.html");
const original = buyer.submit({}, {buyer: true, prevented: true});
assert.equal(original, "https://avrealtymanagement.com/thankyou.html");
assert.equal(buyer.events("lead_form_submit_attempt").length, 0);
buyer.submit({}, {action: "/calculator"});
assert.equal(buyer.events("lead_form_submit_attempt").length, 0);
buyer.window.avAnalytics.track("generate_lead", {lead_type: "buyer_representation", buyer_market: "swampscott"});
assert.equal(buyer.events("generate_lead")[0][2].form_source, "swampscott-buyers-agent");
assert.equal(buyer.events("generate_lead")[0][2].market, "swampscott");
assert.equal(setup("/thankyou.html?buyer_confirmation=1").events("generate_lead").length, 0);

// Native form submission remains functional even when storage is unavailable.
const blocked = setup("/free-rent-analysis.html", {storage: {setItem() { throw Error("blocked"); }}});
assert.equal(blocked.submit(), "https://avrealtymanagement.com/thankyou.html");
assert.equal(blocked.events("generate_lead").length, 0);

const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname.slice(1) || "index.html");
for (const file of [...pages, "thankyou.html"]) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  assert.equal((html.match(/<script defer src="\/analytics\.js"><\/script>/g) || []).length, 1, file);
  assert(!html.includes("googletagmanager.com/gtag/js"), file);
}
assert.equal(pages.length, 127);
console.log("PASS production-only GA, 127 sitemap tags, lead confirmation and deduplication, buyer AJAX, service attribution, CTA events and storage fallback.");
