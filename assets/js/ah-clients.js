/**
 * Aurem clients — animated SVG logo wall.
 * Scroll: tiles flip up from the centre, marks draw stroke-by-stroke, wordmarks rise.
 * Pointer: one ember glow travels the grid lines + each tile's interior.
 * Idle: a light glint sweeps a random tile every few seconds.
 * Depends on: gsap, ScrollTrigger, core.js. Logos are fully visible without JS.
 */
(function () {
  'use strict';

  var section = document.querySelector('.ah-clients');
  if (!section || typeof gsap === 'undefined' || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var core = window.AuremCore || {};
  var reduce = !!core.reduce;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || section).querySelectorAll(sel)); };
  var one = function (sel) { return section.querySelector(sel); };

  var wall = one('.ah-client-wall');
  var tiles = $$('.ah-client');

  if (fine) initGlow();
  if (reduce) return;

  /* ---------- Head + intro ---------- */
  gsap.timeline({ scrollTrigger: { trigger: one('.ah-clients__head'), start: 'top 88%' } })
    .from(one('.ah-clients__head .ah-rule'), { scaleX: 0, duration: 1.6, ease: 'expo.inOut' })
    .from($$('.ah-clients__head .ah-label'), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, '<.2');

  splitWordMasks(one('.ah-clients__title'));
  var stats = $$('.ah-clients__stats li');
  gsap.timeline({ scrollTrigger: { trigger: one('.ah-clients__title'), start: 'top 85%' }, defaults: { ease: 'expo.out' } })
    .from($$('.ah-clients__title .ah-mw__i'), { yPercent: 115, rotate: 6, stagger: .05, duration: 1.3 })
    .from(stats, {
      y: 40, opacity: 0, stagger: .1, duration: 1.1,
      onStart: function () { stats.forEach(function (s) { countUp(s.querySelector('[data-count]')); }); }
    }, '<.3');

  /* ---------- Wall reveal ---------- */
  var cols = getComputedStyle(wall).gridTemplateColumns.split(' ').length;
  var marks = tiles.map(function (t) { return t.querySelectorAll('.d'); });
  var fills = $$('.ah-client .f');
  var words = $$('.ah-client .t');

  gsap.set(fills, { opacity: 0 });
  gsap.timeline({ scrollTrigger: { trigger: wall, start: 'top 78%' } })
    .from(tiles, {
      rotationX: -80, yPercent: 30, opacity: 0, transformOrigin: '50% 100%',
      duration: 1.3, ease: 'expo.out',
      stagger: { grid: [Math.ceil(tiles.length / cols), cols], from: 'center', amount: .6 },
      clearProps: 'transform'
    })
    .from(marks.reduce(function (all, list) { return all.concat(Array.prototype.slice.call(list)); }, []), {
      strokeDashoffset: 1, duration: 1.4, ease: 'power2.inOut', stagger: .015
    }, '-=.8')
    .to(fills, { opacity: 1, duration: .6, stagger: .03 }, '-=.6')
    .from(words, { y: 14, opacity: 0, duration: 1, ease: 'expo.out', stagger: .05 }, '-=1.2')
    .from(one('.ah-client--cta .ah-client__cta'), { scale: .8, opacity: 0, duration: 1, ease: 'back.out(1.6)' }, '<')
    .call(startGlints);

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  /* ------------------------------------------------------------------ */

  function initGlow() {
    var raf = 0, ev = null;
    var update = function () {
      raf = 0;
      var w = wall.getBoundingClientRect();
      var x = ev.clientX - w.left, y = ev.clientY - w.top;
      wall.style.setProperty('--mx', x + 'px');
      wall.style.setProperty('--my', y + 'px');
      tiles.forEach(function (t) {
        t.style.setProperty('--cx', (x - t.offsetLeft) + 'px');
        t.style.setProperty('--cy', (y - t.offsetTop) + 'px');
      });
    };
    wall.addEventListener('pointermove', function (e) {
      ev = e;
      if (!raf) raf = requestAnimationFrame(update);
    });
    wall.addEventListener('pointerleave', function () {
      wall.style.setProperty('--mx', '-999px');
      wall.style.setProperty('--my', '-999px');
      tiles.forEach(function (t) { t.style.setProperty('--cx', '-999px'); t.style.setProperty('--cy', '-999px'); });
    });
  }

  var glinting = false;
  function startGlints() {
    if (glinting) return;
    glinting = true;
    var logos = tiles.filter(function (t) { return !t.classList.contains('ah-client--cta'); });
    var last = -1;
    (function next() {
      gsap.delayedCall(2.4, function () {
        var i;
        do { i = Math.floor(Math.random() * logos.length); } while (i === last && logos.length > 1);
        last = i;
        var t = logos[i];
        if (!t.matches(':hover')) {
          t.classList.remove('is-glint');
          void t.offsetWidth; // restart the CSS animation
          t.classList.add('is-glint');
        }
        next();
      });
    })();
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
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    })(el);
  }
})();
