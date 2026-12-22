/**
 * Aurem hero — intro & interactions (GSAP, classic script).
 * Depends on: gsap, core.js. Optional: ScrollTrigger, window.AuremHeroGL from hero-gl.js.
 */
(function () {
  'use strict';

  var wrap = document.querySelector('.ah-hero-wrap');
  if (!wrap) return;
  wrap.classList.add('ah-js');

  var $ = function (sel, ctx) { return (ctx || wrap).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || wrap).querySelectorAll(sel)); };

  var core = window.AuremCore || { lockScroll: function () {}, reduce: false, finePointer: false };
  var reduce = core.reduce;
  var preloader = $('.ah-preloader');
  // The theme's site-wide preloader is covering the page: drop this one so the
  // visitor never sits through two, and start the intro as that one lifts.
  var sitePre = document.documentElement.classList.contains('ah-pre-lock');
  if (sitePre && preloader) {
    preloader.parentNode.removeChild(preloader);
    preloader = null;
  }

  loadPortrait();

  if (typeof gsap === 'undefined') {
    if (preloader) preloader.style.display = 'none';
    return;
  }

  // Scope every GSAP selector string to the hero so other sections are never touched.
  var q = gsap.utils.selector(wrap);
  var gl = window.AuremHeroGL;

  splitChars($('.ah-headline'));
  initStories();
  // nav indicator, hide-on-scroll and the menu live in nav.js (shared by every page)
  if (core.finePointer && !reduce) initParallax();
  gsap.to(q('.ah-badge > svg'), { rotation: 360, duration: 18, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });

  if (reduce) {
    if (preloader) preloader.style.display = 'none';
    if (gl) gl.uniforms.uIntro.value = 1;
    startStories();
    initScrollOut();
    scrollToHash();
  } else {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    if (sitePre && document.documentElement.classList.contains('ah-pre-lock')) {
      hideIntroTargets();
      document.addEventListener('aurem:preloaded', playIntro, { once: true });
    } else {
      playIntro();
    }
  }

  // Hold the intro's elements in their start state while the site preloader
  // is up, so nothing flashes in its final position before the reveal.
  function hideIntroTargets() {
    gsap.set(q('.ah-reveal-nav, .ah-eyebrow, .ah-lead, .ah-actions, .ah-meta, .ah-card, .ah-bigtype'), { opacity: 0 });
    gsap.set(q('.ah-portrait__frame'), { clipPath: 'inset(100% 0% 0% 0%)' });
  }

  /* ------------------------------------------------------------------ */

  // Arriving from another page via index.html#work etc.: the intro resets scroll to the
  // top, so glide to the section once the page is unlocked.
  function scrollToHash() {
    if (!location.hash || location.hash.length < 2) return;
    var target;
    try { target = document.querySelector(location.hash); } catch (e) { return; }
    if (!target) return;
    setTimeout(function () {
      if (core.scrollTo) core.scrollTo(target);
      else target.scrollIntoView();
    }, 200);
  }

  function loadPortrait() {
    var img = $('.ah-portrait__frame img');
    if (!img || !img.dataset.src) return;
    img.onload = function () { img.classList.add('is-loaded'); };
    img.onerror = function () {
      if (img.dataset.fallback && img.src !== img.dataset.fallback) img.src = img.dataset.fallback;
      else img.style.display = 'none';
    };
    img.src = img.dataset.src;
  }

  function splitChars(root) {
    if (!root) return;
    $$('.ah-word', root).forEach(function (word) {
      Array.prototype.slice.call(word.childNodes).forEach(function (node) {
        if (node.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        Array.from(node.textContent).forEach(function (c) {
          var s = document.createElement('span');
          s.className = 'ah-char';
          s.textContent = c;
          frag.appendChild(s);
        });
        node.parentNode.replaceChild(frag, node);
      });
    });
  }

  function playIntro() {
    var num = $('.ah-preloader__num');
    var counter = { v: 0 };
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    // Preloader switched off in the widget (and always in the Elementor editor): reveal at once.
    if (!preloader || !num) {
      tl.call(scrollToHash).addLabel('reveal', 0);
    } else {
    core.lockScroll(true);
    tl.to(counter, {
        v: 100, duration: 1.8, ease: 'power2.inOut',
        onUpdate: function () { num.textContent = String(Math.round(counter.v)).padStart(3, '0'); }
      })
      .to(q('.ah-preloader__bar i'), { scaleX: 1, duration: 1.8, ease: 'power2.inOut' }, 0)
      .to(q('.ah-preloader__inner'), { yPercent: -30, opacity: 0, duration: .6, ease: 'power2.in' })
      .to(preloader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, '-=.15')
      .set(preloader, { display: 'none' })
      .call(function () { core.lockScroll(false); scrollToHash(); })
      .addLabel('reveal', '-=.75');
    }

    if (gl) tl.to(gl.uniforms.uIntro, { value: 1, duration: 2.4, ease: 'power2.out' }, 'reveal-=.3');

    tl.fromTo(q('.ah-portrait__frame'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }, 'reveal')
      .fromTo(q('.ah-portrait__frame img'), { scale: 1.4 }, { scale: 1, duration: 2.2 }, 'reveal+=.2')
      .fromTo(q('.ah-portrait__ring'), { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: 1.6 }, 'reveal+=.6')
      .fromTo(q('.ah-portrait__glow'), { opacity: 0 }, { opacity: 1, duration: 2 }, 'reveal+=.4')
      .fromTo(q('.ah-reveal-nav'), { y: -30, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, duration: 1.1 }, 'reveal+=.3')
      .fromTo(q('.ah-eyebrow'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 'reveal+=.35')
      .fromTo(q('.ah-headline .ah-char'), { yPercent: 118, rotate: 9 }, { yPercent: 0, rotate: 0, stagger: .016, duration: 1.3 }, 'reveal+=.4')
      .fromTo(q('.ah-swoosh path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: .15, duration: 1.1, ease: 'power3.inOut' }, '-=.55')
      .fromTo(q('.ah-lead, .ah-actions, .ah-meta'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, duration: 1.1 }, '<-.4')
      .fromTo(q('.ah-card'), { x: 70, opacity: 0 }, { x: 0, opacity: 1, stagger: .14, duration: 1.3, onStart: startStories }, '<')
      .fromTo(q('.ah-badge'), { scale: 0, rotate: -120 }, { scale: 1, rotate: 0, duration: 1.3, ease: 'back.out(1.7)' }, '<.1')
      .fromTo(q('.ah-bigtype'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.6 }, '<')
      .call(initScrollOut);
  }

  /* ---------- Hero drifts away as the next section arrives ---------- */
  function initScrollOut() {
    if (!window.ScrollTrigger || reduce) return;
    var tl = gsap.timeline({
      scrollTrigger: { trigger: wrap, start: 'top top', end: 'bottom top', scrub: true }
    });
    tl.to(q('.ah-hero__content'), { yPercent: -18, opacity: .15, ease: 'none' }, 0)
      .to(q('.ah-portrait'), { yPercent: 12, scale: .94, ease: 'none' }, 0)
      .to(q('.ah-side'), { yPercent: -30, opacity: 0, ease: 'none' }, 0)
      .to(q('.ah-bigtype'), { xPercent: -8, ease: 'none' }, 0);
  }

  /* ---------- Story card: auto-advancing highlights ---------- */
  var storyPlay = function () {};
  var storyStarted = false;
  function startStories() {
    if (storyStarted) return;
    storyStarted = true;
    storyPlay(0);
  }

  function initStories() {
    var card = $('.ah-story');
    if (!card) return;
    var slides = $$('.ah-story__slide', card);
    var bars = $$('.ah-story__bars i', card);
    var current = 0, barTween;

    storyPlay = function (n) {
      current = n;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === n); });
      bars.forEach(function (b, k) { gsap.set(b, { scaleX: k < n ? 1 : 0 }); });

      var slide = slides[n];
      countUp($('[data-count]', slide));
      gsap.fromTo($$('.ah-story__num, .ah-story__text', slide),
        { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, duration: .8, ease: 'power3.out' });

      if (barTween) barTween.kill();
      barTween = gsap.fromTo(bars[n], { scaleX: 0 }, {
        scaleX: 1, duration: reduce ? 7 : 4.5, ease: 'none',
        onComplete: function () { storyPlay((current + 1) % slides.length); }
      });
    };

    card.addEventListener('click', function () {
      if (storyStarted) storyPlay((current + 1) % slides.length);
    });
  }

  function countUp(el) {
    if (!el) return;
    var target = +el.dataset.count;
    if (reduce) { el.textContent = target; return; }
    var o = { v: 0 };
    gsap.to(o, { v: target, duration: 1.4, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
  }

  /* ---------- Pointer parallax / 3D tilt ---------- */
  function initParallax() {
    var frame = $('.ah-portrait__frame'), content = $('.ah-hero__content'), side = $('.ah-side');
    // Tilt lives on the frame; x/y drift on the ring+glow so it never fights the scroll-out tween.
    var drift = $$('.ah-portrait__frame, .ah-portrait__ring, .ah-portrait__glow, .ah-badge');
    var px = gsap.quickTo(drift, 'x', { duration: 1.2, ease: 'power3' });
    var py = gsap.quickTo(drift, 'y', { duration: 1.2, ease: 'power3' });
    var ry = gsap.quickTo(frame, 'rotationY', { duration: 1.2, ease: 'power3' });
    var rx = gsap.quickTo(frame, 'rotationX', { duration: 1.2, ease: 'power3' });
    var cx = gsap.quickTo(content, 'x', { duration: 1.4, ease: 'power3' });
    var sx = side ? gsap.quickTo(side, 'x', { duration: 1.4, ease: 'power3' }) : null;

    wrap.addEventListener('pointermove', function (e) {
      var r = wrap.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - .5;
      var ny = (e.clientY - r.top) / r.height - .5;
      px(nx * 30); py(ny * 14);
      ry(nx * 8); rx(-ny * 5);
      cx(nx * -14);
      if (sx) sx(nx * -20);
    });
  }
})();
