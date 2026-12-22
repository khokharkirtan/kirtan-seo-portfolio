/**
 * Aurem services page — hero intro, sticky sub-nav scrollspy, discipline chapters,
 * drawn process timeline, tools marquee, testimonial rotator.
 * Depends on: core.js, nav.js; gsap + ScrollTrigger optional; ah-hero-gl.js (optional shader).
 * Content is fully visible without JS; the rotator and sub-nav links work without GSAP.
 * Shared by the Services Hero, Chapters, Timeline, Tools and Testimonials widgets (the
 * Packages and CTA widgets come from ah-service-page.js). Each part runs only when its
 * markup is on the page and marks what it has bound, so the Elementor editor can re-run it.
 */
(function () {
  'use strict';

  var hasGsap = typeof gsap !== 'undefined' && !!window.ScrollTrigger;
  var core = window.AuremCore || {};
  var reduce = !!core.reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animate = hasGsap && !reduce;
  var editor = document.body.classList.contains('elementor-editor-active');
  var one = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  $$('.ah-quotes').forEach(initQuotes);
  if (hasGsap) $$('.ah-chapters').forEach(initSubnav);
  $$('.ah-tools').forEach(initTools);

  if (!animate) {
    if (one('.ah-shero') && window.AuremHeroGL) window.AuremHeroGL.uniforms.uIntro.value = 1;
    $$('.ah-flow').forEach(function (sec) {
      $$('.ah-step2', sec).forEach(function (s) { s.classList.add('is-active'); });
      $$('.ah-flow__line i', sec).forEach(function (i) { i.style.transform = 'scaleY(1)'; });
    });
    return;
  }

  $$('.ah-shero').forEach(intro);
  $$('.ah-ch').forEach(chapter);
  $$('.ah-flow').forEach(flow);
  reveals();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  /* ================================================================== */

  function bind(el, key) { key = key || 'bound'; if (el.dataset[key]) return false; el.dataset[key] = '1'; return true; }
  function alive(el) { return document.documentElement.contains(el); }
  function fresh(list) { return list.filter(function (el) { if (el.dataset.rv) return false; el.dataset.rv = '1'; return true; }); }

  /* ---------- Hero ---------- */
  function intro(sec) {
    if (!bind(sec)) return;
    var title = one('.ah-shero__title', sec);
    splitWordMasks(title);
    var gl = window.AuremHeroGL;
    var stats = $$('.ah-shero__stats [data-count]', sec);
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (gl && one('.ah-gl', sec)) tl.to(gl.uniforms.uIntro, { value: 1, duration: 2.4, ease: 'power2.out' }, 0);
    if (!editor) tl.from($$('.ah-reveal-nav'), { y: -30, opacity: 0, stagger: .08, duration: 1.1, clearProps: 'transform,opacity' }, .1);
    tl.from($$('.ah-crumbs, .ah-eyebrow', sec), { y: 20, opacity: 0, stagger: .08, duration: 1 }, .2);
    if (title) tl.from($$('.ah-mw__i', title), { yPercent: 115, rotate: 7, stagger: .045, duration: 1.3 }, .3);
    tl.from($$('.ah-shero__lead', sec), { y: 30, opacity: 0, duration: 1.1 }, '-=.9')
      .from($$('.ah-shero__stats li', sec), { y: 30, opacity: 0, stagger: .08, duration: 1, onStart: function () { stats.forEach(countUp); } }, '<.1')
      .from($$('.ah-jump li', sec), { y: 40, opacity: 0, stagger: .06, duration: 1.1, clearProps: 'transform,opacity' }, '<.1');
  }

  /* ---------- Sticky sub-nav: sliding pill + scrollspy + progress ---------- */
  function initSubnav(wrap) {
    if (!bind(wrap, 'navBound')) return;
    var pill = one('.ah-subnav__pill', wrap);
    if (!pill) return;
    var ind = one('.ah-subnav__ind', pill);
    var bar = one('.ah-subnav__progress i', pill);
    var links = $$('.ah-subnav__link', pill);
    var chapters = links.map(function (a) {
      var id = (a.getAttribute('href') || '').split('#')[1];
      return id ? document.getElementById(id) : null;
    });
    var current = -1;

    var place = function (i, instant) {
      if (!ind) return;
      if (i < 0) { gsap.to(ind, { opacity: 0, duration: .3 }); return; }
      var a = links[i];
      gsap.to(ind, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: instant ? 0 : .6, ease: 'power3.out' });
      // keep the active link visible when the pill scrolls sideways on phones
      if (pill.scrollWidth > pill.clientWidth) pill.scrollTo({ left: a.offsetLeft - 40, behavior: 'smooth' });
    };
    var setActive = function (i) {
      if (i === current) return;
      current = i;
      links.forEach(function (a, k) { a.classList.toggle('is-active', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      place(i);
    };
    if (ind) gsap.set(ind, { opacity: 0 });

    chapters.forEach(function (ch, i) {
      if (!ch) return;
      ScrollTrigger.create({
        trigger: ch, start: 'top 55%', end: 'bottom 55%',
        onToggle: function (self) { if (self.isActive) setActive(i); }
      });
    });
    var first = chapters.filter(Boolean)[0];
    if (first) ScrollTrigger.create({ trigger: first, start: 'top 55%', onLeaveBack: function () { setActive(-1); } });
    if (bar) ScrollTrigger.create({
      trigger: wrap, start: 'top 120px', end: 'bottom bottom',
      onUpdate: function (self) { gsap.set(bar, { scaleX: self.progress }); }
    });

    var onResize = function () { if (!alive(wrap)) { window.removeEventListener('resize', onResize); return; } if (current > -1) place(current, true); };
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
  }

  /* ---------- Chapters ---------- */
  function chapter(ch) {
    if (!bind(ch)) return;
    var fig = one('.ah-ch__img', ch);
    var img = fig && one('img', fig);
    var body = one('.ah-ch__body', ch);
    var title = one('.ah-ch__title', ch);
    splitWordMasks(title);

    if (fig) {
      // image grows from a floating pill into the brand arch as it enters
      gsap.fromTo(fig,
        { clipPath: 'inset(18% 16% 18% 16% round 999px 999px 999px 999px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 28px 28px)', ease: 'none',
          scrollTrigger: { trigger: ch, start: 'top 85%', end: 'center 55%', scrub: true } });
      if (img) gsap.fromTo(img, { yPercent: -7, scale: 1.12 }, {
        yPercent: 7, scale: 1, ease: 'none',
        scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
    var big = one('.ah-ch__big', ch);
    if (big) gsap.fromTo(big, { yPercent: 40 }, {
      yPercent: -40, ease: 'none',
      scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true }
    });

    var result = one('.ah-ch__result', ch);
    if (result) gsap.from(result, {
      y: 60, opacity: 0, rotate: ch.classList.contains('ah-ch--flip') ? -6 : 6, duration: 1.3, ease: 'expo.out',
      scrollTrigger: { trigger: fig || ch, start: 'top 55%' },
      onStart: function () { countUp(one('[data-count]', result)); }
    });

    if (!body) return;
    var tl = gsap.timeline({ scrollTrigger: { trigger: body, start: 'top 75%' }, defaults: { ease: 'expo.out' } });
    var kicker = one('.ah-ch__kicker', body);
    if (kicker) tl.from(kicker, { y: 20, opacity: 0, duration: 1 });
    if (title) tl.from($$('.ah-mw__i', title), { yPercent: 115, rotate: 6, stagger: .06, duration: 1.3 }, '<.05');
    var text = $$('.ah-ch__tag, .ah-ch__desc', body);
    if (text.length) tl.from(text, { y: 30, opacity: 0, stagger: .1, duration: 1.1 }, '<.2');
    var items = $$('.ah-ch__list li', body);
    if (items.length) {
      tl.fromTo(items, { backgroundSize: '0% 1px' }, { backgroundSize: '100% 1px', stagger: .06, duration: 1.2, ease: 'expo.inOut' }, '<.2')
        .from(items, { x: -16, opacity: 0, stagger: .06, duration: .9, clearProps: 'transform,opacity' }, '<');
    }
    var meta = $$('.ah-ch__meta > div', body);
    if (meta.length) tl.from(meta, { y: 24, opacity: 0, stagger: .08, duration: 1 }, '<.3');
    var tools = $$('.ah-ch__tools span', body);
    if (tools.length) tl.from(tools, { scale: .6, opacity: 0, stagger: .04, duration: .7, ease: 'back.out(2)' }, '<.2');
    var links = $$('.ah-link', body);
    if (links.length) tl.from(links, { y: 16, opacity: 0, stagger: .08, duration: .9, clearProps: 'transform,opacity' }, '<.2');
  }

  /* ---------- Process timeline ---------- */
  function flow(sec) {
    if (!bind(sec)) return;
    var track = one('.ah-flow__track', sec);
    if (!track) return;
    var line = one('.ah-flow__line i', sec);
    if (line) gsap.fromTo(line, { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: track, start: 'top 60%', end: 'bottom 60%', scrub: .4 }
    });
    $$('.ah-step2', sec).forEach(function (step) {
      ScrollTrigger.create({
        trigger: step, start: 'top 60%',
        onEnter: function () { step.classList.add('is-active'); },
        onLeaveBack: function () { step.classList.remove('is-active'); }
      });
      gsap.from(step.querySelectorAll('.ah-step2__when, .ah-step2__title, .ah-step2__text, .ah-step2__out'), {
        x: 30, opacity: 0, stagger: .07, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: step, start: 'top 80%' }
      });
    });
  }

  /* ---------- Tools marquee: speeds up with scroll velocity ---------- */
  function initTools(sec) {
    if (!bind(sec) || !hasGsap || reduce) return;
    var tracks = $$('.ah-tools__track', sec);
    var t;
    ScrollTrigger.create({
      trigger: sec, start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) {
        var boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 5);
        tracks.forEach(function (tr) { tr.getAnimations().forEach(function (a) { a.playbackRate = boost; }); });
        clearTimeout(t);
        t = setTimeout(function () { tracks.forEach(function (tr) { tr.getAnimations().forEach(function (a) { a.playbackRate = 1; }); }); }, 160);
      }
    });
  }

  /* ---------- Testimonials (works without GSAP) ---------- */
  function initQuotes(sec) {
    if (!bind(sec)) return;
    var stage = one('.ah-quotes__stage', sec);
    var quotes = $$('.ah-quote', sec);
    var dots = $$('.ah-quotes__dot', sec);
    if (quotes.length < 2 || (stage && stage.classList.contains('is-static'))) return;
    var delay = +(sec.dataset.delay || 7);
    var i = Math.max(0, quotes.findIndex(function (q) { return q.classList.contains('is-active'); }));
    var bar = null, inView = !hasGsap, paused = false, auto = sec.dataset.auto !== '0';
    if (animate) quotes.forEach(function (q) { splitWordMasks(one('blockquote', q)); });

    function show(n, dir) {
      if (n === i && bar) return;
      var prev = quotes[i], next = quotes[n];
      i = n;
      dots.forEach(function (d, k) {
        d.classList.toggle('is-active', k === n);
        d.setAttribute('aria-selected', String(k === n));
        var f = one('i', d); if (f) f.style.setProperty('--p', 0);
      });
      if (animate && prev !== next) {
        gsap.to(prev, { opacity: 0, y: -20 * (dir || 1), duration: .4, ease: 'power2.in', onComplete: function () { prev.classList.remove('is-active'); gsap.set(prev, { clearProps: 'all' }); } });
        next.classList.add('is-active');
        gsap.fromTo(next, { opacity: 0, y: 0 }, { opacity: 1, duration: .01, delay: .35 });
        gsap.fromTo($$('.ah-mw__i', next), { yPercent: 110 * (dir || 1) }, { yPercent: 0, stagger: .025, duration: 1, ease: 'expo.out', delay: .35 });
        var cap = one('figcaption', next);
        if (cap) gsap.fromTo(cap, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'expo.out', delay: .6 });
      } else {
        quotes.forEach(function (q) { q.classList.toggle('is-active', q === next); });
      }
      timer();
    }
    function timer() {
      if (!auto || !hasGsap) return;
      if (bar) bar.kill();
      if (!alive(sec)) return;
      var fill = dots[i] && one('i', dots[i]);
      var o = { p: 0 };
      bar = gsap.to(o, {
        p: 1, duration: delay, ease: 'none', paused: paused || !inView || editor,
        onUpdate: function () { if (fill) fill.style.setProperty('--p', o.p.toFixed(3)); },
        onComplete: function () { show((i + 1) % quotes.length, 1); }
      });
    }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k, k > i ? 1 : -1); }); });
    $$('.ah-quotes__arrow', sec).forEach(function (b) {
      b.addEventListener('click', function () {
        var dir = +b.getAttribute('data-dir');
        show((i + dir + quotes.length) % quotes.length, dir);
      });
    });
    sec.addEventListener('pointerenter', function () { paused = true; if (bar) bar.pause(); });
    sec.addEventListener('pointerleave', function () { paused = false; if (bar && inView && !editor) bar.resume(); });
    if (hasGsap) ScrollTrigger.create({
      trigger: sec, start: 'top 80%', end: 'bottom top',
      onToggle: function (self) { inView = self.isActive; if (!bar) return; if (inView && !paused && !editor) bar.resume(); else bar.pause(); }
    });
    timer();
  }

  /* ---------- Heads, section titles ---------- */
  function reveals() {
    var scope = '.ah-flow, .ah-quotes, .ah-tools';
    fresh($$('.ah-head').filter(function (h) { return h.closest(scope); })).forEach(function (head) {
      var rule = one('.ah-rule', head);
      var tl = gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 88%' } });
      if (rule) tl.from(rule, { scaleX: 0, duration: 1.6, ease: 'expo.inOut' });
      tl.from($$('.ah-label', head), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, rule ? '<.2' : 0);
    });
    fresh($$('.ah-sec-title').filter(function (t) { return t.closest(scope); })).forEach(function (t) {
      splitWordMasks(t);
      gsap.from($$('.ah-mw__i', t), { yPercent: 115, rotate: 6, stagger: .05, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%' } });
    });
    fresh($$('.ah-sec-lead, .ah-flow__side > .ah-link').filter(function (p) { return p.closest(scope); })).forEach(function (p) {
      gsap.from(p, { y: 24, opacity: 0, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: p, start: 'top 90%' } });
    });
  }

  /* ---------- helpers ---------- */
  function countUp(el) {
    if (!el || el.dataset.done) return;
    el.dataset.done = '1';
    var dec = +(el.dataset.decimals || 0), target = +el.dataset.count, o = { v: 0 };
    gsap.to(o, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = dec ? (o.v / Math.pow(10, dec)).toFixed(dec) : Math.round(o.v); } });
  }

  function splitWordMasks(el) {
    if (!el || el.dataset.split) return;
    el.dataset.split = '1';
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var outer = document.createElement('span'); outer.className = 'ah-mw';
            var inner = document.createElement('span'); inner.className = 'ah-mw__i';
            inner.textContent = part; outer.appendChild(inner); frag.appendChild(outer);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      });
    })(el);
  }
})();
