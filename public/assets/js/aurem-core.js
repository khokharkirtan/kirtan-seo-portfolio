/**
 * Aurem — site-wide core (classic script). Enqueue on every page, after gsap.
 * - Lenis smooth scroll wired into GSAP ScrollTrigger (optional: skipped if Lenis isn't loaded)
 * - Custom cursor (delegated, works for any section)
 * - Magnetic elements: add data-magnetic to any link/button
 * Exposes window.AuremCore { lenis, lockScroll(bool), reduce, finePointer }.
 */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var hasGsap = typeof gsap !== 'undefined';
  var core = { lenis: null, reduce: reduce, finePointer: finePointer };
  window.AuremCore = core;

  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scroll ---------- */
  if (typeof Lenis !== 'undefined' && !reduce) {
    var lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    core.lenis = lenis;
    if (hasGsap) {
      if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  // Hold smooth scroll while the site preloader (template-parts/preloader.php) covers the page.
  if (core.lenis && document.documentElement.classList.contains('ah-pre-lock')) {
    core.lenis.stop();
    document.addEventListener('aurem:preloaded', function () {
      if (!document.documentElement.classList.contains('ah-is-locked')) core.lenis.start();
    }, { once: true });
  }

  /* ---------- Keep ScrollTrigger in sync with the layout ----------
   * Pinned sections (services process, team deck, service-page phases) cache their
   * start/end on the first measure. Lazy images, WebGL canvases, fonts, the preloader
   * and other widgets change the page height after that, so the pins would sit at stale
   * positions (a pinned section overlapping the content around it when scrolling back up).
   * Re-measure whenever the layout settles. No ScrollTrigger.sort(): widget scripts load
   * in page order, and sorting would move containerAnimation triggers (start 0) ahead
   * of the pin that drives them. */
  if (hasGsap && window.ScrollTrigger) {
    var stTimer = 0;
    var lastHeight = 0;
    var refreshST = function () {
      clearTimeout(stTimer);
      stTimer = setTimeout(function () {
        ScrollTrigger.refresh();
        lastHeight = document.documentElement.scrollHeight;
      }, 120);
    };
    core.refresh = refreshST;

    window.addEventListener('load', refreshST);
    document.addEventListener('aurem:preloaded', refreshST);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshST);
    // late images / videos / iframes (lazy-loaded) change heights as they arrive
    document.addEventListener('load', function (e) {
      var tag = e.target && e.target.tagName;
      if (tag === 'IMG' || tag === 'VIDEO' || tag === 'IFRAME') refreshST();
    }, true);
    // anything else that changes the page height (canvases sizing, accordions, AJAX content)
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () {
        var h = document.documentElement.scrollHeight;
        if (Math.abs(h - lastHeight) > 2) { lastHeight = h; refreshST(); }
      }).observe(document.body);
    }
  }

  core.lockScroll = function (locked) {
    document.documentElement.classList.toggle('ah-is-locked', locked);
    if (core.lenis) locked ? core.lenis.stop() : core.lenis.start();
  };

  core.scrollTo = function (target) {
    if (core.lenis) core.lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    else if (target.scrollIntoView) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    var target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    core.scrollTo(target);
  });

  if (!hasGsap || !finePointer || reduce) return;

  /* ---------- Custom cursor ---------- */
  var dot = document.querySelector('.ah-cursor');
  var ring = document.querySelector('.ah-cursor-ring');
  if (dot && ring) {
    document.documentElement.classList.add('ah-cursor-on');
    var dx = gsap.quickTo(dot, 'x', { duration: .12, ease: 'power3' });
    var dy = gsap.quickTo(dot, 'y', { duration: .12, ease: 'power3' });
    var rx = gsap.quickTo(ring, 'x', { duration: .5, ease: 'power3' });
    var ry = gsap.quickTo(ring, 'y', { duration: .5, ease: 'power3' });
    var shown = false;

    window.addEventListener('pointermove', function (e) {
      if (!shown) { shown = true; gsap.to([dot, ring], { opacity: 1, duration: .3 }); }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
    });
    document.documentElement.addEventListener('mouseleave', function () {
      shown = false; gsap.to([dot, ring], { opacity: 0, duration: .3 });
    });

    // Hover states: links/buttons grow the ring; data-cursor-label="View" turns it into a label badge.
    var HOVER = 'a, button, [data-cursor]';
    var labelEl = ring.querySelector('.ah-cursor-ring__label');
    document.addEventListener('pointerover', function (e) {
      if (!e.target.closest) return;
      var labelled = e.target.closest('[data-cursor-label]');
      // A link/button nested inside a labelled area (e.g. the flip button or social
      // links on a team card) gets the small hover ring: the big label badge would
      // sit right on top of it and hide what you're about to click.
      var control = e.target.closest(HOVER);
      if (labelled && control && control !== labelled && labelled.contains(control)) labelled = null;
      ring.classList.toggle('has-label', !!labelled);
      dot.classList.toggle('is-hidden', !!labelled);
      if (labelled && labelEl) labelEl.textContent = labelled.getAttribute('data-cursor-label');
      ring.classList.toggle('is-hover', !labelled && !!e.target.closest(HOVER));
    });
  }

  /* ---------- Magnetic elements ---------- */
  document.querySelectorAll('[data-magnetic]').forEach(function (el) {
    var xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'power3' });
    var yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'power3' });
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * .3);
      yTo((e.clientY - r.top - r.height / 2) * .35);
    });
    el.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
  });
})();
