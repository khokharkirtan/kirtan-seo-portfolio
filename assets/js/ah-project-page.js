/**
 * Aurem project details page — chapter and gallery reveals.
 * Depends on: core.js; gsap + ScrollTrigger optional.
 * Content is fully visible without JS. Elements are marked once bound, so the
 * Elementor editor can re-run this file.
 */
(function () {
  'use strict';

  var core = window.AuremCore || {};
  var reduce = !!core.reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof gsap === 'undefined' || !window.ScrollTrigger || reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  var fresh = function (sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel)).filter(function (el) {
      if (el.dataset.rv) return false;
      el.dataset.rv = '1';
      return true;
    });
  };
  // opacity only on the sticky column's children: a transform on the column would break sticky
  fresh('.ah-pstory .ah-sec-title, .ah-pgal .ah-sec-title, .ah-pfacts, .ah-pchap').forEach(function (el) {
    gsap.from(el, { y: 36, opacity: 0, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  fresh('.ah-pshot__img').forEach(function (el) {
    gsap.fromTo(el, { clipPath: 'inset(10% 6% 0% 6% round 28px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: true }
    });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
