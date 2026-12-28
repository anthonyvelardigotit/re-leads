const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.match(/<script>\s*\/\* Desktop floating contact action \*\/([\s\S]*?)<\/script>/);
assert(script, 'Floating CTA script missing');
assert.match(html, /<a class="desktop-contact-cta" id="desktop-contact-cta" href="#contact" tabindex="-1" aria-hidden="true">Contact Us<\/a>/);
assert.match(html, /<section id="contact" tabindex="-1">/);
assert.match(html, /\.desktop-contact-cta\s*\{\s*display: none;/);
assert.match(html, /@media \(min-width: 901px\)\s*\{\s*\.desktop-contact-cta\.is-ready\s*\{/);
assert.match(html, /transition: opacity \.25s ease/);
assert.match(html, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?transition: none !important/);
assert.match(html, /<div class="mobile-contact" aria-label="Quick contact">\s*<a href="tel:\+19782773435">Call Us<\/a>\s*<a href="#contact">Get in Touch<\/a>/);

function setup(width, top, height = 800, observe = true) {
  const events = new Map(), classes = new Set(), frames = [];
  const body = {};
  const document = { activeElement: body, body };
  const state = { width, top, height, focusCount: 0, observed: false };
  const cta = {
    classList: {
      add: name => classes.add(name),
      toggle: (name, enabled) => enabled ? classes.add(name) : classes.delete(name),
    },
    setAttribute(name, value) { this[name] = value; },
    blur() { document.activeElement = body; },
  };
  const contact = {
    getBoundingClientRect: () => ({top: state.top}),
    focus(options) {
      assert.equal(options.preventScroll, true);
      document.activeElement = contact;
      state.focusCount++;
    },
  };
  document.getElementById = id => ({'desktop-contact-cta': cta, contact})[id];
  const window = {
    matchMedia(query) {
      assert.equal(query, '(min-width: 901px)');
      return {get matches() { return state.width >= 901; }};
    },
    get innerHeight() { return state.height; },
    addEventListener(name, callback, options) {
      if (name === 'scroll') assert.equal(options.passive, true);
      events.set(name, callback);
    },
    requestAnimationFrame: callback => frames.push(callback),
  };
  class ResizeObserver {
    constructor(callback) { this.callback = callback; }
    observe(target) {
      assert.equal(target, body);
      state.observed = true;
      events.set('layout', this.callback);
    }
  }
  if (observe) window.ResizeObserver = ResizeObserver;
  vm.runInNewContext(script[1], {window, document, ResizeObserver});

  const expect = visible => {
    assert(classes.has('is-ready'));
    assert.equal(classes.has('is-visible'), visible);
    assert.equal(cta.tabIndex, visible ? 0 : -1);
    assert.equal(cta['aria-hidden'], String(!visible));
  };
  const trigger = name => {
    events.get(name)();
    events.get(name)(); // repeated events are coalesced
    assert.equal(frames.length, 1);
    frames.shift()();
  };
  return {state, document, cta, contact, expect, trigger};
}

const desktop = setup(1440, 2000);
desktop.expect(true);
assert(desktop.state.observed);
desktop.state.top = 800;
desktop.trigger('scroll'); // the contact section just reaches the viewport
desktop.expect(false);
desktop.state.top = -900;
desktop.trigger('scroll'); // after the contact section and into the footer
desktop.expect(false);
desktop.state.top = 801;
desktop.trigger('scroll');
desktop.expect(true);
desktop.document.activeElement = desktop.cta;
desktop.state.top = 400;
desktop.trigger('scroll');
desktop.expect(false);
assert.equal(desktop.document.activeElement, desktop.contact);
assert.equal(desktop.state.focusCount, 1);
desktop.state.top = 1600;
desktop.trigger('layout');
desktop.expect(true);
desktop.state.height = 1700;
desktop.trigger('resize');
desktop.expect(false);
desktop.state.height = 800;
desktop.trigger('pageshow');
desktop.expect(true);
desktop.document.activeElement = desktop.cta;
desktop.state.width = 900;
desktop.trigger('resize');
desktop.expect(false);
assert.notEqual(desktop.document.activeElement, desktop.cta);
desktop.state.width = 901;
desktop.trigger('resize');
desktop.expect(true);

setup(375, 1900).expect(false); // existing mobile bar is unaffected
setup(1440, 100).expect(false); // direct contact link or restored scroll
const fallback = setup(1440, 1500, 800, false);
fallback.expect(true);
fallback.state.top = 500;
fallback.trigger('load');
fallback.expect(false);

console.log('PASS homepage contact CTA: desktop/mobile, scroll threshold, footer, return scroll, focus, resizing, restored scroll, layout changes and fallback.');
