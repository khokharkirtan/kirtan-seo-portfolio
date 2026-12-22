/**
 * Aurem about — scroll-driven motion (GSAP + ScrollTrigger, classic script).
 * Depends on: gsap, ScrollTrigger, core.js. Optional: window.AuremAboutGL from about-gl.js.
 * Content is fully visible without JS; every hidden state is set here, never in CSS.
 */
(function () {
  'use strict';

  var section = document.querySelector('.ah-about');
  if (!section || typeof gsap === 'undefined' || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var q = gsap.utils.selector(section);
  var one = function (sel) { return q(sel)[0]; };
  var core = window.AuremCore || {};
  var reduce = !!core.reduce;
  var gl = window.AuremAboutGL;

  splitWords(one('.ah-statement'));
  gsap.to(q('.ah-about__badge > svg'), { rotation: 360, duration: 18, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });

  if (reduce) {
    if (gl) gl.uniforms.uReveal.value = 1;
    return;
  }

  initTicker();

  /* ---------- Head: rule draws, labels rise ---------- */
  gsap.timeline({ scrollTrigger: { trigger: one('.ah-about__head'), start: 'top 88%' } })
    .from(one('.ah-rule'), { scaleX: 0, duration: 1.6, ease: 'expo.inOut' })
    .from(q('.ah-about__head .ah-label'), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, '<.2');

  /* ---------- Statement: words light up with the scroll ---------- */
  var statement = one('.ah-statement');
  gsap.fromTo(q('.ah-statement .ah-sw'), { opacity: .12 }, {
    opacity: 1, ease: 'none', stagger: .05,
    scrollTrigger: { trigger: statement, start: 'top 82%', end: 'bottom 45%', scrub: .6 }
  });
  gsap.from(statement, {
    y: 60, ease: 'none',
    scrollTrigger: { trigger: statement, start: 'top bottom', end: 'top 45%', scrub: true }
  });
  gsap.from(q('.ah-pill'), {
    scale: 0, rotate: -40, stagger: .25, duration: 1.1, ease: 'back.out(2)',
    scrollTrigger: { trigger: statement, start: 'top 65%' }
  });

  /* ---------- Visual: arch wipes up, orb blooms, year counts in ---------- */
  var arch = one('.ah-about__arch');
  var year = one('[data-year]');
  var yearObj = { v: +year.dataset.year - 14 };
  var visualTl = gsap.timeline({ scrollTrigger: { trigger: arch, start: 'top 82%' }, defaults: { ease: 'expo.out' } });
  visualTl
    .fromTo(arch, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' })
    .from(q('.ah-about__arch-label > *'), { yPercent: 100, opacity: 0, stagger: .1, duration: 1.1 }, '-=.6')
    .to(yearObj, {
      v: +year.dataset.year, duration: 1.6, ease: 'power3.out',
      onUpdate: function () { year.textContent = Math.round(yearObj.v); }
    }, '<')
    .from(one('.ah-about__float'), { x: 60, opacity: 0, duration: 1.3 }, '<.1')
    .from(one('.ah-about__badge'), { scale: 0, rotate: -120, duration: 1.3, ease: 'back.out(1.7)' }, '<.1');
  if (gl) visualTl.to(gl.uniforms.uReveal, { value: 1, duration: 2.2, ease: 'power2.out' }, .5);

  // Orb spins with scroll progress and gets "wobblier" with scroll speed
  if (gl) {
    ScrollTrigger.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) {
        gl.scrollSpin = self.progress * Math.PI * 1.5;
        var amp = .09 + Math.min(Math.abs(self.getVelocity()) / 5000, .13);
        gsap.to(gl.uniforms.uAmp, { value: amp, duration: .4, overwrite: true, onComplete: settle });
      }
    });
  }
  function settle() { gsap.to(gl.uniforms.uAmp, { value: .09, duration: 1.2, ease: 'power2.out' }); }

  gsap.fromTo(one('.ah-about__float'), { y: 40 }, {
    y: -40, ease: 'none', immediateRender: false,
    scrollTrigger: { trigger: one('.ah-about__grid'), start: 'top bottom', end: 'bottom top', scrub: true }
  });

  /* ---------- Content column ---------- */
  gsap.from(one('.ah-about__lead'), {
    y: 40, opacity: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: one('.ah-about__lead'), start: 'top 88%' }
  });

  q('.ah-value').forEach(function (li) {
    gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 90%' }, defaults: { ease: 'expo.out' } })
      .fromTo(li, { backgroundSize: '0% 1px' }, { backgroundSize: '100% 1px', duration: 1.4, ease: 'expo.inOut' })
      // clearProps hands transforms back to CSS so the :hover shifts keep working
      .from(li.querySelectorAll('.ah-value__num, .ah-value__title, .ah-value__text'), { y: 28, opacity: 0, stagger: .08, duration: 1.1, clearProps: 'transform,opacity' }, '<.15')
      .from(li.querySelector('.ah-value__icon'), { scale: 0, rotate: -90, duration: 1, ease: 'back.out(2)', clearProps: 'transform' }, '<.2');
  });

  var stats = q('.ah-stat');
  gsap.from(stats, {
    y: 40, opacity: 0, stagger: .12, duration: 1.1, ease: 'expo.out',
    scrollTrigger: {
      trigger: one('.ah-stats'), start: 'top 88%',
      onEnter: function () { stats.forEach(function (s) { countUp(s.querySelector('[data-count]')); }); }
    }
  });

  gsap.from(one('.ah-about__cta'), {
    y: 30, opacity: 0, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: one('.ah-about__cta'), start: 'top 92%' }
  });

  /* ---------- Capabilities band: scroll-scrubbed + velocity skew ---------- */
  var band = one('.ah-band');
  if (band) initBand();
  function initBand() {
  var tracks = q('.ah-band__track');
  gsap.fromTo(tracks[0], { xPercent: 0 }, {
    xPercent: -28, ease: 'none',
    scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: .5 }
  });
  if (tracks[1]) {
    gsap.fromTo(tracks[1], { xPercent: -28 }, {
      xPercent: 0, ease: 'none',
      scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: .5 }
    });
  }
  var skew = { v: 0 };
  var setSkew = gsap.quickSetter(tracks, 'skewX', 'deg');
  var clampSkew = gsap.utils.clamp(-10, 10);
  ScrollTrigger.create({
    trigger: band, start: 'top bottom', end: 'bottom top',
    onUpdate: function (self) {
      var s = clampSkew(self.getVelocity() / -350);
      if (Math.abs(s) > Math.abs(skew.v)) {
        skew.v = s;
        gsap.to(skew, { v: 0, duration: .9, ease: 'power3', overwrite: true, onUpdate: function () { setSkew(skew.v); } });
      }
    }
  });
  }

  /* ---------- Ambient glows drift ---------- */
  gsap.to(q('.ah-about__glow'), {
    yPercent: function (i) { return i ? -30 : 30; }, ease: 'none',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  /* ------------------------------------------------------------------ */

  function splitWords(el) {
    if (!el) return;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'ah-sw';
            s.textContent = part;
            frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains('ah-pill')) {
          walk(n);
        }
      });
    })(el);
  }

  function initTicker() {
    var list = one('.ah-ticker__list');
    if (!list || list.children.length < 2) return;
    var count = list.children.length;
    var clone = list.children[0].cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    list.appendChild(clone);
    var idx = 0;
    (function loop() {
      gsap.delayedCall(2.6, function () {
        idx++;
        gsap.to(list, {
          yPercent: -100 * idx / (count + 1), duration: .9, ease: 'expo.inOut',
          onComplete: function () { if (idx === count) { idx = 0; gsap.set(list, { yPercent: 0 }); } }
        });
        loop();
      });
    })();
  }

  function countUp(el) {
    if (!el || el.dataset.done) return;
    el.dataset.done = '1';
    var target = +el.dataset.count, o = { v: 0 };
    gsap.to(o, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
  }
})();
