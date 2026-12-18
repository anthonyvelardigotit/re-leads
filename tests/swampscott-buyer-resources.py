from html.parser import HTMLParser
from pathlib import Path
import json, re, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent
slugs=['moving-to-swampscott-ma','swampscott-buyer-closing-costs','swampscott-home-inspection-guide','swampscott-home-offer-guide','swampscott-rent-vs-buy']
base='https://avrealtymanagement.com/'
class Page(HTMLParser):
 def __init__(self,s):
  super().__init__(); self.tags=[];self.feed(s)
 def handle_starttag(self,tag,attrs): self.tags.append((tag,dict(attrs)))
sitemap=[el.text for el in ET.parse(root/'sitemap.xml').getroot().iter() if el.tag.endswith('}loc')]
assert len(sitemap)==len(set(sitemap))
titles=set(); descriptions=set()
for slug in slugs:
 s=(root/(slug+'.html')).read_text(); url=base+slug+'.html'; p=Page(s)
 assert sitemap.count(url)==1
 assert sum(t=='h1' for t,a in p.tags)==1
 canonical=[a['href'] for t,a in p.tags if t=='link' and a.get('rel')=='canonical']; assert canonical==[url]
 title=re.search('<title>(.*?)</title>',s)[1]; assert title not in titles;titles.add(title)
 desc=[a['content'] for t,a in p.tags if t=='meta' and a.get('name')=='description'];assert len(desc)==1 and desc[0] not in descriptions;descriptions.add(desc[0])
 schema=json.loads(re.search('<script type="application/ld\\+json">(.*?)</script>',s,re.S)[1]);assert schema['@graph'][0]['url']==url
 ids=[a['id'] for t,a in p.tags if 'id' in a];assert len(ids)==len(set(ids))
 for t,a in p.tags:
  href=a.get('href','') or a.get('src','')
  if href.startswith('/') and not href.startswith('//'):
   rel=href.split('#')[0].split('?')[0].strip('/');assert (root/(rel or 'index.html')).exists(),href
  if href.startswith('#'):assert href[1:] in ids,href
 forms=[a for t,a in p.tags if t=='form' and 'data-buyer-form' in a]; assert len(forms)==1 and forms[0]['action']=='https://api.web3forms.com/submit'
 assert any(t=='input' and a.get('name')=='form_source' and a.get('value')==slug for t,a in p.tags)
 assert any(t=='input' and a.get('name')=='email' and 'required' in a for t,a in p.tags)
 assert not re.search(r'\bLynn\b|\bARM\b',s,re.I)
 assert sum(f'href="/{slug}.html"' in x.read_text() for x in root.glob('swampscott*.html') if x.stem!=slug)>=2
 print('PASS',slug,'metadata, sitemap, local links, unique IDs, form and exclusions')
