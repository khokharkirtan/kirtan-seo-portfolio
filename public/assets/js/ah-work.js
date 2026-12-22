/**
 * Aurem work — sticky project stack, colour spotlight, draggable infinite reel.
 * Depends on: gsap, ScrollTrigger, core.js. Content is fully usable without JS.
 */
(function () {
  'use strict';

  var section = document.querySelector('.ah-work');
  if (!section || typeof gsap === 'undefined' || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var core = window.AuremCore || {};
  var reduce = !!core.reduce;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || section).querySelectorAll(sel)); };
  var one = function (sel) { return section.querySelector(sel); };

  var stack = one('.ah-stack');
  var projs = $$('.ah-proj');
  var cards = $$('.ah-proj__card');

  if (fine) initSpotlight();
  initReel();

  if (reduce) return;

  /* ---------- Head + intro ---------- */
  splitWordMasks(one('.ah-work__title'));
  gsap.timeline({ scrollTrigger: { trigger: one('.ah-work__head'), start: 'top 88%' } })
    .from(one('.ah-work__head .ah-rule'), { scaleX: 0, duration: 1.6, ease: 'expo.inOut' })
    .from($$('.ah-work__head .ah-label'), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, '<.2');

  gsap.timeline({ scrollTrigger: { trigger: one('.ah-work__title'), start: 'top 85%' }, defaults: { ease: 'expo.out' } })
    .from($$('.ah-work__title .ah-mw__i'), { yPercent: 115, rotate: 6, stagger: .06, duration: 1.3 })
    .from(one('.ah-work__count'), { scale: 0, opacity: 0, duration: .9, ease: 'back.out(2)' }, '-=.7')
    .from(one('.ah-work__lead'), { y: 30, opacity: 0, duration: 1.1 }, '<');

  /* ---------- Stack ----------
     CSS sticky does the pinning. Sticky elements report their *stuck* position,
     so every range is measured from the (non-sticky) .ah-stack container instead:
     card i's slot starts at stackTop + i * slotHeight. Function-based start/end are
     re-evaluated on every refresh; tween values are explicit, so no invalidateOnRefresh
     (it would make from() tweens re-read their hidden state as the end state). */
  var slot = function () { return projs[0].offsetHeight; };
  var at = function (i, viewport) {
    return function () { return 'top+=' + Math.round(i * slot()) + ' ' + viewport; };
  };

  projs.forEach(function (proj, i) {
    var card = cards[i];
    var imgs = card.querySelectorAll('.ah-proj__layer img');

    // 1. card unclips as it rises into place
    gsap.fromTo(card,
      { clipPath: 'inset(12% 7% 0% 7% round 28px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none',
        scrollTrigger: { trigger: stack, start: at(i, 'bottom'), end: at(i, 'top'), scrub: true } });

    // 2. image drifts inside the card for its whole life
    gsap.fromTo(imgs, { yPercent: -6 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: stack, start: at(i, 'bottom'), end: at(i + 1, 'top'), scrub: true }
    });

    // 3. when the next card slides over, this one tilts back, shrinks and dims
    if (i < projs.length - 1) {
      gsap.fromTo(card,
        { scale: 1, rotationX: 0, y: 0, '--dim': 0 },
        { scale: .88, rotationX: 7, transformPerspective: 1400, y: -30, '--dim': .62, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: stack, start: at(i + 1, 'bottom'), end: at(i + 1, 'top'), scrub: true } });
    }

    // 4. content reveal once the card is mostly in view
    var tl = gsap.timeline({
      scrollTrigger: { trigger: stack, start: at(i, '45%') },
      defaults: { ease: 'expo.out' }
    });
    splitWordMasks(card.querySelector('.ah-proj__title'));
    tl.from(card.querySelectorAll('.ah-proj__top > *'), { y: -20, opacity: 0, stagger: .08, duration: 1 })
      .from(card.querySelector('.ah-proj__client'), { x: -30, opacity: 0, duration: 1 }, '<.1')
      .from(card.querySelectorAll('.ah-proj__title .ah-mw__i'), { yPercent: 115, rotate: 5, stagger: .05, duration: 1.2 }, '<.1')
      .from(card.querySelectorAll('.ah-proj__results li'), {
        y: 40, opacity: 0, stagger: .1, duration: 1.1,
        onStart: function () { card.querySelectorAll('[data-count]').forEach(countUp); }
      }, '<.3');
  });

  /* ---------- Reel + closing button ---------- */
  gsap.from($$('.ah-reel__head > *'), {
    y: 24, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out',
    scrollTrigger: { trigger: one('.ah-reel'), start: 'top 88%' }
  });
  gsap.from($$('.ah-reel__item').slice(0, 8), {
    y: 110, rotate: 4, opacity: 0, stagger: .07, duration: 1.3, ease: 'expo.out',
    scrollTrigger: { trigger: one('.ah-reel__viewport'), start: 'top 88%' }
  });
  gsap.from(one('.ah-work__all'), {
    y: 40, opacity: 0, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: one('.ah-work__all'), start: 'top 95%' }
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  /* ------------------------------------------------------------------ */

  /* Colour spotlight: a circle of full-colour image follows the cursor over the duotone */
  function initSpotlight() {
    cards.forEach(function (card) {
      var color = card.querySelector('.ah-proj__color');
      if (!color) return;
      var s = { x: 0, y: 0, tx: 0, ty: 0, r: 0 };
      var running = false;

      var render = function () {
        s.x += (s.tx - s.x) * .16;
        s.y += (s.ty - s.y) * .16;
        color.style.setProperty('--x', s.x.toFixed(1) + 'px');
        color.style.setProperty('--y', s.y.toFixed(1) + 'px');
        color.style.setProperty('--r', s.r.toFixed(1) + 'px');
        if (s.r < .5 && running && !card.matches(':hover')) { gsap.ticker.remove(render); running = false; }
      };
      var place = function (e) {
        var b = card.getBoundingClientRect();
        s.tx = e.clientX - b.left; s.ty = e.clientY - b.top;
      };

      card.addEventListener('pointerenter', function (e) {
        place(e); s.x = s.tx; s.y = s.ty;
        if (!running) { gsap.ticker.add(render); running = true; }
        gsap.to(s, { r: Math.max(card.offsetWidth, card.offsetHeight) * .17, duration: reduce ? 0 : 1, ease: 'expo.out', overwrite: true });
      });
      card.addEventListener('pointermove', place);
      card.addEventListener('pointerleave', function () {
        gsap.to(s, { r: 0, duration: reduce ? 0 : .7, ease: 'power3.out', overwrite: true });
      });
    });
  }

  /* Draggable infinite reel with momentum, velocity skew and slow auto-drift */
  function initReel() {
    var vp = one('.ah-reel__viewport');
    var track = one('.ah-reel__track');
    if (!vp || !track) return;

    var originals = Array.prototype.slice.call(track.children);
    originals.forEach(function (n) {
      var c = n.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.setAttribute('tabindex', '-1');
      track.appendChild(c);
    });
    var items = Array.prototype.slice.call(track.children);

    var loop = 0;
    var measure = function () { loop = items[originals.length].offsetLeft - items[0].offsetLeft; };
    measure();
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    var x = 0, target = 0, dragging = false, startX = 0, startT = 0, moved = 0, captured = false;
    var boost = 0, active = true;

    vp.addEventListener('pointerdown', function (e) {
      dragging = true; captured = false; moved = 0;
      startX = e.clientX; startT = target;
    });
    vp.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 5 && !captured) {
        vp.setPointerCapture(e.pointerId); captured = true;
        vp.classList.add('is-grabbing');
      }
      target = startT + dx * 1.3;
    });
    var end = function () { dragging = false; vp.classList.remove('is-grabbing'); };
    vp.addEventListener('pointerup', end);
    vp.addEventListener('pointercancel', end);
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // a drag should never also count as a click on the project link
    vp.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);

    ScrollTrigger.create({
      trigger: vp, start: 'top bottom', end: 'bottom top',
      onToggle: function (self) { active = self.isActive; },
      onUpdate: function (self) { boost = Math.min(Math.abs(self.getVelocity()) * .004, 14); }
    });

    var setSkew = gsap.quickSetter(items, 'skewX', 'deg');
    var clampSkew = gsap.utils.clamp(-9, 9);
    gsap.ticker.add(function () {
      if (!active || !loop) return;
      if (!dragging && !reduce) target -= .45 + boost;
      boost *= .92;
      x += (target - x) * .085;
      gsap.set(track, { x: gsap.utils.wrap(-loop, 0, x) });
      if (!reduce) setSkew(clampSkew((target - x) * .035));
    });
  }

  function countUp(el) {
    if (!el || el.dataset.done) return;
    el.dataset.done = '1';
    var dec = +(el.dataset.decimals || 0);
    var target = +el.dataset.count, o = { v: 0 };
    gsap.to(o, {
      v: target, duration: 1.8, ease: 'power3.out',
      onUpdate: function () { el.textContent = dec ? (o.v / Math.pow(10, dec)).toFixed(dec) : Math.round(o.v); }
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
        } else if (n.nodeType === 1 && n.tagName !== 'SUP') {
          walk(n);
        }
      });
    })(el);
  }
})();
