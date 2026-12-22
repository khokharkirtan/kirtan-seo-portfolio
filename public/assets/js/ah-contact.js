/**
 * Aurem contact page — hero intro, copy-to-clipboard, brief builder (progress meter,
 * validation, success state), FAQ accordion, office clock, scroll reveals.
 * Shared by the Contact Hero, Contact Brief and FAQ widgets; each part runs only when
 * its markup is on the page. Depends on: core.js, nav.js; gsap/ScrollTrigger optional.
 * The brief is posted to admin-ajax (inc/brief-form.php), which emails it.
 * Every part marks what it has bound, so the Elementor editor can re-run this file.
 */
(function () {
  'use strict';

  var core = window.AuremCore || {};
  var reduce = !!core.reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof gsap !== 'undefined' && !!window.ScrollTrigger;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  var animate = hasGsap && !reduce;

  var one = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  // Each part binds every instance on the page (two forms, several FAQs…).
  initCopy();
  $$('form.ah-brief').forEach(initBrief);
  $$('.ah-brief--cf7').forEach(initCf7);
  $$('.ah-faq').forEach(initFaq);
  $$('.ah-office__clock').forEach(initClock);
  if (animate) {
    if (one('.ah-chero')) intro(); else if (window.AuremHeroGL) window.AuremHeroGL.uniforms.uIntro.value = 1;
    reveals();
  }
  else if (window.AuremHeroGL) window.AuremHeroGL.uniforms.uIntro.value = 1;

  /* ---------- Hero intro ---------- */
  function intro() {
    var title = one('.ah-chero__title');
    splitWordMasks(title);
    var gl = window.AuremHeroGL;
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (gl) tl.to(gl.uniforms.uIntro, { value: 1, duration: 2.4, ease: 'power2.out' }, 0);
    tl.from($$('.ah-reveal-nav'), { y: -30, opacity: 0, stagger: .08, duration: 1.1 }, .1)
      .from($$('.ah-crumbs, .ah-chero .ah-eyebrow'), { y: 20, opacity: 0, stagger: .08, duration: 1 }, .2)
      .from($$('.ah-mw__i', title), { yPercent: 115, rotate: 7, stagger: .05, duration: 1.3 }, .3)
      .from(one('.ah-chero__lead'), { y: 30, opacity: 0, duration: 1.1 }, '-=.9')
      .from($$('.ah-quick__card'), { y: 60, opacity: 0, stagger: .08, duration: 1.2, clearProps: 'transform,opacity' }, '-=.8');
  }

  /* ---------- Copy to clipboard ---------- */
  function initCopy() {
    $$('.ah-copy').forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      var label = one('.ah-copy__text', btn);
      var idle = label.textContent;
      var copied = btn.getAttribute('data-copied') || 'Copied ✓';
      var timer;
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy');
        var done = function () {
          btn.classList.add('is-copied');
          label.textContent = copied;
          if (animate) gsap.fromTo(label, { yPercent: 100 }, { yPercent: 0, duration: .5, ease: 'expo.out' });
          clearTimeout(timer);
          timer = setTimeout(function () { btn.classList.remove('is-copied'); label.textContent = idle; }, 1800);
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text); done(); });
        } else { legacyCopy(text); done(); }
      });
    });
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    ta.remove();
  }

  /* ---------- Brief builder ---------- */
  function initBrief(form) {
    if (form.dataset.bound) return;
    form.dataset.bound = '1';
    var t = form.dataset; // per-site texts from the Contact Brief widget
    var wrap = form.closest('.ah-brief-wrap') || form.parentNode;
    var sent = one('.ah-sent', wrap);
    var meterText = one('.ah-meter__text b', form);
    var meterBar = one('.ah-meter__bar', form);
    var tracked = $$('[data-track]', form);
    // Fields by name inside this form: ids carry the widget id, so several forms can share a page.
    var field = function (name) { return one('[name="' + name + '"]', form); };
    var msg = field('message');
    var count = one('.ah-field__count span', form);
    var submitted = false;

    // progress meter: share of tracked questions answered
    var update = function () {
      var done = tracked.filter(function (t) {
        if (t.tagName === 'FIELDSET') return !!one('input:checked', t);
        var f = one('input, textarea', t);
        return f && f.value.trim().length > 0;
      }).length;
      var p = done / tracked.length;
      meterBar.style.setProperty('--p', p.toFixed(3));
      meterText.textContent = Math.round(p * 100) + '%';
      if (animate && p === 1) gsap.fromTo(meterText, { scale: 1.3 }, { scale: 1, duration: .6, ease: 'back.out(3)' });
    };
    // Pre-fill from links like contact.html?service=Website or ?plan=Launch%20Sprint
    var params = new URLSearchParams(location.search);
    var svc = params.get('service');
    if (svc) $$('input[name="services[]"]', form).forEach(function (i) { if (i.value === svc) i.checked = true; });
    var plan = params.get('plan');
    if (plan && !msg.value) msg.value = (t.planText || 'Hi — I’m interested in the {plan} engagement. ').replace('{plan}', plan);
    count.textContent = msg.value.length;

    form.addEventListener('input', update);
    form.addEventListener('change', update);
    update();

    msg.addEventListener('input', function () { count.textContent = msg.value.length; });

    // chip pop
    if (animate) $$('.ah-opt input', form).forEach(function (inp) {
      inp.addEventListener('change', function () {
        if (inp.checked) gsap.fromTo(inp.nextElementSibling, { scale: .9 }, { scale: 1, duration: .6, ease: 'back.out(3)' });
      });
    });

    var minMsg = +(t.minMessage || 20);
    var rules = [
      { el: field('name'), test: function (v) { return v.trim().length >= 2; }, msg: t.errName || 'Please tell us your name.' },
      { el: field('email'), test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }, msg: t.errEmail || 'Please enter a valid email address.' },
      { el: msg, test: function (v) { return v.trim().length >= minMsg; }, msg: t.errMessage || 'A few more words please — at least ' + minMsg + ' characters.' }
    ];
    var errBox = one('.ah-brief__error', form);
    var submitBtn = one('button[type="submit"]', form);
    var consent = one('input[name="consent"]', form);
    var consentWrap = consent.closest('.ah-check');
    var consentErr = document.getElementById(consent.getAttribute('aria-describedby')) || one('.ah-brief__foot .ah-field__err', form);

    function check(rule) {
      var ok = rule.test(rule.el.value);
      var field = rule.el.closest('.ah-field');
      field.classList.toggle('is-invalid', !ok);
      rule.el.setAttribute('aria-invalid', String(!ok));
      one('.ah-field__err', field).textContent = ok ? '' : rule.msg;
      return ok;
    }
    function checkConsent() {
      var ok = consent.checked;
      consentWrap.classList.toggle('is-invalid', !ok);
      consent.setAttribute('aria-invalid', String(!ok));
      consentErr.textContent = ok ? '' : (t.errConsent || 'Please accept the privacy policy so we can reply.');
      return ok;
    }
    rules.forEach(function (r) { r.el.addEventListener('blur', function () { if (submitted) check(r); }); });
    consent.addEventListener('change', function () { if (submitted) checkConsent(); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submitted = true;
      var bad = rules.filter(function (r) { return !check(r); }).map(function (r) { return r.el; });
      if (!checkConsent()) bad.push(consent);
      if (bad.length) {
        bad[0].focus();
        if (animate) gsap.fromTo(bad.map(function (b) { return b.closest('.ah-field, .ah-check'); }), { x: -10 }, { x: 0, duration: .7, ease: 'elastic.out(1, .3)' });
        return;
      }
      send(new FormData(form));
    });

    // Post to admin-ajax (inc/brief-form.php). Without an endpoint (the static HTML)
    // it falls back to the success state, as the original template did.
    function send(data) {
      if (!t.ajax) { showSent(data); return; }
      if (form.classList.contains('is-sending')) return;
      form.classList.add('is-sending');
      submitBtn.disabled = true;
      var labels = $$('.ah-btn__label span', submitBtn);
      var idle = labels.length ? labels[0].textContent : '';
      if (t.sending) labels.forEach(function (s) { s.textContent = t.sending; });
      if (errBox) errBox.textContent = '';
      data.append('action', t.action || 'aurem_brief');
      fetch(t.ajax, { method: 'POST', body: data, credentials: 'same-origin' })
        .then(function (r) { return r.json().catch(function () { return { success: false }; }); })
        .then(function (res) {
          if (res && res.success) { showSent(data); return; }
          var d = (res && res.data) || {};
          // server-side field errors map back onto the same fields
          Object.keys(d.fields || {}).forEach(function (k) {
            var el = k === 'consent' ? consent : one('[name="' + k + '"]', form);
            if (!el) return;
            if (k === 'consent') { consentWrap.classList.add('is-invalid'); consentErr.textContent = d.fields[k]; return; }
            var field = el.closest('.ah-field');
            if (field) { field.classList.add('is-invalid'); one('.ah-field__err', field).textContent = d.fields[k]; }
          });
          fail(d.message);
        })
        .catch(function () { fail(); })
        .then(function () {
          form.classList.remove('is-sending'); submitBtn.disabled = false;
          labels.forEach(function (s) { s.textContent = idle; });
        });
    }
    function fail(message) {
      if (!errBox) return;
      errBox.textContent = message || t.errSend || 'We could not send your brief right now. Please try again, or email us directly.';
      if (animate) gsap.fromTo(errBox, { x: -10 }, { x: 0, duration: .7, ease: 'elastic.out(1, .3)' });
    }

    function showSent(data) {
      one('.ah-sent__name', sent).textContent = String(data.get('name')).trim().split(/\s+/)[0];
      one('.ah-sent__email', sent).textContent = String(data.get('email')).trim();
      var list = one('.ah-sent__summary', sent);
      list.textContent = '';
      data.getAll('services[]').concat([data.get('budget'), data.get('timeline')]).forEach(function (v) {
        if (!v) return;
        var li = document.createElement('li'); li.textContent = v; list.appendChild(li);
      });

      var swap = function () {
        form.hidden = true;
        sent.hidden = false;
        sent.setAttribute('tabindex', '-1'); // move focus to the confirmation for screen readers
        sent.focus({ preventScroll: true });
        if (core.scrollTo) core.scrollTo(wrap);
        if (!animate) return;
        gsap.timeline({ defaults: { ease: 'expo.out' } })
          .from(sent, { y: 40, opacity: 0, duration: 1 })
          .fromTo($$('.ah-sent__check *', sent), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, stagger: .25, ease: 'power2.inOut' }, '<.1')
          .from($$('.ah-sent__title, .ah-sent__text, .ah-sent__summary li, .ah-sent__actions', sent), { y: 24, opacity: 0, stagger: .06, duration: .9 }, '<.3');
        sparks(sent);
      };
      if (animate) gsap.to(form, { opacity: 0, y: -30, duration: .45, ease: 'power2.in', onComplete: function () { gsap.set(form, { clearProps: 'opacity,transform' }); swap(); } });
      else swap();
    }

    one('.ah-sent__again', sent).addEventListener('click', function () {
      form.reset(); submitted = false;
      $$('.is-invalid', form).forEach(function (el) { el.classList.remove('is-invalid'); });
      $$('.ah-field__err', form).forEach(function (el) { el.textContent = ''; });
      count.textContent = '0';
      update();
      sent.hidden = true; form.hidden = false;
      if (animate) gsap.from(form, { y: 30, opacity: 0, duration: .9, ease: 'expo.out' });
      field('name').focus();
    });
  }

  /* ---------- Contact Form 7 version of the brief ----------
     CF7 validates and sends; on success the widget's own "Thanks, {name}" panel takes over. */
  function initCf7(box) {
    if (box.dataset.ahBound) return;
    box.dataset.ahBound = '1';
    var wrap = box.closest('.ah-brief-wrap') || box.parentNode;
    var sent = one('.ah-sent', wrap);

    // Floating labels: .is-filled on fields that have a value (typed, autofilled or reset).
    var fill = function () {
      $$('.ah-field', box).forEach(function (f) {
        var c = one('input, textarea', f);
        if (c) f.classList.toggle('is-filled', c.value !== '');
      });
    };
    box.addEventListener('input', fill);
    box.addEventListener('change', fill);
    box.addEventListener('reset', function () { setTimeout(fill, 0); }, true);
    box.addEventListener('wpcf7reset', function () { setTimeout(fill, 0); });
    setTimeout(fill, 600); // after the browser's autofill
    fill();
    if (!sent) return;

    box.addEventListener('wpcf7mailsent', function (e) {
      var data = {}, picks = [];
      ((e.detail && e.detail.inputs) || []).forEach(function (i) {
        data[i.name] = i.value;
        if (/^(services|budget|timeline)(\[\])?$/.test(i.name) && i.value) picks.push(i.value);
      });
      one('.ah-sent__name', sent).textContent = String(data['your-name'] || '').trim().split(/\s+/)[0];
      one('.ah-sent__email', sent).textContent = String(data['your-email'] || '').trim();
      var list = one('.ah-sent__summary', sent);
      list.textContent = '';
      picks.forEach(function (v) { var li = document.createElement('li'); li.textContent = v; list.appendChild(li); });

      var swap = function () {
        box.hidden = true;
        sent.hidden = false;
        sent.setAttribute('tabindex', '-1');
        sent.focus({ preventScroll: true });
        if (core.scrollTo) core.scrollTo(wrap);
        refresh();
        if (!animate) return;
        gsap.timeline({ defaults: { ease: 'expo.out' } })
          .from(sent, { y: 40, opacity: 0, duration: 1 })
          .fromTo($$('.ah-sent__check *', sent), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, stagger: .25, ease: 'power2.inOut' }, '<.1')
          .from($$('.ah-sent__title, .ah-sent__text, .ah-sent__summary li, .ah-sent__actions', sent), { y: 24, opacity: 0, stagger: .06, duration: .9 }, '<.3');
        sparks(sent);
      };
      if (animate) gsap.to(box, { opacity: 0, y: -30, duration: .45, ease: 'power2.in', onComplete: function () { gsap.set(box, { clearProps: 'opacity,transform' }); swap(); } });
      else swap();
    });

    var again = one('.ah-sent__again', sent);
    if (again) again.addEventListener('click', function () {
      var form = one('form', box);
      if (form) {
        form.classList.remove('sent');
        var out = one('.wpcf7-response-output', form);
        if (out) out.textContent = '';
      }
      sent.hidden = true; box.hidden = false;
      refresh();
      if (animate) gsap.from(box, { y: 30, opacity: 0, duration: .9, ease: 'expo.out' });
      var first = one('input[name="your-name"]', box);
      if (first) first.focus();
    });
  }

  function sparks(host) {
    var r = host.getBoundingClientRect();
    var check = one('.ah-sent__check', host).getBoundingClientRect();
    var cx = check.left - r.left + check.width / 2, cy = check.top - r.top + check.height / 2;
    host.style.position = 'relative';
    for (var i = 0; i < 18; i++) {
      var s = document.createElement('span');
      s.textContent = '✦'; s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'position:absolute;pointer-events:none;color:var(--ah-ember,#ff5a2a);font-size:16px;left:' + cx + 'px;top:' + cy + 'px';
      host.appendChild(s);
      var a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 140;
      gsap.fromTo(s, { xPercent: -50, yPercent: -50, scale: .4, opacity: 1 }, {
        x: Math.cos(a) * d, y: Math.sin(a) * d, rotation: Math.random() * 360, scale: .6 + Math.random(),
        opacity: 0, duration: 1.1 + Math.random() * .6, ease: 'expo.out', delay: .5,
        onComplete: (function (el) { return function () { el.remove(); }; })(s)
      });
    }
  }

  /* ---------- FAQ accordion ---------- */
  function initFaq(faq) {
    if (faq.dataset.bound) return;
    faq.dataset.bound = '1';
    faq.classList.add('ah-faq-js'); // panels start closed only when JS runs
    var items = $$('.ah-q', faq);
    var single = faq.dataset.single === '1'; // FAQ widget: one answer open at a time

    function set(q, open) {
      var btn = one('.ah-q__btn', q), panel = one('.ah-q__panel', q);
      if (q.classList.contains('is-open') === open) return;
      q.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (!animate) { panel.style.height = open ? 'auto' : '0px'; return; }
      gsap.killTweensOf(panel);
      if (open) {
        gsap.fromTo(panel, { height: panel.offsetHeight }, { height: 'auto', duration: .8, ease: 'expo.inOut', onComplete: refresh });
        var first = panel.firstElementChild;
        if (first) gsap.fromTo(first, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .8, delay: .15, ease: 'expo.out' });
      } else {
        gsap.to(panel, { height: 0, duration: .6, ease: 'expo.inOut', onComplete: refresh });
      }
    }

    items.forEach(function (q) {
      one('.ah-q__btn', q).addEventListener('click', function () {
        var open = !q.classList.contains('is-open');
        if (open && single) items.forEach(function (o) { if (o !== q) set(o, false); });
        set(q, open);
      });
    });
    if (items[0] && faq.dataset.firstOpen !== '0') set(items[0], true); // first answer open (FAQ widget setting)
  }
  function refresh() { if (hasGsap) ScrollTrigger.refresh(); }

  /* ---------- Office clock ---------- */
  function initClock(el) {
    if (el.dataset.bound) return;
    el.dataset.bound = '1';
    // Set per site from the Contact Brief widget (data-* on .ah-office).
    var card = el.closest('.ah-office');
    var status = one('.ah-office__status', card || el.parentNode);
    var o = (card || { dataset: {} }).dataset;
    var TZ = o.tz || 'Asia/Dhaka';
    var WEEKEND = (o.weekend || 'Fri,Sat').split(',');
    var OPEN = +(o.open || 9), CLOSE = +(o.close || 19);
    var fmt, fmtDay;
    try {
      fmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
      fmtDay = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short' });
    } catch (e) { return; } // unknown time zone name: leave the static text
    var tick = function () {
      var now = new Date();
      var p = {};
      fmt.formatToParts(now).forEach(function (x) { p[x.type] = x.value; });
      var h = +p.hour % 24;
      el.textContent = String(h).padStart(2, '0') + ':' + p.minute;
      var day = fmtDay.format(now);
      var open = WEEKEND.indexOf(day) < 0 && h >= OPEN && h < CLOSE;
      status.textContent = open ? (o.openText || 'Open now') : (o.closedText || 'Closed');
      status.style.color = open ? '#3ddc84' : '';
    };
    tick(); setInterval(tick, 15000);
  }

  /* ---------- Scroll reveals ---------- */
  function reveals() {
    $$('.ah-head').forEach(function (head) {
      gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 88%' } })
        .from(one('.ah-rule', head), { scaleX: 0, duration: 1.6, ease: 'expo.inOut' })
        .from($$('.ah-label', head), { yPercent: 100, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out' }, '<.2');
    });

    $$('.ah-brief__title, .ah-faq__title').forEach(function (t) {
      splitWordMasks(t);
      gsap.from($$('.ah-mw__i', t), { yPercent: 115, rotate: 6, stagger: .05, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%' } });
    });

    $$('form.ah-brief, .ah-brief--cf7').forEach(function (form) {
      var meter = one('.ah-meter', form), fields = one('.ah-fields', form), foot = one('.ah-brief__foot', form);
      if (meter) gsap.from(meter, { y: 20, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: meter, start: 'top 90%' } });
      $$('.ah-brief__group', form).forEach(function (g) {
        gsap.from(g.querySelectorAll('legend, .ah-opt, .wpcf7-list-item'), { y: 24, opacity: 0, stagger: .04, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: g, start: 'top 88%' } });
      });
      if (fields) gsap.from($$('.ah-field', fields), { y: 30, opacity: 0, stagger: .06, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: fields, start: 'top 85%' } });
      if (foot) gsap.from(foot, { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: foot, start: 'top 92%' } });
    });
    $$('.ah-caside').forEach(function (side) {
      gsap.from(side.children, { y: 50, opacity: 0, stagger: .12, duration: 1.2, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: side, start: 'top 85%' } });
    });

    $$('.ah-faq__lead').forEach(function (lead) {
      gsap.from(lead, { y: 20, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: lead, start: 'top 90%' } });
    });
    $$('.ah-q').forEach(function (q) {
      gsap.from(one('.ah-q__btn', q).children, { y: 20, opacity: 0, stagger: .06, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: q, start: 'top 92%' } });
    });

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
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
