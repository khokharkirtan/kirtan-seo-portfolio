/**
 * Aurem single service page — hero intro, scrubbed overview statement, spotlight
 * deliverable cards, pinned horizontal process (desktop), work + stack reveals,
 * tilting package cards, FAQ accordion, CTA.
 * Depends on: core.js, nav.js; gsap + ScrollTrigger optional; ah-hero-gl.js (optional shader).
 * Content is fully visible without JS; the FAQ and process track work without GSAP.
 * Shared by every Aurem Service widget; each part runs only when its markup is on the
 * page and marks what it has bound, so the Elementor editor can re-run this file.
 */
(function () {
  'use strict';

  var hasGsap = typeof gsap !== 'undefined' && !!window.ScrollTrigger;
  var core = window.AuremCore || {};
  var reduce = !!core.reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animate = hasGsap && !reduce;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var editor = document.body.classList.contains('elementor-editor-active');
  var one = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  $$('.ah-sfaq').forEach(initFaq);
  $$('.ah-sproc').forEach(initTrackProgress);
  if (hasGsap && fine && !reduce) $$('.ah-dcard, .ah-plan').forEach(initPointerFx);

  if (!animate) { glDone(); return; }

  var heroes = $$('.ah-svh');
  // another page hero (Services, Contact) runs its own shader fade-in
  if (heroes.length) heroes.forEach(intro); else if (!one('.ah-shero, .ah-chero')) glDone();
  $$('.ah-sov').forEach(overview);
  $$('.ah-sdel').forEach(deliverables);
  $$('.ah-sproc').forEach(process);
  $$('.ah-swork, .ah-sstack').forEach(work);
  reveals();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  /* ================================================================== */

  function glDone() { if (window.AuremHeroGL) window.AuremHeroGL.uniforms.uIntro.value = 1; }
  function bind(el) { if (el.dataset.bound) return false; el.dataset.bound = '1'; return true; }
  function refresh() { if (hasGsap) ScrollTrigger.refresh(); }
  // Each element is marked once, so a re-run only animates what is new.
  function fresh(list) { return list.filter(function (el) { if (el.dataset.rv) return false; el.dataset.rv = '1'; return true; }); }

  /* ---------- Hero ---------- */
  function intro(sec) {
    if (!bind(sec)) return;
    var title = one('.ah-svh__title', sec);
    splitWordMasks(title);
    var gl = window.AuremHeroGL;
    var fig = one('.ah-svh__img', sec);
    var img = fig && one('img', fig);
    var ring = one('.ah-score__ring', sec);
    var score = one('.ah-svh__card--score', sec);
    var result = one('.ah-svh__card--result', sec);
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (gl && one('.ah-gl', sec)) tl.to(gl.uniforms.uIntro, { value: 1, duration: 2.4, ease: 'power2.out' }, 0);
    if (!editor) tl.from($$('.ah-reveal-nav'), { y: -30, opacity: 0, stagger: .08, duration: 1.1, clearProps: 'transform,opacity' }, .1);
    tl.from($$('.ah-crumbs, .ah-eyebrow', sec), { y: 20, opacity: 0, stagger: .08, duration: 1 }, .2);
    if (title) tl.from($$('.ah-mw__i', title), { yPercent: 115, rotate: 7, stagger: .045, duration: 1.3 }, .3);
    tl.from($$('.ah-svh__lead', sec), { y: 30, opacity: 0, duration: 1.1 }, '-=.9')
      .from($$('.ah-actions > *', sec), { y: 30, opacity: 0, stagger: .08, duration: 1.1, clearProps: 'transform,opacity' }, '<.1')
      .from($$('.ah-svh__facts > div', sec), { y: 24, opacity: 0, stagger: .08, duration: 1 }, '<.1');
    if (fig) {
      // image grows from a floating pill into the brand arch
      tl.fromTo(fig, { clipPath: 'inset(22% 18% 22% 18% round 999px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 28px 28px)', duration: 1.8, ease: 'expo.inOut', clearProps: 'clipPath' }, .35);
      if (img) tl.from(img, { scale: 1.3, duration: 2.2 }, '<');
    }
    var ringEl = one('.ah-svh__ring', sec);
    if (ringEl) tl.from(ringEl, { scale: .9, opacity: 0, duration: 1.6 }, fig ? '<.6' : .6);
    if (score) {
      tl.from(score, { x: -40, y: 20, opacity: 0, rotate: -6, duration: 1.3, onStart: function () {
        countUp(one('[data-count]', score));
        if (ring) gsap.fromTo(ring, { strokeDashoffset: 100 }, { strokeDashoffset: ring.dataset.offset || 2, duration: 1.8, ease: 'power3.out' });
      } }, '<.3');
    }
    if (result) tl.from(result, { x: 40, y: 30, opacity: 0, rotate: 6, duration: 1.3, onStart: function () { $$('[data-count]', result).forEach(countUp); } }, '<.15');

    // hero scroll-out: image drifts, copy lifts away
    if (sec.dataset.scrollout === '0') return;
    if (img) gsap.to(img, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
    var copy = one('.ah-svh__copy', sec);
    if (copy && !editor) gsap.to(copy, { y: -80, opacity: .2, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------- (01) Overview: words light up as you read ---------- */
  function overview(sec) {
    if (!bind(sec)) return;
    var st = one('.ah-sov__statement', sec);
    if (st && sec.dataset.scrub !== '0') {
      splitWords(st);
      gsap.fromTo($$('.ah-sw', st), { opacity: .16 }, {
        opacity: 1, stagger: .1, ease: 'none',
        scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: .5 }
      });
    }
    var list = one('.ah-sov__stats', sec);
    if (!list) return;
    gsap.from($$('li', list), {
      y: 40, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: list, start: 'top 85%' },
      onStart: function () { $$('[data-count]', list).forEach(countUp); }
    });
  }

  /* ---------- (02) Deliverables ---------- */
  function deliverables(sec) {
    if (!bind(sec)) return;
    var grid = one('.ah-sdel__grid', sec);
    if (!grid) return;
    gsap.from($$('.ah-dcard', grid), {
      y: 80, opacity: 0, rotationX: -12, transformOrigin: '50% 100%', stagger: { each: .08, grid: 'auto', from: 'start' },
      duration: 1.3, ease: 'expo.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: grid, start: 'top 82%' }
    });
  }

  /* ---------- (03) Process: pinned horizontal scroll on desktop ---------- */
  function process(sec) {
    if (sec.dataset.pinBound) return;
    sec.dataset.pinBound = '1';
    var track = one('.ah-sproc__track', sec);
    var viewport = one('.ah-sproc__viewport', sec);
    var phases = $$('.ah-phase', sec);
    var bar = one('.ah-sproc__bar i', sec);
    if (!track || !viewport || !phases.length) return;

    gsap.from(phases, {
      x: 120, opacity: 0, stagger: .08, duration: 1.3, ease: 'expo.out', clearProps: 'opacity',
      scrollTrigger: { trigger: viewport, start: 'top 85%' }
    });

    // The editor keeps the swipe track: a pinned section would trap its scroll.
    if (editor || sec.dataset.pin === '0') return;
    var bp = +sec.dataset.bp || 1101;
    var mm = gsap.matchMedia();
    mm.add('(min-width: ' + bp + 'px)', function () {
      sec.classList.add('is-pinned');
      viewport.scrollLeft = 0;
      var distance = function () { return Math.max(0, track.scrollWidth - viewport.clientWidth); };
      gsap.to(track, {
        x: function () { return -distance(); }, ease: 'none',
        scrollTrigger: {
          trigger: sec, start: 'top top', end: function () { return '+=' + distance(); },
          pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (self) {
            if (bar) gsap.set(bar, { scaleX: self.progress });
            setActive(Math.min(phases.length - 1, Math.floor(self.progress * phases.length)));
          },
          onLeaveBack: function () { setActive(-1); }
        }
      });
      return function () { sec.classList.remove('is-pinned'); gsap.set(track, { clearProps: 'transform' }); };
    });

    function setActive(i) { phases.forEach(function (p, k) { p.classList.toggle('is-active', k === i); }); }
  }

  // Progress bar + active phase for the native (swipe) track on smaller screens
  function initTrackProgress(sec) {
    if (sec.dataset.trackBound) return;
    sec.dataset.trackBound = '1';
    var viewport = one('.ah-sproc__viewport', sec);
    var bar = one('.ah-sproc__bar i', sec);
    if (!viewport) return;
    var phases = $$('.ah-phase', viewport);
    var update = function () {
      if (sec.classList.contains('is-pinned')) return;
      var max = viewport.scrollWidth - viewport.clientWidth;
      var p = max > 0 ? viewport.scrollLeft / max : 0;
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      var i = Math.min(phases.length - 1, Math.round(p * (phases.length - 1)));
      phases.forEach(function (ph, k) { ph.classList.toggle('is-active', k === i); });
    };
    viewport.addEventListener('scroll', update, { passive: true });
  }

  /* ---------- (04) Work + (05) Stack ---------- */
  function work(sec) {
    if (!bind(sec)) return;
    $$('.ah-scase', sec).forEach(function (c, i) {
      gsap.from(c, { y: 90, opacity: 0, duration: 1.4, ease: 'expo.out', delay: (i % 2) * .12, clearProps: 'transform,opacity', scrollTrigger: { trigger: c, start: 'top 88%' } });
      var img = one('.ah-scase__img', c);
      if (img) gsap.fromTo(img, { clipPath: 'inset(12% 8% 0% 8% round 28px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none',
        scrollTrigger: { trigger: c, start: 'top 95%', end: 'top 45%', scrub: true }
      });
    });
    $$('.ah-sstack__row', sec).forEach(function (row) {
      gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 90%' }, defaults: { ease: 'expo.out' } })
        .from(one('dt', row), { x: -20, opacity: 0, duration: 1 })
        .from($$('dd span', row), { scale: .6, opacity: 0, stagger: .05, duration: .8, ease: 'back.out(2)' }, '<.1');
    });
  }

  /* ---------- Pointer effects: card spotlight + plan tilt ---------- */
  function initPointerFx(card) {
    if (card.dataset.fx) return;
    card.dataset.fx = '1';
    var inner = one('.ah-plan__in', card);
    var tilt = inner && !card.closest('[data-tilt="0"]');
    var rx, ry;
    if (tilt) {
      rx = gsap.quickTo(inner, 'rotationX', { duration: .6, ease: 'power3' });
      ry = gsap.quickTo(inner, 'rotationY', { duration: .6, ease: 'power3' });
      gsap.set(inner, { transformPerspective: 1100 });
    }
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
      if (tilt) { ry((nx - .5) * 10); rx(-(ny - .5) * 8); }
    });
    card.addEventListener('pointerleave', function () {
      if (tilt) { rx(0); ry(0); }
      card.style.setProperty('--mx', '50%'); card.style.setProperty('--my', '-40%');
    });
  }

  /* ---------- FAQ accordion (works without GSAP) ---------- */
  function initFaq(faq) {
    if (faq.dataset.faqBound) return;
    faq.dataset.faqBound = '1';
    faq.classList.add('ah-q-js'); // panels start closed only when JS runs
    var items = $$('.ah-q', faq);
    var single = faq.dataset.single === '1';
    var set = function (q, open, instant) {
      var btn = one('.ah-q__btn', q), panel = one('.ah-q__panel', q);
      if (!btn || !panel || q.classList.contains('is-open') === open) return;
      q.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (!animate || instant) { panel.style.height = open ? 'auto' : '0px'; refresh(); return; }
      gsap.killTweensOf(panel);
      if (open) {
        gsap.fromTo(panel, { height: panel.offsetHeight }, { height: 'auto', duration: .8, ease: 'expo.inOut', onComplete: refresh });
        var p = one('p', panel);
        if (p) gsap.fromTo(p, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .8, delay: .15, ease: 'expo.out' });
      } else {
        gsap.to(panel, { height: 0, duration: .6, ease: 'expo.inOut', onComplete: refresh });
      }
    };
    items.forEach(function (q) {
      var btn = one('.ah-q__btn', q);
      if (!btn) return;
      btn.addEventListener('click', function () {
        var open = !q.classList.contains('is-open');
        if (open && single) items.forEach(function (o) { if (o !== q) set(o, false); });
        set(q, open);
      });
    });
    var first = +(faq.dataset.open || 0);
    if (first > 0 && items[first - 1]) set(items[first - 1], true, true);
  }

  /* ---------- Heads, section titles, quote, list, CTA ---------- */
  function reveals() {
    var scope = '.ah-sov, .ah-sdel, .ah-sproc, .ah-swork, .ah-sstack, .ah-plans, .ah-sfaq, .ah-snext';
    fresh($$('.ah-head').filter(function (h) { return h.closest(scope); })).forEach(function (head) {
      var rule = one('.ah-rule', head);
      var tl = gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 88%' } });
      if (rule) tl.from(rule, { scaleX: 0, duration: 1.6, ease: 'expo.inOut' });
      tl.from($$('.ah-label', head), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, rule ? '<.2' : 0);
    });
    fresh($$('.ah-sec-title, .ah-scta__title, .ah-squote__text').filter(function (t) { return t.closest(scope + ', .ah-scta, .ah-squote'); })).forEach(function (t) {
      splitWordMasks(t);
      gsap.from($$('.ah-mw__i', t), { yPercent: 115, rotate: 6, stagger: .04, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%' } });
    });
    fresh($$('.ah-sec-lead, .ah-plans__intro > .ah-link').filter(function (p) { return p.closest(scope); })).forEach(function (p) {
      gsap.from(p, { y: 24, opacity: 0, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: p, start: 'top 90%' } });
    });
    fresh($$('.ah-squote')).forEach(function (sec) {
      var mark = one('.ah-quotes__mark', sec), by = one('.ah-squote__by', sec);
      if (mark) gsap.from(mark, { scale: .4, opacity: 0, rotate: -20, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 75%' } });
      if (by) gsap.from(by, { y: 20, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: by, start: 'top 92%' } });
    });
    fresh($$('.ah-plans__grid')).forEach(function (grid) {
      gsap.from($$('.ah-plan', grid), {
        y: 90, rotationX: -14, opacity: 0, transformOrigin: '50% 100%', stagger: .12, duration: 1.4, ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: grid, start: 'top 80%' }
      });
    });
    fresh($$('.ah-snext__list')).forEach(function (list) {
      gsap.from($$('li', list), {
        y: 40, opacity: 0, stagger: .08, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: list, start: 'top 85%' }
      });
    });
    fresh($$('.ah-scta__actions')).forEach(function (a) {
      gsap.from(a, { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: a, start: 'top 92%' } });
    });
  }

  /* ---------- helpers ---------- */
  function countUp(el) {
    if (!el || el.dataset.done) return;
    el.dataset.done = '1';
    var dec = +(el.dataset.decimals || 0), target = +el.dataset.count, o = { v: 0 };
    gsap.to(o, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = dec ? (o.v / Math.pow(10, dec)).toFixed(dec) : Math.round(o.v); } });
  }

  // wraps each word in a plain span (no mask) — used for the scroll-lit statement
  function splitWords(el) {
    wrapWords(el, function (word) {
      var s = document.createElement('span'); s.className = 'ah-sw'; s.textContent = word; return s;
    });
  }

  function splitWordMasks(el) {
    wrapWords(el, function (word) {
      var outer = document.createElement('span'); outer.className = 'ah-mw';
      var inner = document.createElement('span'); inner.className = 'ah-mw__i';
      inner.textContent = word; outer.appendChild(inner); return outer;
    });
  }

  function wrapWords(el, make) {
    if (!el || el.dataset.split) return;
    el.dataset.split = '1';
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            frag.appendChild(/^\s+$/.test(part) ? document.createTextNode(' ') : make(part));
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      });
    })(el);
  }
})();
