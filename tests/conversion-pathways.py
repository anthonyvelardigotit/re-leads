"""Regression checks for buyer-intent and owner-review pathways.

Run with python3 tests/conversion-pathways.py. No requests or submissions.
"""
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class Page(HTMLParser):
    def __init__(self, slug):
        super().__init__(convert_charrefs=True)
        self.tags = []
        self.links = []
        self.current_link = None
        self.feed((ROOT / f"{slug}.html").read_text())
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.append((tag, attrs))
        if tag == "a":
            self.current_link = [attrs, ""]

    def handle_data(self, data):
        if self.current_link is not None:
            self.current_link[1] += data

    def handle_endtag(self, tag):
        if tag == "a" and self.current_link is not None:
            attrs, label = self.current_link
            self.links.append((attrs, " ".join(label.split())))
            self.current_link = None

    def has_link(self, href, label=None, css_class=None):
        return any(
            attrs.get("href") == href
            and (label is None or text == label)
            and (css_class is None or css_class in attrs.get("class", "").split())
            for attrs, text in self.links
        )

    def has_id(self, value):
        return any(attrs.get("id") == value for _, attrs in self.tags)


buyer_sources = {
    "swampscott-real-estate": "swampscott",
    "swampscott-homes-for-sale": "swampscott",
    "marblehead-real-estate": "marblehead",
    "marblehead-homes-for-sale": "marblehead",
    "marblehead-property-research": "marblehead",
    "north-shore-real-estate": "north-shore",
    "north-shore-first-time-homebuyer-guide": "north-shore",
    "multifamily-house-hacking-calculator": "north-shore",
}

for slug, market in buyer_sources.items():
    page = Page(slug)
    destination = f"/{market}-buyers-agent.html#buyer-start-title"
    assert page.has_link(destination), (slug, destination)
    if slug.endswith("homes-for-sale") or slug == "north-shore-first-time-homebuyer-guide":
        assert page.has_link(destination, css_class="btn-gold"), slug
        assert page.has_link("#contact"), (slug, "Existing inquiry route missing")
        assert page.has_id("contact"), slug
    print("PASS buyer intent route:", slug)

for market in set(buyer_sources.values()):
    page = Page(f"{market}-buyers-agent")
    assert page.has_id("buyer-start-title"), market
    assert page.has_id("buyer-consultation"), market
    for request in ("Consultation", "Personalized MLS search", "Specific listing review"):
        assert any(
            attrs.get("href") == "#buyer-consultation"
            and attrs.get("data-request-type") == request
            for attrs, _ in page.links
        ), (market, request)

owner_costs = {
    "marblehead": "marblehead-property-management-fees",
    "danvers": "massachusetts-property-management-costs",
    "nahant": "nahant-property-management-fees",
    "beverly": "massachusetts-property-management-costs",
    "salem": "salem-property-management-fees",
}
assert Page("about").has_id("support")
for market, fees in owner_costs.items():
    page = Page(f"{market}-property-management")
    assert page.has_link("#contact", "Request a Free Property Review", "btn-gold"), market
    assert page.has_id("contact"), market
    assert page.has_link("/free-rent-analysis.html", "Get a Free Rent Analysis"), market
    assert page.has_link(f"/{fees}.html"), market
    assert page.has_link("/about.html#support"), market
    assert any(
        tag == "form" and attrs.get("method", "").lower() == "post"
        and attrs.get("action") == "https://api.web3forms.com/submit"
        for tag, attrs in page.tags
    ), market
    assert any(
        tag == "input" and attrs.get("name") == "email" and "required" in attrs
        for tag, attrs in page.tags
    ), market
    print("PASS owner review, rent analysis, fee and team pathways:", market)
