/**
 * Aurem team — card deck: deal-in → pinned fan → spread row (desktop), 3D flip cards.
 * Depends on: gsap, ScrollTrigger, core.js. Flip works without GSAP; content is visible without JS.
 */
(function () {
  'use strict';

  var section = document.querySelector('.ah-team');
  if (!section) return;

  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || section).querySelectorAll(sel)); };
  var one = function (sel) { return section.querySelector(sel); };
  var cards = $$('.ah-member');

  initFlip();

  if (typeof gsap === 'undefined' || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var reduce = !!(window.AuremCore && window.AuremCore.reduce);
  if (reduce) return;

  /* ---------- Head + intro ---------- */
  gsap.timeline({ scrollTrigger: { trigger: one('.ah-team__head'), start: 'top 88%' } })
    .from(one('.ah-team__head .ah-rule'), { scaleX: 0, duration: 1.6, ease: 'expo.inOut' })
    .from($$('.ah-team__head .ah-label'), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, '<.2');

  splitWordMasks(one('.ah-team__title'));
  gsap.timeline({ scrollTrigger: { trigger: one('.ah-team__title'), start: 'top 85%' }, defaults: { ease: 'expo.out' } })
    .from($$('.ah-team__title .ah-mw__i'), { yPercent: 115, rotate: 6, stagger: .05, duration: 1.3 })
    .from(one('.ah-team__lead'), { y: 30, opacity: 0, duration: 1.1 }, '<.3');

  var deals = cards.map(function (c) { return c.querySelector('.ah-member__deal'); });
  var deck = one('.ah-deck');
  var mm = gsap.matchMedia();

  /* ---------- Desktop: deal → fan → spread ---------- */
  mm.add('(min-width: 1024px)', function () {
    var n = cards.length, mid = (n - 1) / 2;
    // a slightly messy pile (seeded so it's the same every load)
    var pile = cards.map(function (_, i) {
      var r = Math.sin(i * 12.9898) * 43758.5453; r = r - Math.floor(r);
      return { x: (r - .5) * 40, y: -i * 4, rotation: (r - .5) * 18 };
    });
    cards.forEach(function (c, i) { c.style.setProperty('--z', n - i); }); // founder on top

    var size = function () {
      var b = cards[0].getBoundingClientRect();
      return { w: cards[0].offsetWidth, h: cards[0].offsetHeight, gap: parseFloat(getComputedStyle(deck).getPropertyValue('--gap')) || 18, b: b };
    };

    // 1. deal: cards fly in and land on the pile
    gsap.set(cards, { x: function (i) { return pile[i].x; }, y: function (i) { return pile[i].y; }, rotation: function (i) { return pile[i].rotation; } });
    gsap.from(deals, {
      y: function () { return -window.innerHeight * .9; },
      x: function (i) { return (i - mid) * 160; },
      rotation: function (i) { return (i - mid) * 25; },
      opacity: 0, duration: 1.2, ease: 'expo.out',
      stagger: { each: .08, from: 'end' },
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: deck, start: 'top 75%' }
    });

    // 2+3. pinned scrub: pile → fan along an arc → neat row
    // Cards overlap until they're spread into the row: CSS turns the hover lift off
    // while .is-stacked is set, so a lifted card never covers its neighbours' buttons.
    deck.classList.add('is-stacked');
    var tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onUpdate: function () { deck.classList.toggle('is-stacked', this.time() < this.labels.spread - .001); },
      scrollTrigger: {
        trigger: deck, start: 'top top', end: function () { return '+=' + window.innerHeight * 1.6; },
        pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true
      }
    });
    // Every step is fromTo with explicit values: with invalidateOnRefresh a plain .to()
    // would re-record mid-scroll positions as its start after a resize.
    var fan = {
      // points on a circle whose centre sits far below the deck
      x: function (i) { var s = size(), R = s.h * 2.4, a = (i - mid) * .2; return Math.sin(a) * R; },
      y: function (i) { var s = size(), R = s.h * 2.4, a = (i - mid) * .2; return R - Math.cos(a) * R - s.h * .15; },
      rotation: function (i) { return (i - mid) * .2 * 180 / Math.PI; }
    };
    var row = {
      x: function (i) { var s = size(); return (i - mid) * (s.w + s.gap); },
      y: function (i) { return (i % 2 ? 1 : -1) * 14; },
      rotation: 0
    };
    var from = function (p) { return { x: function (i) { return p[i].x; }, y: function (i) { return p[i].y; }, rotation: function (i) { return p[i].rotation; } }; };

    tl.fromTo(cards, from(pile), Object.assign({ duration: 1, immediateRender: false }, fan))
      .to(one('.ah-deck__hint'), { opacity: 0, duration: .3 }, 0)
      .fromTo(cards, Object.assign({}, fan), Object.assign({ duration: 1, stagger: .03, immediateRender: false }, row))
      .addLabel('spread')
      .to({}, { duration: .35 }); // short hold on the finished row

    return function () {
      deck.classList.remove('is-stacked');
      cards.forEach(function (c) { c.style.removeProperty('--z'); });
    };
  });

  /* ---------- Smaller screens: dealt into a grid ---------- */
  mm.add('(max-width: 1023px)', function () {
    ScrollTrigger.batch(cards, {
      start: 'top 90%', once: true,
      onEnter: function (batch) {
        gsap.from(batch, { y: 80, rotation: function (i) { return i % 2 ? 6 : -6; }, opacity: 0, stagger: .08, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity' });
      }
    });
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  /* ------------------------------------------------------------------ */

  function initFlip() {
    cards.forEach(function (card) {
      var btn = card.querySelector('.ah-member__flip');
      if (!btn) return; // join card is a plain link
      var toggle = function () {
        var on = !card.classList.contains('is-flipped');
        card.classList.toggle('is-flipped', on);
        btn.setAttribute('aria-pressed', String(on));
      };
      btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return; // social links keep working
        toggle();
      });
    });
  }

  function splitWordMasks(el) {
    if (!el) return;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var outer = document.createElement('span');
            outer.className = 'ah-mw';
            var inner = document.createElement('span');
            inner.className = 'ah-mw__i';
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    })(el);
  }
})();
