/**
 * Aurem — site navigation (every page): sliding pill indicator, compact/hide-on-scroll
 * nav, fullscreen menu. Depends on: gsap, core.js. Enqueue site-wide after core.js.
 */
(function () {
  'use strict';

  var nav = document.querySelector('.ah-nav');
  if (!nav || typeof gsap === 'undefined') return;

  var core = window.AuremCore || { lockScroll: function () {} };
  var reduce = !!core.reduce;
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var menuOpen = false;

  initIndicator();
  initScroll();
  initMenu();

  /* ---------- Sliding pill behind the hovered link ---------- */
  function initIndicator() {
    var links = nav.querySelector('.ah-nav__links');
    if (!links) return;
    var ind = links.querySelector('.ah-nav__indicator');
    // Top-level links only (a dropdown's own links are not in the pill row).
    var items = $$('.ah-nav__links > a, .ah-nav__links > .ah-nav__item > a', nav);
    var moveTo = function (a, instant) {
      if (!a || !ind) return;
      // Rect-based: links inside a dropdown wrapper have a different offsetParent.
      var x = a.getBoundingClientRect().left - links.getBoundingClientRect().left - links.clientLeft;
      gsap.to(ind, { x: x, width: a.offsetWidth, duration: instant ? 0 : .55, ease: 'power3.out' });
    };
    var active = function () { return items.filter(function (a) { return a.classList.contains('is-active'); })[0] || items[0]; };

    items.forEach(function (a) {
      a.addEventListener('pointerenter', function () { moveTo(a); });
      a.addEventListener('focus', function () { moveTo(a); });
    });
    links.addEventListener('pointerleave', function () { moveTo(active()); });

    var place = function () { moveTo(active(), true); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    place();
    window.addEventListener('resize', place);
    initDrops(links);
  }

  /* ---------- Dropdowns in the pill nav ----------
     Hover (with a short close delay) or keyboard focus opens a parent's panel.
     On touch the first tap opens it and a second tap follows the link; a parent
     whose link is "#" only toggles. Esc / outside click / focus leaving closes. */
  function initDrops(links) {
    var drops = $$('.ah-nav__item.has-drop', links);
    if (!drops.length) return;
    var hover = window.matchMedia('(hover: hover) and (pointer: fine)');
    var quiet = false; // set while Esc hands focus back to the parent link

    function set(item, open) {
      if (item.classList.contains('is-open') === open) return;
      item.classList.toggle('is-open', open);
      var a = item.querySelector('.ah-nav__parent');
      if (a) a.setAttribute('aria-expanded', String(open));
    }
    function closeAll(except) { drops.forEach(function (d) { if (d !== except) set(d, false); }); }

    drops.forEach(function (item) {
      var parent = item.querySelector('.ah-nav__parent');
      var timer;
      item.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse' && !hover.matches) return;
        clearTimeout(timer); closeAll(item); set(item, true);
      });
      item.addEventListener('pointerleave', function (e) {
        if (e.pointerType !== 'mouse' && !hover.matches) return;
        timer = setTimeout(function () { set(item, false); }, 220);
      });
      item.addEventListener('focusin', function () { if (quiet) return; closeAll(item); set(item, true); });
      item.addEventListener('focusout', function (e) {
        if (!item.contains(e.relatedTarget)) set(item, false);
      });
      parent.addEventListener('click', function (e) {
        var empty = parent.getAttribute('href') === '#';
        // touch: first tap opens; "#" parents always just toggle
        if (empty || (!hover.matches && !item.classList.contains('is-open'))) {
          e.preventDefault();
          var open = empty ? !item.classList.contains('is-open') : true;
          closeAll(item); set(item, open);
        }
      });
      parent.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault(); set(item, true);
          var first = item.querySelector('.ah-nav__sublink');
          if (first) first.focus();
        }
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('.ah-nav__item.has-drop')) closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = drops.filter(function (d) { return d.classList.contains('is-open'); })[0];
      if (open) {
        set(open, false);
        quiet = true; open.querySelector('.ah-nav__parent').focus(); quiet = false;
      }
    });
    window.addEventListener('scroll', function () { closeAll(); }, { passive: true });
  }

  /* ---------- Compact after scrolling, hides on the way down ---------- */
  function initScroll() {
    var last = 0, hidden = false;
    // Set per site by the Header widget (data-* on .ah-nav).
    var offset = nav.hasAttribute('data-scroll-offset') ? +nav.getAttribute('data-scroll-offset') : 60;
    var canHide = nav.getAttribute('data-hide-on-scroll') !== 'no';
    var onScroll = function () {
      var y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > offset);
      var hide = canHide && y > Math.max(400, offset) && y > last && !menuOpen;
      if (hide !== hidden) {
        hidden = hide;
        gsap.to(nav, { yPercent: hide ? -110 : 0, duration: .6, ease: 'power3.out' });
        // lets other sticky UI (e.g. the services sub-nav) slide into the freed space
        document.documentElement.classList.toggle('ah-nav-hidden', hide);
      }
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Fullscreen menu ---------- */
  function initMenu() {
    var btn = nav.querySelector('.ah-menu-btn');
    var menu = document.getElementById(btn.getAttribute('aria-controls')) || document.querySelector('.ah-menu');
    if (!btn || !menu) return;
    var label = btn.querySelector('.ah-menu-btn__text');
    var links = $$('.ah-menu__link', menu);

    function set(v) {
      menuOpen = v;
      btn.setAttribute('aria-expanded', String(v));
      menu.setAttribute('aria-hidden', String(!v));
      // Labels are set per site by the Header widget (data-open / data-close).
      if (label) label.textContent = v ? (btn.dataset.close || 'Close') : (btn.dataset.open || 'Menu');
      core.lockScroll(v);
      gsap.killTweensOf([menu].concat(links));

      if (v) {
        gsap.set(menu, { visibility: 'visible' });
        gsap.fromTo(menu, { clipPath: 'circle(0% at 95% 5%)' }, { clipPath: 'circle(150% at 95% 5%)', duration: reduce ? 0 : 1, ease: 'expo.inOut' });
        gsap.fromTo(links, { yPercent: 110 }, { yPercent: 0, stagger: .06, delay: reduce ? 0 : .35, duration: reduce ? 0 : .9, ease: 'expo.out' });
        if (links[0]) setTimeout(function () { links[0].focus(); }, reduce ? 0 : 500);
      } else {
        gsap.to(menu, {
          clipPath: 'circle(0% at 95% 5%)', duration: reduce ? 0 : .8, ease: 'expo.inOut',
          onComplete: function () { gsap.set(menu, { visibility: 'hidden' }); }
        });
      }
    }

    btn.addEventListener('click', function () { set(!menuOpen); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) { set(false); btn.focus(); }
    });
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        // A group heading with no page of its own ("#") keeps the menu open.
        if (a.getAttribute('href') === '#') { e.preventDefault(); return; }
        set(false);
      });
    });
    initTree(menu, set);
  }

  /* ---------- Fullscreen menu sub-items (WordPress menu with nested items) ----------
     Desktop: the hovered / focused parent becomes .is-current and its panel shows on
     the right; it stays until another parent takes over, so the pointer can travel
     into the panel. Below 1000px a + toggle opens the items in place (.is-open). */
  function initTree(menu, set) {
    if (!menu.classList.contains('ah-menu--tree')) return;
    var parents = $$('.ah-menu__list > li.has-sub', menu);
    if (!parents.length) return;
    var wide = window.matchMedia('(min-width: 1000px)');

    function current(li) {
      $$('.ah-menu__list > li', menu).forEach(function (o) { o.classList.toggle('is-current', o === li); });
    }
    // Start on the section of the page being viewed, else the first parent.
    var start = parents.filter(function (li) { return li.classList.contains('is-current'); })[0] || parents[0];
    current(start);

    $$('.ah-menu__list > li', menu).forEach(function (li) {
      var parent = li.classList.contains('has-sub');
      // Pointer: any top-level item takes over (a plain link hides the panel).
      li.addEventListener('pointerenter', function () { if (wide.matches) current(parent ? li : null); });
      // Keyboard: only parents switch the panel — the menu focuses its first
      // link on open, which must not hide the starting panel.
      var link = li.querySelector('.ah-menu__link');
      if (link && parent) link.addEventListener('focus', function () { if (wide.matches) current(li); });
    });
    // Leaving a parent for the gap or the footer keeps its panel; only another
    // top-level item (or closing the menu) changes it.

    parents.forEach(function (li) {
      var toggle = li.querySelector('.ah-menu__toggle');
      if (!toggle) return;
      toggle.addEventListener('click', function () {
        var open = !li.classList.contains('is-open');
        li.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
      });
    });
    $$('.ah-menu__sublink', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
  }
})();
