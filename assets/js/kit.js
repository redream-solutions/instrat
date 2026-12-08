/* InStrat prototype v2: shared behaviour for both directions.
   Everything is visible and usable without JavaScript and with reduced motion. */
(function () {
  var doc = document.documentElement;
  var edit = !!(window.InEdit && window.InEdit.editing);
  var reduce = edit || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var motion = hasGsap && !reduce;
  var K = (window.InKit = window.InKit || {});
  K.reduce = reduce; K.motion = motion;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, window.SplitText || {});
  history.scrollRestoration = 'manual';

  /* ---------- Smooth scroll ---------- */
  var lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  K.lenis = lenis;
  if (hasGsap) window.addEventListener('scroll', function () { ScrollTrigger.update(); }, { passive: true });
  function headerOffset() { var h = document.querySelector('[data-header]'); return h ? h.offsetHeight + 8 : 0; }
  K.scrollTo = function (target) {
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { offset: -headerOffset(), duration: 1.2 });
    else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - headerOffset(), behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-soon')) return;
    var id = a.getAttribute('href').slice(1); if (!id) return;
    var t = document.getElementById(id); if (!t) return;
    e.preventDefault(); closeMenus(); K.scrollTo(t);
  });
  window.addEventListener('load', function () {
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { K.scrollTo(t); }, 300); }
    else window.scrollTo(0, 0);
    if (hasGsap) ScrollTrigger.refresh();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (hasGsap) ScrollTrigger.refresh(); });

  /* ---------- Header state ---------- */
  var header = document.querySelector('[data-header]');
  if (header) {
    var lastY = 0, hero = document.querySelector('[data-hero]');
    var onScroll = function () {
      var y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 40);
      // past the hero photo: lets a header that sits over a photo change its look once the photo has gone
      header.classList.toggle('is-past', hero ? hero.getBoundingClientRect().bottom <= header.offsetHeight + 2 : y > 40);
      if (header.hasAttribute('data-hide-on-scroll')) header.classList.toggle('is-hidden', y > 400 && y > lastY && !header.classList.contains('menu-open'));
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); onScroll();
  }

  /* ---------- Menus (dropdown + overlay) ---------- */
  function closeMenus(except) {
    document.querySelectorAll('[data-menu].is-open').forEach(function (m) {
      if (m === except) return; m.classList.remove('is-open');
      var b = document.querySelector('[data-menu-toggle="' + m.id + '"]'); if (b) b.setAttribute('aria-expanded', 'false');
    });
    if (header) header.classList.remove('menu-open');
    doc.classList.remove('menu-lock');
    if (lenis) lenis.start();
  }
  document.querySelectorAll('[data-menu-toggle]').forEach(function (b) {
    var m = document.getElementById(b.getAttribute('data-menu-toggle')); if (!m) return;
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var open = !m.classList.contains('is-open');
      closeMenus(m);
      m.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open));
      if (m.hasAttribute('data-overlay')) { doc.classList.toggle('menu-lock', open); if (header) header.classList.toggle('menu-open', open); if (lenis) { if (open) lenis.stop(); else lenis.start(); } }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('[data-menu]')) closeMenus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenus(); });

  /* ---------- Prototype note for pages built next round ---------- */
  var toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast); var tt = null;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-soon]'); if (!a) return;
    e.preventDefault();
    var n = a.getAttribute('data-soon');
    toast.innerHTML = '<span><b>Prototype note.</b> The ' + n + ' page is designed once a direction is chosen.</span>';
    toast.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('is-on'); }, 3600);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-demo-form]'); if (!f) return; e.preventDefault();
    toast.innerHTML = '<span><b>Prototype note.</b> Newsletter sign-up is connected when the site is built.</span>';
    toast.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('is-on'); }, 3600);
  });

  /* ---------- Reveals ---------- */
  K.reveal = function (root) {
    root = root || document;
    if (!motion) return;
    // Headings: lines rise from a mask
    if (window.SplitText) {
      root.querySelectorAll('[data-split]').forEach(function (h) {
        h._split = SplitText.create(h, {
          type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
          onSplit: function (self) {
            return gsap.from(self.lines, { yPercent: 112, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
          }
        });
      });
    }
    // Blocks: rise and fade, batched
    var els = [].slice.call(root.querySelectorAll('[data-rv]:not([data-rv="clip"])'));
    gsap.set(els, { autoAlpha: 0, y: 28 });
    ScrollTrigger.batch(els, { start: 'top 90%', once: true, onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', overwrite: true }); } });
    // Safety net: anything on screen that is still hidden after a moment is shown, so content never stays blank
    if ('IntersectionObserver' in window) {
      var safe = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target; safe.unobserve(el);
          setTimeout(function () { if (parseFloat(getComputedStyle(el).opacity) < 0.05) gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out' }); }, 1200);
        });
      });
      els.forEach(function (el) { safe.observe(el); });
    }
    // Pictures: a shutter that opens upwards
    root.querySelectorAll('[data-rv="clip"]').forEach(function (el) {
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    // Gentle parallax on marked pictures
    root.querySelectorAll('[data-parallax]').forEach(function (el) {
      var amt = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      gsap.fromTo(el, { yPercent: -amt * 50 }, { yPercent: amt * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  };

  /* ---------- Hero slideshow: slow cross-fade, pause control ---------- */
  K.slideshow = function (root, opts) {
    if (!root) return;
    opts = opts || {};
    var slides = [].slice.call(root.querySelectorAll('[data-slide]'));
    var caps = [].slice.call(root.querySelectorAll('[data-cap]'));
    var bars = [].slice.call(root.querySelectorAll('[data-bar]'));
    var count = root.querySelector('[data-count-label]');
    var pauseBtn = root.querySelector('[data-pause]');
    var i = 0, timer = null, paused = reduce, dur = opts.duration || 7000;
    root.style.setProperty('--slide-dur', dur + 'ms');
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      caps.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
      bars.forEach(function (b, k) {
        b.classList.remove('is-run'); b.classList.toggle('is-done', k < i);
        if (k === i) { void b.offsetWidth; b.classList.add(paused ? 'is-done' : 'is-run'); }
      });
      if (count) count.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    }
    function tick() { clearTimeout(timer); if (!paused) timer = setTimeout(function () { show(i + 1); tick(); }, dur); }
    if (pauseBtn) {
      var setLabel = function () { pauseBtn.setAttribute('aria-pressed', String(paused)); var s = pauseBtn.querySelector('[data-pause-label]'); if (s) s.textContent = paused ? 'Play slideshow' : 'Pause slideshow'; pauseBtn.classList.toggle('is-paused', paused); };
      pauseBtn.addEventListener('click', function () { paused = !paused; setLabel(); show(i); tick(); });
      setLabel();
    }
    bars.forEach(function (b, k) { b.addEventListener('click', function () { show(k); tick(); }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else tick(); });
    show(0); tick();
  };

  /* ---------- Count-up figures ---------- */
  K.countUp = function (els) {
    [].slice.call(els).forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-to')), final = el.getAttribute('data-final') || el.textContent;
      var grp = to >= 10000;
      function fmt(v) { var r = Math.round(v); return grp ? r.toLocaleString('en-GB') : String(r); }
      if (!motion || !('IntersectionObserver' in window)) { el.textContent = final; return; }
      el.textContent = fmt(0) + (el.getAttribute('data-suffix') || '');
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect();
        var t0 = performance.now(), d = 1700;
        (function f(t) { var p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 4); el.textContent = p < 1 ? fmt(to * e) + (el.getAttribute('data-suffix') || '') : (el.getAttribute('data-final') || final); if (p < 1) requestAnimationFrame(f); })(t0);
      }, { threshold: 0.6 });
      io.observe(el);
    });
  };

  /* ---------- Tabs ---------- */
  K.tabs = function (root, onChange) {
    if (!root) return;
    var tabs = [].slice.call(root.querySelectorAll('[data-tab]'));
    var panels = [].slice.call(root.querySelectorAll('[data-panel]'));
    function sel(k) {
      tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== k; });
      if (onChange) onChange(k);
    }
    tabs.forEach(function (t, n) {
      t.addEventListener('click', function () { sel(t.getAttribute('data-tab')); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var m = (n + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; tabs[m].focus(); sel(tabs[m].getAttribute('data-tab'));
      });
    });
    sel(tabs[0].getAttribute('data-tab'));
    return sel;
  };

  /* ---------- Bars that grow into view ---------- */
  K.bars = function (els) {
    [].slice.call(els).forEach(function (b) {
      var h = b.getAttribute('data-h');
      if (!motion) { b.style.setProperty('--h', h); return; }
      b.style.setProperty('--h', '0%');
      ScrollTrigger.create({ trigger: b, start: 'top 85%', once: true, onEnter: function () { gsap.to(b, { '--h': h, duration: 1.4, ease: 'expo.out' }); } });
    });
  };

  /* ---------- Auto tour: moves a selection on by itself while its section is on screen.
     Waits while the pointer rests on one of the given controls, and for a while after someone picks by hand. ---------- */
  K.autoTour = function (section, step, opts) {
    opts = opts || {};
    var api = { touch: function () {} };
    if (reduce || !section) return api;
    var every = opts.every || 7000, rest = opts.rest || 16000, holds = (opts.holds || []).filter(Boolean);
    var visible = false, until = 0, t = null;
    var arm = function (ms) { clearTimeout(t); t = setTimeout(tick, ms); };
    var held = function () { return holds.some(function (el) { return el.matches(':hover'); }); };
    function tick() {
      var wait = until - Date.now();
      if (wait > 0) { arm(wait); return; }
      if (visible && !document.hidden && !held()) step();
      arm(every);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var was = visible; visible = es[0].isIntersecting;
        if (visible && !was) arm(every);
      }, { threshold: 0.35 }).observe(section);
    } else visible = true;
    api.touch = function () { until = Date.now() + rest; arm(rest); };
    arm(every);
    return api;
  };

  K.ready = function (fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); };
  K.ready(function () {
    K.reveal();
    K.countUp(document.querySelectorAll('[data-to]'));
    K.bars(document.querySelectorAll('[data-h]'));
    document.querySelectorAll('[data-tabs]').forEach(function (t) { if (!t.hasAttribute('data-tabs-custom')) K.tabs(t); });
  });
})();
