/**
 * Aurem work page — 3D project ring, category filters with FLIP layout animation,
 * grid/list views (list is generated from the grid), cursor-following list preview,
 * scroll reveals. Depends on: core.js, nav.js; gsap + ScrollTrigger optional
 * (filters, views and the ring work without them; content is visible without JS).
 * Shared by the Work Hero, Work Projects, Recognition and Work CTA widgets; each part
 * runs only when its markup is on the page. Every part marks what it has bound, so
 * the Elementor editor can re-run this file after a widget re-renders.
 */
(function () {
  'use strict';

  var one = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var core = window.AuremCore || {};
  var reduce = !!core.reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof gsap !== 'undefined' && !!window.ScrollTrigger;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  var animate = hasGsap && !reduce;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var editor = document.body.classList.contains('elementor-editor-active');
  var ARROW = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" /></svg>';

  // Lists first: a hero ring set to "projects on this page" reads their cards.
  $$('.ah-wlist').forEach(initList);
  $$('.ah-whero').forEach(initHero);
  if (animate) {
    reveals();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  /* ================================================================== */

  function matches(el, f) { return f === 'all' || (' ' + el.dataset.cat + ' ').indexOf(' ' + f + ' ') > -1; }
  function alive(el) { return document.documentElement.contains(el); }
  function refresh() { if (hasGsap) ScrollTrigger.refresh(); }

  /* ================= Projects: filter bar + grid + list ================= */
  function initList(sec) {
    if (sec.dataset.bound) return;
    sec.dataset.bound = '1';
    var grid = one('.ah-wgrid', sec);
    var table = one('.ah-wtable', sec);
    var cards = grid ? $$('.ah-wcard', grid) : [];
    if (!cards.length) return;

    var rows = table ? buildRows(cards, table) : [];
    var current = 'all';
    countChips(sec, cards);
    initFilters();
    if (table) initViews();
    if (fine && table) initPreview();

    function initFilters() {
      var buttons = $$('.ah-wfilter', sec);
      var countWrap = one('.ah-wbar__count', sec);
      var countEl = one('.ah-wbar__count b', sec);
      var empty = one('.ah-wempty', sec);
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var f = btn.dataset.filter;
          if (f === current) return;
          current = f;
          buttons.forEach(function (b) { var on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
          var n = cards.filter(function (c) { return matches(c, f); }).length;
          if (countEl) {
            rollNumber(countEl, n);
            var word = countWrap.lastChild;
            if (word && word.nodeType === 3) word.textContent = ' ' + (n === 1 ? (countWrap.dataset.one || 'project') : (countWrap.dataset.many || 'projects'));
          }
          if (empty) empty.hidden = n > 0;
          filterGrid(f);
          filterRows(f);
        });
      });
    }

    function filterGrid(f) {
      var visibleBefore = cards.filter(function (c) { return !c.classList.contains('is-hidden'); });
      var first = new Map();
      visibleBefore.forEach(function (c) { first.set(c, c.getBoundingClientRect()); });
      var leaving = visibleBefore.filter(function (c) { return !matches(c, f); });

      var layout = function () {
        cards.forEach(function (c) { c.classList.toggle('is-hidden', !matches(c, f)); });
        if (!animate || grid.hidden) { refresh(); return; }
        cards.forEach(function (c) {
          if (c.classList.contains('is-hidden')) return;
          var last = c.getBoundingClientRect();
          var f0 = first.get(c);
          if (f0) {
            var dx = f0.left - last.left, dy = f0.top - last.top;
            if (dx || dy) gsap.fromTo(c, { x: dx, y: dy }, { x: 0, y: 0, duration: .9, ease: 'expo.inOut', clearProps: 'transform' });
          } else {
            gsap.fromTo(c, { opacity: 0, y: 60, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: 1, delay: .15, ease: 'expo.out', clearProps: 'transform,opacity' });
          }
        });
        refresh();
      };

      if (animate && !grid.hidden && leaving.length) {
        gsap.to(leaving, { opacity: 0, scale: .92, duration: .3, ease: 'power2.in', onComplete: function () { gsap.set(leaving, { clearProps: 'opacity,transform' }); layout(); } });
      } else layout();
    }

    function filterRows(f) {
      if (!rows.length) return;
      rows.forEach(function (r) { r.classList.toggle('is-hidden', !matches(r, f)); });
      if (animate && !table.hidden) {
        gsap.fromTo(rows.filter(function (r) { return !r.classList.contains('is-hidden'); }), { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: .04, duration: .7, ease: 'expo.out', clearProps: 'transform,opacity' });
      }
    }

    /* Grid / list toggle; remembered per visitor when the widget allows it. */
    function initViews() {
      var buttons = $$('.ah-wview', sec);
      var panels = { grid: grid, list: table };
      var remember = sec.dataset.remember !== '0';
      var set = function (view, instant) {
        buttons.forEach(function (b) { var on = b.dataset.view === view; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
        var show = panels[view], hide = panels[view === 'grid' ? 'list' : 'grid'];
        if (!show.hidden) return;
        if (remember && !instant) { try { localStorage.setItem('ah-work-view', view); } catch (e) { /* storage unavailable */ } }
        var swap = function () {
          hide.hidden = true; show.hidden = false;
          refresh();
          if (!animate || instant) return;
          var items = (view === 'grid' ? cards : rows).filter(function (el) { return !el.classList.contains('is-hidden'); });
          gsap.fromTo(items, { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: .05, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity' });
        };
        if (animate && !instant) gsap.to(hide, { opacity: 0, y: 20, duration: .3, ease: 'power2.in', onComplete: function () { gsap.set(hide, { clearProps: 'opacity,transform' }); swap(); } });
        else swap();
      };
      buttons.forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.view); }); });
      var saved = null;
      if (remember && !editor) { try { saved = localStorage.getItem('ah-work-view'); } catch (e) { /* ignore */ } }
      set((saved || sec.dataset.view) === 'list' ? 'list' : 'grid', true);
    }

    /* Floating preview that follows the cursor over the list. */
    function initPreview() {
      var box = one('.ah-wpreview', sec);
      if (!hasGsap || !box || !rows.length) return;
      var img = one('img', box);
      var xTo = gsap.quickTo(box, 'x', { duration: .5, ease: 'power3' });
      var yTo = gsap.quickTo(box, 'y', { duration: .5, ease: 'power3' });
      var rTo = gsap.quickTo(box, 'rotation', { duration: .6, ease: 'power3' });
      var lastX = 0, inRow = false, shown = false;
      var GAP = 30;
      // Left edge of the arrow-button column: the preview never covers it.
      var arrowEdge = function () {
        var a = one('.ah-wrow:not(.is-hidden) .ah-wrow__arrow', table);
        return a ? a.getBoundingClientRect().left : window.innerWidth;
      };
      var toggle = function (on) {
        if (on === shown) return;
        shown = on;
        gsap.to(box, on
          ? { opacity: 1, scale: 1, duration: .5, ease: 'expo.out', overwrite: 'auto' }
          : { opacity: 0, scale: .6, duration: .4, ease: 'power3.out', overwrite: 'auto' });
      };
      var move = function (e) {
        if (!alive(sec)) { window.removeEventListener('pointermove', move); return; }
        // beside the cursor, never under it: right side, or left when it would reach the arrows
        var edge = arrowEdge(), w = box.offsetWidth;
        var x = e.clientX + GAP;
        if (x + w > edge - GAP) x = e.clientX - GAP - w;
        xTo(x); yTo(e.clientY - box.offsetHeight / 2);
        rTo(Math.max(-8, Math.min(8, (e.clientX - lastX) * .4))); lastX = e.clientX;
        // hidden while the pointer is on the arrow buttons
        if (inRow) toggle(e.clientX < edge - 8);
      };
      window.addEventListener('pointermove', move, { passive: true });
      rows.forEach(function (r) {
        r.addEventListener('pointerenter', function () {
          if (!r.dataset.img) return;
          inRow = true;
          if (img.getAttribute('src') !== r.dataset.img) img.src = r.dataset.img;
          toggle(true);
        });
      });
      one('.ah-wtable__rows', table).addEventListener('pointerleave', function () {
        inRow = false;
        toggle(false);
      });
    }
  }

  /* List view: generated from the grid so content lives in one place. */
  function buildRows(cards, table) {
    var list = one('.ah-wtable__rows', table);
    list.innerHTML = '';
    var text = function (sel, card) { var el = one(sel, card); return el ? el.textContent : ''; };
    return cards.map(function (card) {
      var li = document.createElement('li');
      li.className = 'ah-wrow';
      li.dataset.cat = card.dataset.cat || '';
      li.dataset.img = card.dataset.img || '';
      var a = document.createElement('a');
      a.className = 'ah-wrow__link';
      a.href = card.getAttribute('href') || '#';
      if (card.target) a.target = card.target;
      if (card.rel) a.rel = card.rel;
      [
        ['ah-wrow__year', text('.ah-wcard__year', card)],
        ['ah-wrow__client', text('.ah-wcard__client', card)],
        ['ah-wrow__title', text('.ah-wcard__title', card)],
        ['ah-wrow__svc', $$('.ah-wcard__tags span', card).map(function (s) { return s.textContent; }).join(' · ')]
      ].forEach(function (c) {
        var s = document.createElement('span'); s.className = c[0]; s.textContent = c[1]; a.appendChild(s);
      });
      var arrow = document.createElement('span');
      arrow.className = 'ah-wrow__arrow'; arrow.setAttribute('aria-hidden', 'true');
      arrow.innerHTML = ARROW;
      a.appendChild(arrow);
      li.appendChild(a);
      list.appendChild(li);
      return li;
    });
  }

  function countChips(sec, cards) {
    $$('.ah-wfilter', sec).forEach(function (b) {
      var sup = one('sup', b);
      if (sup) sup.textContent = cards.filter(function (c) { return matches(c, b.dataset.filter); }).length;
    });
  }

  function rollNumber(el, n) {
    if (!animate) { el.textContent = n; return; }
    el.style.display = 'inline-block';
    gsap.to(el, { yPercent: -60, opacity: 0, duration: .2, ease: 'power2.in', onComplete: function () {
      el.textContent = n;
      gsap.fromTo(el, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .4, ease: 'expo.out' });
    } });
  }

  /* ================= Hero: 3D ring + intro ================= */
  function initHero(sec) {
    if (sec.dataset.bound) return;
    sec.dataset.bound = '1';
    var ring = initRing(sec);
    if (animate) intro(sec, ring);
  }

  function initRing(sec) {
    var host = one('.ah-ring', sec);
    var spin = host && one('.ah-ring__spin', host);
    if (!spin) return null;

    var items;
    if (host.dataset.source === 'grid') {
      // Mirror the project cards on this page (the first Work Projects widget).
      var g = one('.ah-wgrid');
      var max = +host.dataset.max || 0;
      var cards = g ? $$('.ah-wcard', g).filter(function (c) { return c.dataset.img; }) : [];
      if (max) cards = cards.slice(0, max);
      spin.innerHTML = '';
      items = cards.map(function (card) {
        var el = document.createElement('div');
        el.className = 'ah-ring__card';
        if (card.id) el.dataset.target = card.id;
        var im = document.createElement('img');
        im.alt = ''; im.src = card.dataset.img; // eager: lazy-loading doesn't fire reliably inside 3D transforms
        im.decoding = 'async';
        var label = document.createElement('span');
        var client = one('.ah-wcard__client', card);
        label.textContent = client ? client.textContent : '';
        el.appendChild(im); el.appendChild(label);
        spin.appendChild(el);
        return el;
      });
    } else {
      items = $$('.ah-ring__card', spin);
    }
    if (items.length < 3) { host.hidden = true; return null; }

    var n = items.length, step = 360 / n;
    var baseTilt = host.dataset.tilt !== undefined ? +host.dataset.tilt : -8;
    var auto = host.dataset.speed !== undefined ? +host.dataset.speed : .006; // deg per ms of idle spin
    var draggable = host.dataset.drag !== '0';
    var radius = 0;
    var place = function () {
      if (!alive(host)) { window.removeEventListener('resize', place); return; }
      var w = items[0].offsetWidth || 150;
      radius = (w / 2) / Math.tan(Math.PI / n) * 1.12; // a little breathing room between cards
      items.forEach(function (el, i) { el.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + radius.toFixed(1) + 'px)'; });
    };
    place();
    window.addEventListener('resize', place);

    var angle = 0, vel = 0, tilt = baseTilt, tiltTarget = baseTilt;
    var dragging = false, lastX = 0, moved = 0, active = true;

    var render = function () {
      spin.style.transform = 'translateZ(' + (-radius).toFixed(1) + 'px) rotateX(' + tilt.toFixed(2) + 'deg) rotateY(' + angle.toFixed(2) + 'deg)';
      // cards turning away fade and dim, so the ring reads as depth
      items.forEach(function (el, i) {
        var a = (angle + i * step) * Math.PI / 180;
        var c = (Math.cos(a) + 1) / 2;
        el.style.opacity = (.12 + .88 * Math.pow(c, 1.6)).toFixed(3);
        el.style.zIndex = Math.round(c * 100);
      });
    };
    render();

    host.addEventListener('pointerdown', function (e) {
      dragging = true; moved = 0; lastX = e.clientX;
      if (draggable) { host.setPointerCapture(e.pointerId); host.classList.add('is-grabbing'); }
    });
    host.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect();
      tiltTarget = baseTilt + ((e.clientY - r.top) / r.height - .5) * -10;
      if (!dragging || !draggable) return;
      var dx = e.clientX - lastX; lastX = e.clientX;
      moved += Math.abs(dx);
      vel = dx * .25;
      angle += dx * .25;
    });
    var end = function (e) {
      if (!dragging) return;
      dragging = false; host.classList.remove('is-grabbing');
      if (moved >= 6) return;
      // a click, not a drag: jump to that project (or open its link)
      if (host.releasePointerCapture && host.hasPointerCapture && host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId);
      var hit = document.elementFromPoint(e.clientX, e.clientY);
      var card = hit && hit.closest && hit.closest('.ah-ring__card');
      if (!card) return;
      var target = card.dataset.target && document.getElementById(card.dataset.target);
      if (target) {
        if (core.scrollTo) core.scrollTo(target); else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        var media = one('.ah-wcard__media', target);
        var emberRgb = function (el) {
          var c = document.createElement('canvas').getContext('2d'), v = el ? getComputedStyle(el).getPropertyValue('--ah-ember').trim() : '';
          if (!c || !v) return '255,90,42';
          c.fillStyle = '#ff5a2a'; c.fillStyle = v; v = c.fillStyle;
          if (v.charAt(0) === '#') return [1, 3, 5].map(function (i) { return parseInt(v.substr(i, 2), 16); }).join(',');
          var m = v.match(/[\d.]+/g); return m && m.length > 2 ? m.slice(0, 3).join(',') : '255,90,42';
        };
        if (animate && media) gsap.fromTo(media, { outline: '2px solid rgba(' + emberRgb(media) + ',1)', outlineOffset: '6px' }, { outlineColor: 'rgba(' + emberRgb(media) + ',0)', duration: 2.4, delay: 1, clearProps: 'outline,outlineOffset' });
      } else if (card.dataset.href && !editor) {
        if (card.dataset.external === '1') window.open(card.dataset.href, '_blank', 'noopener');
        else window.location.href = card.dataset.href;
      }
    };
    host.addEventListener('pointerup', end);
    host.addEventListener('pointercancel', end);
    host.addEventListener('pointerleave', function () { tiltTarget = baseTilt; });

    // Pause while off-screen.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { active = en[0].isIntersecting; }).observe(sec);
    }
    // Scrolling nudges the ring.
    var st = hasGsap ? ScrollTrigger.create({
      trigger: sec, start: 'top bottom', end: 'bottom top',
      onUpdate: function (self) { if (!dragging && !reduce) vel += self.getVelocity() * .0006; }
    }) : null;

    var last = 0;
    var tick = function (now) {
      if (!alive(host)) { if (st) st.kill(); return; } // the editor re-rendered the widget
      var dt = last ? Math.min(now - last, 64) : 16;
      last = now;
      if (active) {
        if (!dragging) { vel *= .94; angle += (reduce ? 0 : auto) * dt + vel; }
        tilt += (tiltTarget - tilt) * .08;
        render();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    return { kick: function (v) { if (!reduce) vel = v; } };
  }

  function intro(sec, ring) {
    var title = one('.ah-whero__title', sec);
    splitWordMasks(title);
    var stats = $$('.ah-whero__stats [data-count]', sec);
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (!editor) tl.from($$('.ah-reveal-nav'), { y: -30, opacity: 0, stagger: .08, duration: 1.1, clearProps: 'transform,opacity' }, .1);
    tl.from($$('.ah-crumbs, .ah-eyebrow', sec), { y: 20, opacity: 0, stagger: .08, duration: 1 }, .2);
    if (title) tl.from($$('.ah-mw__i', title), { yPercent: 115, rotate: 7, stagger: .05, duration: 1.3 }, .3);
    tl.from($$('.ah-whero__stats li', sec), { y: 30, opacity: 0, stagger: .08, duration: 1, onStart: function () { stats.forEach(countUp); } }, .6);
    if (ring) {
      // animate the host, never the cards — their transform is their place on the ring
      tl.from(one('.ah-ring', sec), { y: 160, scale: .7, opacity: 0, duration: 1.6, clearProps: 'transform,opacity' }, .4)
        .call(function () { ring.kick(-7); }, null, .5);
    }
    var hint = one('.ah-whero__hint', sec);
    if (hint) tl.from(hint, { opacity: 0, y: 10, duration: 1 }, 1.2);
  }

  /* ================= Scroll reveals ================= */
  // Each element is marked once, so a re-run only animates what is new.
  function fresh(list) { return list.filter(function (el) { if (el.dataset.rv) return false; el.dataset.rv = '1'; return true; }); }

  function reveals() {
    // project cards: media wipes up, info follows
    $$('.ah-wlist').forEach(function (sec) {
      var bar = fresh($$('.ah-wbar', sec));
      if (bar.length) gsap.from(bar, { y: 30, opacity: 0, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: sec, start: 'top 90%' } });
      var cards = fresh($$('.ah-wcard', sec));
      if (!cards.length) return;
      ScrollTrigger.batch(cards, {
        start: 'top 88%', once: true,
        onEnter: function (batch) {
          batch.forEach(function (c, k) {
            gsap.timeline({ delay: k * .12, defaults: { ease: 'expo.out' } })
              .fromTo(one('.ah-wcard__media', c), { clipPath: 'inset(100% 0% 0% 0% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' })
              .from(one('.ah-wcard__info', c).children, { y: 24, opacity: 0, stagger: .06, duration: 1, clearProps: 'transform,opacity' }, '-=.5');
          });
        }
      });
      // gentle parallax inside each image
      if (sec.dataset.parallax !== '0') {
        cards.forEach(function (c) {
          gsap.fromTo($$('img', c), { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
        });
      }
    });

    fresh($$('.ah-awards .ah-head')).forEach(function (head) {
      var tl = gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 88%' } });
      var rule = one('.ah-rule', head);
      if (rule) tl.from(rule, { scaleX: 0, duration: 1.6, ease: 'expo.inOut' });
      tl.from($$('.ah-label', head), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, rule ? '<.2' : 0);
    });
    fresh($$('.ah-awards .ah-sec-title, .ah-wcta__title')).forEach(function (t) {
      splitWordMasks(t);
      gsap.from($$('.ah-mw__i', t), { yPercent: 115, rotate: 6, stagger: .05, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%' } });
    });
    fresh($$('.ah-awards__stats')).forEach(function (list) {
      gsap.from($$('li', list), {
        y: 40, opacity: 0, stagger: .1, duration: 1.1, ease: 'expo.out',
        scrollTrigger: { trigger: list, start: 'top 85%', onEnter: function () { $$('[data-count]', list).forEach(countUp); } }
      });
    });
    fresh($$('.ah-awards__list li')).forEach(function (li) {
      gsap.from(li.children, { y: 20, opacity: 0, stagger: .06, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: li, start: 'top 92%' } });
    });
    fresh($$('.ah-wcta__actions')).forEach(function (a) {
      gsap.from(a, { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: a, start: 'top 92%' } });
    });
  }

  /* ================= helpers ================= */
  function countUp(el) {
    if (!el || el.dataset.done) return;
    el.dataset.done = '1';
    var dec = +(el.dataset.decimals || 0);
    var target = +el.dataset.count / Math.pow(10, dec), o = { v: 0 };
    gsap.to(o, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = o.v.toFixed(dec); } });
  }

  function splitWordMasks(el) {
    if (!el || el.dataset.split) return;
    el.dataset.split = '1';
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (nd) {
        if (nd.nodeType === 3) {
          var frag = document.createDocumentFragment();
          nd.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var outer = document.createElement('span'); outer.className = 'ah-mw';
            var inner = document.createElement('span'); inner.className = 'ah-mw__i';
            inner.textContent = part; outer.appendChild(inner); frag.appendChild(outer);
          });
          nd.parentNode.replaceChild(frag, nd);
        } else if (nd.nodeType === 1 && nd.tagName !== 'BR') {
          walk(nd);
        }
      });
    })(el);
  }
})();
