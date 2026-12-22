/**
 * Aurem footer — curtain reveal (desktop), live studio clock, proximity-weight wordmark,
 * scroll-progress back-to-top ring, entrance animations.
 * Depends on: core.js; gsap + ScrollTrigger optional (clock, reveal and back-to-top work without them).
 */
(function () {
  'use strict';

  var wrap = document.querySelector('.ah-footer-wrap');
  var footer = wrap && wrap.querySelector('.ah-footer');
  if (!footer) return;

  var one = function (sel) { return footer.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(footer.querySelectorAll(sel)); };
  var core = window.AuremCore || {};
  var reduce = !!core.reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof gsap !== 'undefined' && !!window.ScrollTrigger;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  // Behaviour switches from the Footer widget (data-* on .ah-footer-wrap); default on.
  var flag = function (name) { return wrap.getAttribute('data-' + name) !== 'no'; };

  /* ---------- Curtain reveal ----------
     Only when the footer fits in one screen. It's pinned to the bottom, so overflow is
     lost from the top — allow that to eat into the (empty) top padding, never content. */
  var desktop = window.matchMedia('(min-width: 1024px)');
  var inner = one('.ah-footer__inner');
  var state = '';
  function layout() {
    var h = footer.offsetHeight;
    var spare = parseFloat(getComputedStyle(inner).paddingTop) * .8;
    var on = flag('reveal') && desktop.matches && !reduce && h - spare <= window.innerHeight;
    var next = on + ':' + h;
    if (next === state) return;
    state = next;
    wrap.classList.toggle('is-reveal', on);
    wrap.style.setProperty('--fh', h + 'px');
    if (hasGsap) ScrollTrigger.refresh();
  }
  layout();
  var resizeT;
  window.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(layout, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

  /* ---------- Live studio clock (Dhaka) ---------- */
  var timeEl = one('.ah-footer__time time');
  var status = one('.ah-footer__status');
  var statusText = one('.ah-footer__status-text');
  // Set per site from the Footer widget (data-* on .ah-footer__clock).
  var clock = one('.ah-footer__clock') || { dataset: {} };
  var TZ = clock.dataset.tz || 'Asia/Dhaka';
  var WEEKEND = (clock.dataset.weekend || 'Fri,Sat').split(',');
  var OPEN = +(clock.dataset.open || 9), CLOSE = +(clock.dataset.close || 19);
  var OPEN_TEXT = clock.dataset.openText || 'Studio open · Dhaka, GMT+6';
  var CLOSED_TEXT = clock.dataset.closedText || 'Studio closed · we reply by 10:00';
  var SECONDS = clock.dataset.seconds !== 'no';
  var fmtTime = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  var fmtDay = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short' });
  function tick() {
    var now = new Date();
    var p = {};
    fmtTime.formatToParts(now).forEach(function (x) { p[x.type] = x.value; });
    var h = +p.hour % 24; // some engines report midnight as "24"
    var hh = String(h).padStart(2, '0');
    timeEl.textContent = hh + ':' + p.minute;
    if (SECONDS) {
      var sec = document.createElement('span');
      sec.textContent = ':' + p.second;
      timeEl.appendChild(sec);
    }
    timeEl.setAttribute('datetime', hh + ':' + p.minute + ':' + p.second);
    var day = fmtDay.format(now);
    var open = WEEKEND.indexOf(day) < 0 && h >= OPEN && h < CLOSE;
    if (status) status.classList.toggle('is-open', open);
    if (statusText) statusText.textContent = open ? OPEN_TEXT : CLOSED_TEXT;
  }
  if (timeEl) { tick(); setInterval(tick, 1000); }

  /* ---------- Back to top + page progress ring ---------- */
  var topBtn = one('.ah-totop');
  if (topBtn) {
    topBtn.addEventListener('click', function () {
      if (core.lenis) core.lenis.scrollTo(0, { duration: 2.2 });
      else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    var raf = 0;
    var progress = function () {
      raf = 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      topBtn.style.setProperty('--p', (1 - p).toFixed(4));
    };
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(progress); }, { passive: true });
    progress();
  }

  if (!hasGsap || reduce) return;

  /* ---------- Wordmark: letters thicken near the cursor ---------- */
  var letters = $$('.ah-fl');
  var brand = one('.ah-footer__brand');
  if (flag('proximity') && window.matchMedia('(hover: hover) and (pointer: fine)').matches && letters.length) {
    var raf2 = 0, mx = 0;
    var weigh = function () {
      raf2 = 0;
      var reach = brand.offsetWidth * .32;
      letters.forEach(function (l) {
        var r = l.getBoundingClientRect();
        var d = Math.abs(mx - (r.left + r.width / 2));
        var t = Math.max(0, 1 - d / reach);
        t = t * t * (3 - 2 * t); // smoothstep
        gsap.to(l, { '--w': 300 + 500 * t, duration: .6, ease: 'power3.out', overwrite: 'auto' });
      });
    };
    footer.addEventListener('pointermove', function (e) { mx = e.clientX; if (!raf2) raf2 = requestAnimationFrame(weigh); });
    footer.addEventListener('pointerleave', function () { gsap.to(letters, { '--w': 600, duration: 1, ease: 'power3.out', overwrite: 'auto' }); });
  }

  /* ---------- Scroll: parallax + veil as the page lifts off ---------- */
  if (flag('parallax')) {
    gsap.fromTo(one('.ah-footer__inner'), { y: -140 }, {
      y: 0, ease: 'none',
      scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom bottom', scrub: true }
    });
    gsap.fromTo(footer, { '--veil': .85 }, {
      '--veil': 0, ease: 'none',
      scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom bottom', scrub: true }
    });
  }

  /* ---------- Entrance ---------- */
  // Each step is skipped when its part is switched off in the widget (empty target).
  if (!flag('entrance')) return;
  var tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 60%' }, defaults: { ease: 'expo.out' } });
  var step = function (targets, vars, pos) { if (targets.length) tl.from(targets, vars, pos); };
  step($$('.ah-eyebrow'), { y: 20, opacity: 0, duration: 1 });
  step($$('.ah-footer__line > span'), { yPercent: 110, rotate: 4, stagger: .12, duration: 1.4 }, '<.1');
  step($$('.ah-footer__contact > *'), { y: 30, opacity: 0, stagger: .08, duration: 1.1, clearProps: 'transform,opacity' }, '<.2');
  step($$('.ah-footer__col > *'), { y: 30, opacity: 0, stagger: .04, duration: 1, clearProps: 'transform,opacity' }, '<.2');
  step(letters, { yPercent: 100, stagger: .06, duration: 1.4, clearProps: 'transform' }, '<.1');
  step($$('.ah-footer__bottom'), { opacity: 0, duration: 1 }, '<.4');
})();
