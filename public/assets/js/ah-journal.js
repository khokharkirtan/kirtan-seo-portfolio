/**
 * Aurem journal — featured stage with venetian-slice image transitions,
 * hover/focus/autoplay article switching, category filters, newsletter UI.
 * Depends on: gsap, ScrollTrigger, core.js. Works (without motion) if GSAP is missing.
 */
(function () {
  'use strict';

  var section = document.querySelector('.ah-journal');
  if (!section) return;
  section.classList.add('ah-js-journal');

  var hasGsap = typeof gsap !== 'undefined' && !!window.ScrollTrigger;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  var reduce = !!(window.AuremCore && window.AuremCore.reduce);
  var animate = hasGsap && !reduce;

  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || section).querySelectorAll(sel)); };
  var one = function (sel, ctx) { return (ctx || section).querySelector(sel); };

  var SLICES = 7;
  var AUTOPLAY = 6; // seconds per article

  var posts = $$('.ah-post');
  var list = one('.ah-posts');
  var stage = {
    media: one('.ah-stage__media'),
    wrap: one('.ah-stage__slices'),
    cat: one('.ah-stage__cat'),
    date: one('.ah-stage__date'),
    read: one('.ah-stage__read'),
    title: one('.ah-stage__title-i'),
    excerpt: one('.ah-stage__excerpt'),
    avatar: one('.ah-stage__author img'),
    author: one('.ah-stage__author span'),
    link: one('.ah-stage__foot .ah-link')
  };
  if (!posts.length || !stage.wrap) return;

  var active = -1, layer = null, textTl = null, barTween = null;
  var inView = !hasGsap, hovering = false; // ScrollTrigger flips inView on when the section arrives

  // preload every article image so slices never flash empty
  posts.forEach(function (p) { var im = new Image(); im.src = p.dataset.img; });

  /* ---------- Stage ---------- */
  function makeLayer(src) {
    var el = document.createElement('div');
    el.style.cssText = 'position:absolute;inset:0;overflow:hidden';
    for (var i = 0; i < SLICES; i++) {
      var s = document.createElement('div');
      s.className = 'ah-slice';
      s.style.left = (i * 100 / SLICES) + '%';
      s.style.width = 'calc(' + (100 / SLICES) + '% + 1px)'; // 1px overlap hides seams
      s.style.backgroundImage = 'url("' + src + '")';
      s.style.backgroundSize = (SLICES * 100) + '% 100%';
      s.style.backgroundPosition = (i / (SLICES - 1) * 100) + '% 50%';
      el.appendChild(s);
    }
    stage.wrap.appendChild(el);
    return el;
  }

  function fill(p) {
    stage.cat.textContent = one('.ah-post__cat', p).textContent;
    stage.date.textContent = p.dataset.date;
    stage.read.textContent = p.dataset.read;
    stage.title.textContent = one('.ah-post__title', p).textContent;
    stage.excerpt.textContent = p.dataset.excerpt;
    stage.author.textContent = p.dataset.author;
    stage.avatar.src = p.dataset.avatar;
    var href = one('.ah-post__link', p).getAttribute('href');
    stage.media.setAttribute('href', href);
    stage.link.setAttribute('href', href);
  }

  function show(i, instant) {
    if (i === active) return;
    active = i;
    var p = posts[i];
    setActiveRow(i);

    // drop everything except the layer currently on screen, and settle it
    Array.prototype.slice.call(stage.wrap.children).forEach(function (c) {
      if (c === layer) return;
      if (hasGsap) gsap.killTweensOf(c.children);
      c.remove();
    });
    var prev = layer;
    if (prev && hasGsap) { gsap.killTweensOf(prev.children); gsap.set(prev.children, { yPercent: 0 }); }
    layer = makeLayer(p.dataset.img);

    if (!animate || instant) {
      if (prev) prev.remove();
      fill(p);
      return;
    }

    // venetian blinds: alternate slices drop in from above / rise from below
    gsap.fromTo(layer.children,
      { yPercent: function (k) { return k % 2 ? 101 : -101; } },
      { yPercent: 0, duration: 1.05, ease: 'expo.inOut', stagger: .05,
        onComplete: function () { if (prev && prev.parentNode) prev.remove(); } });
    if (prev) gsap.to(prev.children, { yPercent: function (k) { return k % 2 ? -25 : 25; }, duration: 1.05, ease: 'expo.inOut', stagger: .05 });

    if (textTl) textTl.kill();
    var others = [stage.cat, stage.date.parentNode, stage.excerpt, stage.author.parentNode];
    textTl = gsap.timeline()
      .to(stage.title, { yPercent: -110, duration: .35, ease: 'power2.in' }, 0)
      .to(others, { opacity: 0, duration: .25 }, 0)
      .add(function () { fill(p); })
      .fromTo(stage.title, { yPercent: 110 }, { yPercent: 0, duration: .9, ease: 'expo.out' })
      .fromTo(others, { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: .06, duration: .7, ease: 'expo.out' }, '<.1');
  }

  /* ---------- Rows + autoplay ---------- */
  function visible() { return posts.filter(function (p) { return !p.classList.contains('is-hidden'); }); }

  function setActiveRow(i) {
    posts.forEach(function (p, k) { p.classList.toggle('is-active', k === i); });
    if (!hasGsap) return;
    if (barTween) barTween.kill();
    gsap.set($$('.ah-post__bar i'), { scaleX: 0 });
    if (reduce) return;
    barTween = gsap.fromTo(one('.ah-post__bar i', posts[i]), { scaleX: 0 }, {
      scaleX: 1, duration: AUTOPLAY, ease: 'none',
      paused: hovering || !inView,
      onComplete: next
    });
  }

  function next() {
    var vis = visible();
    if (!vis.length) return;
    var at = vis.indexOf(posts[active]);
    show(posts.indexOf(vis[(at + 1) % vis.length]));
  }

  function pause() { hovering = true; if (barTween) barTween.pause(); }
  function resume() { hovering = false; if (barTween && inView) barTween.resume(); }

  posts.forEach(function (p, i) {
    var link = one('.ah-post__link', p);
    link.addEventListener('pointerenter', function () { show(i); });
    link.addEventListener('focus', function () { show(i); });
  });
  [list, stage.media].forEach(function (el) {
    el.addEventListener('pointerenter', pause);
    el.addEventListener('pointerleave', resume);
  });
  list.addEventListener('focusin', pause);
  list.addEventListener('focusout', resume);

  show(0, true);

  /* ---------- Filters ---------- */
  var chips = $$('.ah-chip');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      posts.forEach(function (p) {
        var match = f === 'all' || p.dataset.cat === f;
        var hidden = p.classList.contains('is-hidden');
        if (match && hidden) {
          p.classList.remove('is-hidden');
          if (animate) gsap.fromTo(p, { height: 0, opacity: 0, overflow: 'hidden' }, { height: 'auto', opacity: 1, duration: .6, ease: 'expo.out', clearProps: 'height,opacity,overflow', onComplete: refresh });
        } else if (!match && !hidden) {
          if (animate) {
            gsap.to(p, { height: 0, opacity: 0, overflow: 'hidden', duration: .45, ease: 'power2.in', onComplete: function () {
              p.classList.add('is-hidden'); gsap.set(p, { clearProps: 'height,opacity,overflow' }); refresh();
            } });
          } else {
            p.classList.add('is-hidden');
          }
        }
      });
      // renumber what's left and move the stage if its article was filtered out
      var vis = posts.filter(function (p) { return f === 'all' || p.dataset.cat === f; });
      vis.forEach(function (p, k) { one('.ah-post__num', p).textContent = String(k + 1).padStart(2, '0'); });
      if (vis.indexOf(posts[active]) === -1 && vis.length) show(posts.indexOf(vis[0]));
    });
  });
  function refresh() { if (hasGsap) ScrollTrigger.refresh(); }

  /* ---------- Newsletter (front-end only: nothing is sent anywhere) ---------- */
  var form = one('.ah-news');
  if (form) initNewsletter(form);

  if (!hasGsap) return;

  // autoplay only while the section is on screen
  ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: 'bottom top',
    onToggle: function (self) {
      inView = self.isActive;
      if (!barTween) return;
      if (inView && !hovering) barTween.resume(); else barTween.pause();
    }
  });

  if (reduce) return;

  /* ---------- Scroll reveals ---------- */
  gsap.timeline({ scrollTrigger: { trigger: one('.ah-journal__head'), start: 'top 88%' } })
    .from(one('.ah-journal__head .ah-rule'), { scaleX: 0, duration: 1.6, ease: 'expo.inOut' })
    .from($$('.ah-journal__head .ah-label'), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, '<.2');

  splitWordMasks(one('.ah-journal__title'));
  gsap.timeline({ scrollTrigger: { trigger: one('.ah-journal__title'), start: 'top 85%' }, defaults: { ease: 'expo.out' } })
    .from($$('.ah-journal__title .ah-mw__i'), { yPercent: 115, rotate: 6, stagger: .05, duration: 1.3 })
    .from(chips, { y: 20, opacity: 0, stagger: .06, duration: .9, clearProps: 'transform,opacity' }, '<.3');

  gsap.timeline({ scrollTrigger: { trigger: one('.ah-journal__grid'), start: 'top 80%' }, defaults: { ease: 'expo.out' } })
    .fromTo(stage.media, { clipPath: 'inset(0% 0% 100% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.5, ease: 'expo.inOut' })
    .from(one('.ah-stage__body').children, { y: 30, opacity: 0, stagger: .08, duration: 1.1 }, '-=.6');

  posts.forEach(function (p) {
    gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 92%' }, defaults: { ease: 'expo.out' } })
      .fromTo(p, { backgroundSize: '0% 1px' }, { backgroundSize: '100% 1px', duration: 1.4, ease: 'expo.inOut' })
      .from(one('.ah-post__link', p).children, { y: 24, opacity: 0, stagger: .07, duration: 1, clearProps: 'transform,opacity' }, '<.15');
  });

  gsap.from(form, {
    y: 60, opacity: 0, duration: 1.3, ease: 'expo.out',
    scrollTrigger: { trigger: form, start: 'top 90%' }
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });

  /* ------------------------------------------------------------------ */

  function initNewsletter(form) {
    var input = one('.ah-news__input', form);
    var btn = one('.ah-news__btn', form);
    var msg = one('.ah-news__msg', form);
    var setW = function () { form.style.setProperty('--btn-w', btn.offsetWidth + 'px'); };
    setW(); window.addEventListener('resize', setW);

    form.addEventListener('submit', function (e) {
      e.preventDefault(); // wire this form to your ESP (Mailchimp, CF7, etc.) in WordPress
      if (form.classList.contains('is-done')) return;
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      form.classList.toggle('is-error', !ok);
      if (!ok) {
        msg.textContent = 'Please enter a valid email address.';
        input.focus();
        if (animate) gsap.fromTo(input, { x: -8 }, { x: 0, duration: .6, ease: 'elastic.out(1, .3)' });
        return;
      }
      form.classList.add('is-done');
      msg.textContent = 'You’re in. The first issue lands next month ✦';
      $$('.ah-btn__label span', btn).forEach(function (s) { s.textContent = 'Subscribed'; });
      input.disabled = true; btn.disabled = true;
      if (animate) sparks(form, btn);
    });
  }

  function sparks(form, btn) {
    var f = form.getBoundingClientRect(), b = btn.getBoundingClientRect();
    var cx = b.left - f.left + b.width / 2, cy = b.top - f.top + b.height / 2;
    for (var i = 0; i < 16; i++) {
      var s = document.createElement('span');
      s.className = 'ah-spark';
      s.textContent = '✦';
      s.setAttribute('aria-hidden', 'true');
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      form.appendChild(s);
      var a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 120;
      gsap.fromTo(s, { xPercent: -50, yPercent: -50, scale: .4, opacity: 1 }, {
        x: Math.cos(a) * d, y: Math.sin(a) * d, scale: .6 + Math.random() * .9, rotation: Math.random() * 360,
        opacity: 0, duration: 1 + Math.random() * .6, ease: 'expo.out',
        onComplete: (function (el) { return function () { el.remove(); }; })(s)
      });
    }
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
