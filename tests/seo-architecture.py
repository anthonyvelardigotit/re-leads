"""Regression checks for North Shore site architecture. Run from any directory:
    python3 tests/seo-architecture.py
No external requests, paid services, or form submissions.
"""
from collections import Counter, deque
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import json
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://avrealtymanagement.com/"
WEAK = (
    "beverly-real-estate", "danvers-real-estate", "peabody-real-estate",
    "beverly-property-management", "danvers-property-management",
    "peabody-property-management", "massachusetts-property-management-costs",
    "swampscott-downsizing", "swampscott-absentee-landlords",
    "marblehead-neck-homes", "marblehead-downsizing", "marblehead-absentee-landlords",
    "nahant-short-beach-homes", "nahant-oceanfront-homes",
    "salem-downtown-condos-for-sale", "salem-first-time-home-buyer",
    "salem-home-valuation", "salem-selling-a-historic-home", "salem-adu-planning",
)

def filename(url):
    return unquote(urlsplit(url).path.lstrip("/")) or "index.html"

class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.links, self.main_links, self.body_links = [], [], []
        self.canonical, self.ids, self.titles, self.jsonld = [], [], [], []
        self.in_main = False
        self.has_main = False
        self.excluded = Counter()
        self.in_title = False
        self.in_jsonld = False
        self.buffer = ""
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "main":
            self.in_main = self.has_main = True
        if tag in ("header", "nav", "footer"):
            self.excluded[tag] += 1
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "a" and a.get("href") is not None:
            self.links.append(a["href"])
            if self.in_main:
                self.main_links.append(a["href"])
            if not any(self.excluded.values()):
                self.body_links.append(a["href"])
        if tag == "link" and "canonical" in a.get("rel", "").split():
            self.canonical.append(a.get("href"))
        if tag == "title":
            self.in_title = True
            self.buffer = ""
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_jsonld = True
            self.buffer = ""

    def handle_data(self, data):
        if self.in_title or self.in_jsonld:
            self.buffer += data

    def handle_endtag(self, tag):
        if tag == "main":
            self.in_main = False
        if tag in ("header", "nav", "footer") and self.excluded[tag]:
            self.excluded[tag] -= 1
        if tag == "title" and self.in_title:
            self.titles.append(self.buffer.strip())
            self.in_title = False
        if tag == "script" and self.in_jsonld:
            self.jsonld.append(json.loads(self.buffer))
            self.in_jsonld = False

def destination(page_url, href):
    url = urlsplit(urljoin(page_url, href))
    if url.scheme not in ("http", "https") or url.netloc != urlsplit(BASE).netloc:
        return None
    return filename(url.geturl()), unquote(url.fragment)

urls = [el.text for el in ET.parse(ROOT / "sitemap.xml").iter() if el.tag.endswith("}loc")]
assert len(urls) == len(set(urls)), "Duplicate sitemap URL"
pages = {filename(url): Page((ROOT / filename(url)).read_text()) for url in urls}
assert len(pages) == len(urls), "Multiple sitemap URLs resolve to one file"
all_titles = []
graph, contextual = {}, {}
for url in urls:
    path = filename(url)
    page = pages[path]
    assert page.canonical == [url], (path, page.canonical, url)
    assert len(page.titles) == 1, (path, page.titles)
    all_titles.extend(page.titles)
    assert len(page.ids) == len(set(page.ids)), (path, "Duplicate id")
    graph[path], contextual[path] = set(), set()
    for href in page.links:
        result = destination(url, href)
        if result is None:
            continue
        target, fragment = result
        assert (ROOT / target).is_file(), (path, href, "Missing local destination")
        if target in pages:
            graph[path].add(target)
            if fragment:
                assert fragment in pages[target].ids, (path, href, "Missing fragment")
    for href in (page.main_links if page.has_main else page.body_links):
        result = destination(url, href)
        if result and result[0] in pages and result[0] != path:
            contextual[path].add(result[0])
assert len(all_titles) == len(set(all_titles)), "Duplicate page titles"
depth = {"index.html": 0}
queue = deque(depth)
while queue:
    source = queue.popleft()
    for target in graph[source]:
        if target not in depth:
            depth[target] = depth[source] + 1
            queue.append(target)
assert len(depth) == len(pages), ("Unreachable sitemap pages", set(pages) - set(depth))
assert max(depth.values()) <= 2, ("Sitemap depth exceeds two", depth)
for slug in WEAK:
    target = slug + ".html"
    assert target in pages, target
    sources = [p for p in contextual if target in contextual[p]]
    assert len(sources) >= 5, (target, sources)
    print("PASS contextual links:", target, len(sources))
print(f"PASS {len(pages)} sitemap pages: canonical tags, titles, JSON-LD, IDs, local links, fragments and crawl depth")
