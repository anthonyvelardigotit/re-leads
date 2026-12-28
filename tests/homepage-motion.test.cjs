const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>\s*\/\* Homepage motion \*\/([\s\S]*?)<\/script>/);
assert(script, 'Homepage motion script missing');
assert.match(html, /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*@keyframes av-home-reveal/);
assert.match(html, /\.av-home-revealed:focus-within\s*\{\s*animation: none;/);
assert.match(html, /\.av-home-motion \.site-nav::after/);
assert.match(html, /\.av-home-motion \.why-grid::before/);
assert.match(html, /@media \(max-width: 900px\)[\s\S]*?animation-delay: 0ms;\s*animation-duration: \.38s;/);
assert.match(html, /\.av-home-motion \.market-photo:hover img/);
assert.doesNotMatch(html, /animation-timeline: view\(\)/);
assert.match(html, /id="desktop-contact-cta" href="#contact"/);

function element(top = 0, height = 200) {
  const classes = new Set(), properties = new Map();
  return {
    classes, properties, top, height, reads: 0,
    classList: {add: name => classes.add(name), remove: name => classes.delete(name)},
    style: {
      setProperty: (name, value) => properties.set(name, value),
      removeProperty: name => properties.delete(name),
    },
    getBoundingClientRect() {
      this.reads++;
      return {top: this.top, height: this.height, bottom: this.top + this.height};
    },
  };
}

function setup({mobile = false, reduced = false, io = true, ro = true} = {}) {
  const root = element(), story = element(250, 300);
  root.scrollHeight = 2400;
  const photos = [element(500, 250), element(2000, 300), element(-100, 350)];
  const targets = [element(), element(), element()];
  const listeners = new Map(), docListeners = new Map(), frames = [], observers = [];
  const media = matches => ({
    matches, callback: null,
    addEventListener(name, fn) { assert.equal(name, 'change'); this.callback = fn; },
    change(value) { this.matches = value; this.callback(); },
  });
  const reducedQuery = media(reduced), desktopQuery = media(!mobile);
  const document = {
    documentElement: root, body: {},
    querySelector: selector => selector === '.why-grid' ? story : null,
    querySelectorAll: selector => selector === '.market-photo, .neighborhood-photo' ? photos : targets,
    addEventListener: (name, callback) => docListeners.set(name, callback),
  };
  const window = {
    innerHeight: 800, scrollY: 400,
    matchMedia: query => query.includes('reduced-motion') ? reducedQuery : desktopQuery,
    requestAnimationFrame: callback => frames.push(callback),
    addEventListener(name, callback, options) {
      if (name === 'scroll') assert.equal(options.passive, true);
      listeners.set(name, callback);
    },
  };
  class IntersectionObserver {
    constructor(callback, options) {
      this.callback = callback;
      this.targets = new Set();
      assert.equal(options.threshold, .08);
      observers.push(this);
    }
    observe(target) { this.targets.add(target); }
    unobserve(target) { this.targets.delete(target); }
    disconnect() { this.targets.clear(); }
    enter(target) { this.callback([{target, isIntersecting: true}]); }
  }
  class ResizeObserver {
    constructor(callback) { this.callback = callback; }
    observe(target) {
      assert.equal(target, document.body);
      listeners.set('layout', this.callback);
    }
  }
  if (io) window.IntersectionObserver = IntersectionObserver;
  if (ro) window.ResizeObserver = ResizeObserver;
  vm.runInNewContext(script[1], {document, window, IntersectionObserver, ResizeObserver});
  function flush() {
    assert(frames.length <= 1, 'Scroll updates must be coalesced');
    while (frames.length) frames.shift()();
  }
  return {root, story, photos, targets, window, listeners, docListeners,
    frames, observers, reducedQuery, desktopQuery, flush};
}

const d = setup();
assert(d.root.classes.has('av-home-motion'));
assert(!d.targets[0].classes.has('av-home-revealed'), 'Content starts visible, without reveal class');
d.flush();
assert.equal(d.root.properties.get('--av-page-progress'), '0.2500');
assert.equal(d.story.properties.get('--av-story-progress'), '1.0000');
assert(Math.abs(parseFloat(d.photos[0].properties.get('--av-photo-shift'))) <= 8.75);
assert(!d.photos[1].properties.has('--av-photo-shift'), 'Offscreen photos receive no style writes');
const firstShift = d.photos[0].properties.get('--av-photo-shift');
d.photos[0].top = 150;
d.story.top = 500;
d.window.scrollY = 800;
d.listeners.get('scroll')();
d.listeners.get('scroll')();
assert.equal(d.frames.length, 1);
d.flush();
assert.equal(d.root.properties.get('--av-page-progress'), '0.5000');
assert.equal(d.story.properties.get('--av-story-progress'), '0.3333');
assert.notEqual(d.photos[0].properties.get('--av-photo-shift'), firstShift);
d.window.scrollY = 5000;
d.listeners.get('layout')();
d.flush();
assert.equal(d.root.properties.get('--av-page-progress'), '1.0000');

const observer = d.observers[0];
assert.equal(observer.targets.size, 3);
observer.enter(d.targets[0]);
assert(d.targets[0].classes.has('av-home-revealed'));
assert(!observer.targets.has(d.targets[0]), 'Reveal is one-time');
d.docListeners.get('animationend')({animationName: 'av-home-reveal', target: d.targets[0]});
assert(!d.targets[0].classes.has('av-home-revealed'));
observer.enter(d.targets[0]);
assert(!d.targets[0].classes.has('av-home-revealed'), 'Already revealed items never replay');

d.desktopQuery.change(false);
assert(!d.root.classes.has('av-home-motion'));
assert(!d.root.properties.has('--av-page-progress'));
assert(!d.story.properties.has('--av-story-progress'));
assert(d.photos.every(photo => !photo.properties.has('--av-photo-shift')));
const reads = d.photos[0].reads;
d.listeners.get('scroll')();
d.flush();
assert.equal(d.photos[0].reads, reads, 'Mobile scroll does no geometry work');
d.desktopQuery.change(true);
d.flush();
assert(d.root.classes.has('av-home-motion'));

observer.enter(d.targets[1]);
assert(d.targets[1].classes.has('av-home-revealed'));
d.reducedQuery.change(true);
assert(!d.root.classes.has('av-home-motion'));
assert(!d.targets[1].classes.has('av-home-revealed'));
assert.equal(observer.targets.size, 0);
d.listeners.get('scroll')();
assert.equal(d.frames.length, 0);
d.reducedQuery.change(false);
d.flush();
assert(d.root.classes.has('av-home-motion'));
assert.equal(d.observers.at(-1).targets.size, 1, 'Previously revealed elements are not re-observed');

const mobile = setup({mobile: true});
assert(!mobile.root.classes.has('av-home-motion'));
assert.equal(mobile.frames.length, 0);
mobile.observers[0].enter(mobile.targets[0]);
assert(mobile.targets[0].classes.has('av-home-revealed'), 'Mobile retains lightweight reveal');
const reduced = setup({reduced: true});
assert.equal(reduced.observers.length, 0);
assert.equal(reduced.frames.length, 0);
assert(!reduced.root.classes.has('av-home-motion'));
const fallback = setup({io: false, ro: false});
fallback.flush();
assert.equal(fallback.observers.length, 0);
assert(!fallback.targets.some(target => target.classes.has('av-home-revealed')));

console.log('PASS homepage motion: capped photo parallax, scroll/story progress, one-time reveals, coalescing, mobile, focus/cancel cleanup, reduced motion and observer fallback.');
