const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const source = read('mobile-enhancements.js');
const css = read('mobile-enhancements.css');
const htmlFiles = fs.readdirSync(root).filter(f => f.endsWith('.html'));
assert.equal(htmlFiles.length, 129);
let bars = 0, heroPages = 0;
for (const name of htmlFiles) {
  const html = read(name);
  assert.match(html, /<meta name="viewport" content="width=device-width,\s*initial-scale=1(?:\.0)?"\s*\/?>/);
  assert.equal((html.match(/href="\/mobile-enhancements.css"/g) || []).length, 1, name);
  assert(html.indexOf('href="/mobile-enhancements.css"') < html.indexOf('</head>'), name);
  assert.match(html, /<picture class="av-mobile-logo"><source media="\(max-width: 900px\)" type="image\/webp" srcset="\/logo-mobile.webp"><img[^>]*src="\/?logo\.png"[^>]*><\/picture>/, name);
  const needsScript = html.includes('class="mobile-contact"') && /<form\b/.test(html);
  assert.equal(html.includes('src="/mobile-enhancements.js"'), needsScript, name);
  if (needsScript) bars++;
  if (/var\(--av-hero-image, url\(/.test(html)) heroPages++;
  assert.doesNotMatch(html, /<link rel="preload" as="image" href="\/?hero\.jpg">/, name);
}
assert.equal(bars, 111);
assert(heroPages > 110);
assert.match(css, /@media screen and \(max-width: 900px\)/);
assert.match(css, /@media screen and \(max-width: 600px\)/);
assert.match(css, /\.nav-links:not\(\[hidden\]\):not\(\.av-legacy-menu\), \.av-legacy-menu\.active/);
assert.match(css, /--av-hero-image: url\("\/hero-mobile.webp"\)/);
assert.match(css, /font-size: max\(16px, 1rem\)/);
assert.match(css, /\.nav-links\[hidden\] \{ display: none !important; \}/);
assert.match(css, /\.mobile-contact\.av-contact-out-of-way \{ display: none !important; \}/);
assert(!/overflow-x\s*:\s*hidden/.test(css), 'Do not conceal horizontal overflow globally');
for (const file of ['hero-mobile.webp', 'logo-mobile.webp']) {
  const bytes = fs.readFileSync(path.join(root,file));
  assert.equal(bytes.toString('ascii',0,4), 'RIFF');
  assert.equal(bytes.toString('ascii',8,12), 'WEBP');
  assert(bytes.length < fs.statSync(path.join(root,file === 'hero-mobile.webp' ? 'hero.jpg' : 'logo.png')).size / 3);
}
const home = read('index.html');
assert.match(home, /window\.matchMedia\("\(max-width:900px\)"\)/);
assert.match(home, /video\.poster = "\/hero.jpg";\s*source\.src = source\.dataset\.src;/);
assert.doesNotMatch(home, /poster="\/hero\.jpg"/);

function setup({mobile=true, io=true, hasBar=true, hasForms=true, legacy=false} = {}) {
  let hidden = false, observer, changed;
  const listeners = new Map(), frames = [];
  const bar = {classList:{toggle(name, state) {
    assert.equal(name, 'av-contact-out-of-way'); hidden = state;
  }}};
  const firstField = {}, secondField = {};
  const forms = [{contains: el => el === firstField},{contains: el => el === secondField}];
  const document = {
    activeElement: null,
    querySelector: selector => selector === '.mobile-contact' && hasBar ? bar : null,
    querySelectorAll: selector => selector === 'form' && hasForms ? forms : [],
    addEventListener: (name, fn) => listeners.set(name, fn)
  };
  const media = {matches:mobile, addListener:fn=>changed=fn};
  if (!legacy) media.addEventListener = (name, fn) => {assert.equal(name,'change');changed=fn;};
  class IO {
    constructor(fn, options) { this.fn=fn; this.targets=new Set(); observer=this; assert.equal(options.rootMargin,'0px 0px -72px 0px'); }
    observe(form) { this.targets.add(form); }
    disconnect() { this.targets.clear(); }
    enter(form) { this.fn([{target:form,isIntersecting:true}]); }
    leave(form) { this.fn([{target:form,isIntersecting:false}]); }
  }
  const window = {matchMedia:q=>{assert.equal(q,'(max-width: 600px)');return media;},requestAnimationFrame:fn=>frames.push(fn)};
  if (io) window.IntersectionObserver=IO;
  vm.runInNewContext(source,{window,document,IntersectionObserver:IO});
  return { forms, firstField, secondField, listeners, get observer(){return observer;}, get hidden(){return hidden;},
    focus(el){document.activeElement=el;listeners.get('focusin')();},
    blur(){document.activeElement=null;listeners.get('focusout')();frames.splice(0).forEach(fn=>fn());},
    change(value){media.matches=value;changed();}
  };
}
const m = setup();
assert.equal(m.hidden,false);
assert.equal(m.observer.targets.size,2);
m.observer.enter(m.forms[0]); assert.equal(m.hidden,true);
m.observer.enter(m.forms[1]); m.observer.leave(m.forms[0]); assert.equal(m.hidden,true);
m.observer.leave(m.forms[1]); assert.equal(m.hidden,false);
m.focus(m.firstField); assert.equal(m.hidden,true);
m.blur(); assert.equal(m.hidden,false);
m.observer.enter(m.forms[0]);
m.change(false); assert.equal(m.hidden,false); assert.equal(m.observer.targets.size,0);
m.change(true); assert.equal(m.observer.targets.size,2); assert.equal(m.hidden,false);
m.observer.enter(m.forms[1]);m.focus(m.secondField);m.observer.leave(m.forms[1]);assert.equal(m.hidden,true);m.blur();assert.equal(m.hidden,false);
const desktop = setup({mobile:false}); assert.equal(desktop.observer,undefined);
desktop.focus(desktop.firstField); assert.equal(desktop.hidden,false);
const fallback = setup({io:false,legacy:true}); fallback.focus(fallback.firstField);
assert.equal(fallback.hidden,true);fallback.blur();assert.equal(fallback.hidden,false);
for (const options of [{hasBar:false},{hasForms:false}]) {
  const inactive=setup(options);assert.equal(inactive.hidden,false);assert.equal(inactive.listeners.size,0);
}
console.log('PASS: 129 mobile stylesheets, 111 bar/form pairs, responsive images, contact bar visibility, focus, resizing, no-observer and no-form fallbacks.');
