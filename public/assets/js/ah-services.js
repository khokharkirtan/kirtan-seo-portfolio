/**
 * Aurem services — accordion, scroll reveals, pinned horizontal process, CTA.
 * Depends on: gsap, ScrollTrigger, core.js (accordion also works without GSAP).
 */
(function () {
  'use strict';

  var section = document.querySelector('.ah-services');
  if (!section) return;
  section.classList.add('ah-svc-js'); // panels start closed only when JS runs

  var hasGsap = typeof gsap !== 'undefined' && !!window.ScrollTrigger;
  var core = window.AuremCore || {};
  var reduce = !!core.reduce;
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || section).querySelectorAll(sel)); };
  var one = function (sel) { return section.querySelector(sel); };

  initAccordion();

  if (!hasGsap) return;
  gsap.registerPlugin(ScrollTrigger);

  var ring = one('.ah-round-btn__ring');
  if (ring) gsap.to(ring, { rotation: 360, duration: 14, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });

  if (reduce) return;

  splitWordMasks(one('.ah-services__title'));

  /* ---------- Head ---------- */
  gsap.timeline({ scrollTrigger: { trigger: one('.ah-services__head'), start: 'top 88%' } })
    .from(one('.ah-services__head .ah-rule'), { scaleX: 0, duration: 1.6, ease: 'expo.inOut' })
    .from($$('.ah-services__head .ah-label'), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, '<.2');

  /* ---------- Title: words rise out of masks ---------- */
  gsap.from($$('.ah-services__title .ah-mw__i'), {
    yPercent: 115, rotate: 6, stagger: .045, duration: 1.3, ease: 'expo.out',
    scrollTrigger: { trigger: one('.ah-services__title'), start: 'top 85%' }
  });
  gsap.from(one('.ah-services__aside').children, {
    y: 30, opacity: 0, stagger: .12, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: one('.ah-services__aside'), start: 'top 90%' }
  });

  /* ---------- Service rows ---------- */
  $$('.ah-svc__row').forEach(function (row) {
    gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 92%' }, defaults: { ease: 'expo.out' } })
      .fromTo(row, { backgroundSize: '0% 1px' }, { backgroundSize: '100% 1px', duration: 1.5, ease: 'expo.inOut' })
      .from(row.querySelector('.ah-svc__title-i'), { yPercent: 110, duration: 1.2, clearProps: 'transform' }, '<.1')
      .from(row.querySelector('.ah-svc__num'), { x: -20, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, '<.1')
      .from(row.querySelectorAll('.ah-svc__tags span'), { y: 16, opacity: 0, stagger: .06, duration: .9, clearProps: 'transform,opacity' }, '<.1')
      .from(row.querySelector('.ah-svc__toggle'), { scale: 0, rotate: -90, duration: 1, ease: 'back.out(2)', clearProps: 'transform' }, '<.1');
  });

  /* ---------- Process: pinned horizontal scroll (desktop) ---------- */
  var proc = one('.ah-process');
  var track = one('.ah-process__track');
  var steps = $$('.ah-step');
  var fill = one('.ah-process__line i');
  var count = one('.ah-process__count b');
  var mm = gsap.matchMedia();

  // Process and CTA are optional in the Services widget.
  if (proc) mm.add('(min-width: 900px)', function () {
    var distance = function () { return track.scrollWidth - window.innerWidth; };
    var horizontal = gsap.to(track, {
      x: function () { return -distance(); },
      ease: 'none',
      scrollTrigger: {
        trigger: proc,
        start: 'top top',
        end: function () { return '+=' + distance(); },
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          gsap.set(fill, { scaleX: self.progress });
          var n = Math.min(steps.length, Math.floor(self.progress * steps.length) + 1);
          count.textContent = String(n).padStart(2, '0');
        }
      }
    });

    // intro column + cards already on screen reveal on vertical entry…
    gsap.from(one('.ah-process__intro').children, {
      y: 50, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: proc, start: 'top 70%' }
    });

    steps.forEach(function (card) {
      var onScreen = card.offsetLeft < window.innerWidth;
      // …later cards reveal as the track slides them in
      var trigger = onScreen
        ? { trigger: proc, start: 'top 60%' }
        : { trigger: card, containerAnimation: horizontal, start: 'left 92%' };
      gsap.timeline({ scrollTrigger: trigger, defaults: { ease: 'expo.out' } })
        .from(card, { y: 80, rotate: 4, opacity: 0, duration: 1.3 })
        .from(card.querySelectorAll('.ah-step__icon svg *'), { strokeDashoffset: 1, stagger: .12, duration: 1.2, ease: 'power2.inOut' }, '<.3')
        .from(card.querySelector('.ah-step__big'), { yPercent: 40, opacity: 0, duration: 1.2 }, '<');
    });

    return function () { gsap.set(track, { clearProps: 'transform' }); };
  });

  if (proc) mm.add('(max-width: 899px)', function () {
    gsap.from(one('.ah-process__intro').children, {
      y: 40, opacity: 0, stagger: .1, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: proc, start: 'top 80%' }
    });
    steps.forEach(function (card) {
      gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 88%' }, defaults: { ease: 'expo.out' } })
        .from(card, { y: 60, opacity: 0, duration: 1.1 })
        .from(card.querySelectorAll('.ah-step__icon svg *'), { strokeDashoffset: 1, stagger: .12, duration: 1.1, ease: 'power2.inOut' }, '<.2');
    });
  });

  /* ---------- CTA ---------- */
  var cta = one('.ah-svc-cta');
  if (cta) gsap.timeline({ scrollTrigger: { trigger: cta, start: 'top 75%' }, defaults: { ease: 'expo.out' } })
    .from($$('.ah-svc-cta .ah-label'), { y: 20, opacity: 0, duration: 1 })
    .from($$('.ah-svc-cta__line > span'), { yPercent: 110, rotate: 4, stagger: .12, duration: 1.4 }, '<.1')
    .from(one('.ah-svc-cta .ah-link'), { y: 20, opacity: 0, duration: 1 }, '<.4')
    .from(one('.ah-round-btn'), { scale: 0, rotate: -160, duration: 1.6, ease: 'back.out(1.4)', clearProps: 'scale,rotate' }, '<-.2');

  /* ---------- Ambient ---------- */
  gsap.to($$('.ah-services__glow'), {
    yPercent: function (i) { return i ? -40 : 40; }, ease: 'none',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  /* ------------------------------------------------------------------ */

  function initAccordion() {
    var rows = $$('.ah-svc__row');
    rows.forEach(function (row) {
      row.querySelector('.ah-svc__head').addEventListener('click', function () {
        var open = row.classList.contains('is-open');
        rows.forEach(function (r) { if (r !== row) setRow(r, false); });
        setRow(row, !open);
      });
    });
  }

  function setRow(row, open) {
    var btn = row.querySelector('.ah-svc__head');
    var panel = row.querySelector('.ah-svc__panel');
    if (row.classList.contains('is-open') === open) return;
    row.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));

    if (!hasGsap || reduce) {
      panel.style.height = open ? 'auto' : '0px';
      refresh();
      return;
    }
    gsap.killTweensOf(panel);
    if (open) {
      gsap.fromTo(panel, { height: panel.offsetHeight }, { height: 'auto', duration: .9, ease: 'expo.inOut', onComplete: refresh });
      gsap.fromTo(panel.querySelectorAll('.ah-svc__desc, .ah-svc__deliver li, .ah-svc__meta, .ah-svc__thumb'),
        { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .05, duration: .9, delay: .2, ease: 'expo.out' });
    } else {
      gsap.to(panel, { height: 0, duration: .7, ease: 'expo.inOut', onComplete: refresh });
    }
  }

  function refresh() { if (window.ScrollTrigger) ScrollTrigger.refresh(); }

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
