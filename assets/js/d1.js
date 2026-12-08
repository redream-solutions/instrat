/* Direction 1 · Patterns of Progress: page behaviour. Each block runs only if its section exists. */
(function () {
  var K = window.InKit, motion = K.motion, reduce = K.reduce;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  K.ready(function () {
    /* Hero slideshow */
    K.slideshow($('[data-hero]'), { duration: 7000 });

    /* Platform contents: highlight the group in view */
    var toc = $$('[data-toc]');
    if (toc.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) toc.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('data-toc') === e.target.id); }); });
      }, { rootMargin: '-40% 0px -55% 0px' });
      toc.forEach(function (a) { var g = document.getElementById(a.getAttribute('data-toc')); if (g) io.observe(g); });
      toc[0].classList.add('is-on');
    }

    /* Leaf + circle: drift apart as the section passes */
    $$('[data-leaf]').forEach(function (el) {
      if (!motion) return;
      var a = el.querySelector('.lf-a'), b = el.querySelector('.lf-b');
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
        .fromTo(a, { rotation: -8, transformOrigin: '50% 50%' }, { rotation: 6, ease: 'none' }, 0)
        .fromTo(b, { x: -60, y: 40 }, { x: 10, y: -20, ease: 'none' }, 0);
    });

    /* CTA arcs grow in */
    var arcs = $('.cta__arcs');
    if (arcs && motion) {
      gsap.fromTo(arcs.querySelectorAll('path'), { scale: 0.55, transformOrigin: '100% 100%' }, { scale: 1, duration: 1.6, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: arcs.parentElement, start: 'top 70%', once: true } });
    }

    /* Zaari chat: type the question, then answer; chips replay */
    var chat = $('[data-chat]');
    if (chat) {
      var q = $('[data-chat-q]', chat), a = $('[data-chat-a]', chat), chips = $$('[data-chat-chip]', chat);
      var answers = {};
      answers[chips[0] ? chips[0].textContent : ''] = a.querySelector('p').textContent;
      var typing = null;
      var play = function (text) {
        clearInterval(typing);
        if (!motion) { q.textContent = text; a.style.opacity = 1; return; }
        a.style.opacity = 0; q.textContent = ''; var n = 0;
        typing = setInterval(function () {
          n++; q.innerHTML = text.slice(0, n) + '<span class="caret"></span>';
          if (n >= text.length) { clearInterval(typing); q.textContent = text; gsap.fromTo(a, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, delay: 0.35, ease: 'expo.out' }); }
        }, 26);
      };
      var base = a.querySelector('p').textContent;
      chips.forEach(function (c, k) {
        c.addEventListener('click', function () {
          chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
          a.querySelector('p').textContent = k === 0 ? base : 'Zaari prepares this from your programme data in seconds, with the source records one click away.';
          play(c.textContent);
        });
      });
      if (motion) ScrollTrigger.create({ trigger: chat, start: 'top 75%', once: true, onEnter: function () { play(q.textContent); } });
    }

    /* Partners on an arc: three groups, one highlighted at a time, slowly */
    var arc = $('[data-arc-logos]');
    if (arc) {
      var ring = $('[data-ring]', arc), pool = $$('[data-pid]', arc), tabs = $$('[data-arc-tab]', arc);
      var nowName = $('[data-now-name]', arc), nowGroup = $('[data-now-group]', arc);
      var groupNames = {}; tabs.forEach(function (t) { groupNames[t.getAttribute('data-arc-tab')] = t.querySelector('b').textContent; });
      var items = [], idx = 0, timer = null, hold = false, shown = 0, onScreen = !('IntersectionObserver' in window);
      if (!onScreen) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; }, { threshold: 0.3 }).observe(arc);
      var layout = function () {
        var W = ring.parentElement.clientWidth, n = items.length; if (!n || window.innerWidth <= 760) return;
        var s = Math.max(70, Math.min(104, W / (n + 1.6))), R = Math.max(W * 0.62, 520), cy = R;
        var span = 2 * Math.asin(Math.min(0.98, (W / 2 - s * 0.6) / R));
        items.forEach(function (li, k) {
          var t = n === 1 ? 0.5 : k / (n - 1), th = -Math.PI / 2 - span / 2 + span * t;
          var x = Math.cos(th) * R, y = cy + Math.sin(th) * R;
          li.style.setProperty('--s', s + 'px');
          li.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y + s * 0.6).toFixed(1) + 'px)' + (li.classList.contains('is-on') ? ' scale(1.18)' : '');
        });
      };
      var focus = function (k) {
        idx = (k + items.length) % items.length;
        items.forEach(function (li, j) { li.classList.toggle('is-on', j === idx); });
        var li = items[idx]; nowName.textContent = li.getAttribute('data-name'); nowGroup.textContent = groupNames[li.getAttribute('data-group')];
        layout();
      };
      var fill = function (g) {
        ring.innerHTML = ''; items = []; shown = 0;
        pool.filter(function (p) { return p.getAttribute('data-group') === g; }).forEach(function (p) {
          var li = document.createElement('li'); li.setAttribute('data-name', p.getAttribute('data-name')); li.setAttribute('data-group', g); li.tabIndex = 0;
          var im = p.cloneNode(); im.removeAttribute('data-pid'); im.removeAttribute('loading'); li.appendChild(im);
          li.addEventListener('mouseenter', function () { hold = true; focus(items.indexOf(li)); });
          li.addEventListener('focus', function () { hold = true; focus(items.indexOf(li)); });
          li.addEventListener('mouseleave', function () { hold = false; });
          ring.appendChild(li); items.push(li);
        });
        if (motion) gsap.fromTo(items, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.035, ease: 'expo.out', clearProps: 'opacity,y' });
        focus(Math.floor(items.length / 2));
      };
      tabs.forEach(function (t) {
        t.addEventListener('click', function () { tabs.forEach(function (x) { x.setAttribute('aria-selected', String(x === t)); }); fill(t.getAttribute('data-arc-tab')); });
      });
      fill(tabs[0].getAttribute('data-arc-tab'));
      window.addEventListener('resize', layout);
      /* Every logo in a group gets its turn, then the arc moves on to the next group, and back to the first */
      var nextGroup = function () {
        var k = tabs.findIndex(function (x) { return x.getAttribute('aria-selected') === 'true'; });
        var t = tabs[(k + 1) % tabs.length];
        tabs.forEach(function (x) { x.setAttribute('aria-selected', String(x === t)); });
        fill(t.getAttribute('data-arc-tab'));
      };
      if (!reduce) timer = setInterval(function () {
        if (hold || document.hidden || !onScreen) return;
        shown++;
        if (shown >= items.length) nextGroup(); else focus(idx + 1);
      }, 3000);
    }

    /* Globe: Brand Bible colours on cream; chips select a place; a line joins marker and card */
    var canvas = $('[data-globe]');
    if (canvas && K.globe) {
      var places = JSON.parse($('[data-places]').textContent);
      var wire = $('[data-wire]'), card = $('[data-gcard]'), stage = canvas.parentElement;
      var g = K.globe(canvas, {
        places: places, home: places[0], startLon: 8, startLat: 18,
        sea: '#394929', land: '#B5C45A', marker: '#F1EFE3', collab: '#FFFFFF', accent: '#D54A27', halo: 'rgba(241,239,227,.25)',
        arc: 'rgba(156,173,58,.5)', arcs: true, labels: false, labelColor: '#fff', labelSize: 13,
        onFrame: function (p) {
          if (!wire || window.innerWidth <= 760) return;
          if (!p || p[2] <= 0) { wire.setAttribute('points', ''); return; }
          var cb = canvas.getBoundingClientRect(), sb = stage.getBoundingClientRect(), kb = card.getBoundingClientRect();
          var x = cb.left - sb.left + p[0], y = cb.top - sb.top + p[1];
          var ex = kb.left - sb.left, ey = kb.top - sb.top + 36;
          wire.setAttribute('points', x.toFixed(1) + ',' + y.toFixed(1) + ' ' + x.toFixed(1) + ',' + ey.toFixed(1) + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1));
        }
      });
      var chips = $$('[data-place]'), cur = 0;
      var pick = function (id) {
        var k = places.findIndex(function (p) { return p.id === id; }); cur = k;
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-place') === id)); });
        $$('[data-gcard-p]', card).forEach(function (p) { p.hidden = p.getAttribute('data-gcard-p') !== id; });
        if (motion) gsap.fromTo(card, { y: 12, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
        g.select(k);
      };
      /* The globe tours the places on its own, every 7 seconds, while the section is on screen */
      var tour = K.autoTour(stage.closest('section'), function () { pick(places[(cur + 1) % places.length].id); }, { every: 7000, holds: [$('.glob__chips'), card] });
      chips.forEach(function (c) { c.addEventListener('click', function () { pick(c.getAttribute('data-place')); tour.touch(); }); });
      canvas.addEventListener('pointerdown', function () { tour.touch(); });
      pick('united-kingdom');
    }

    /* ---------- About: growth on an arc (scroll moves through the years) ---------- */
    var growth = $('[data-growth]');
    if (growth) {
      var pts = $$('[data-gp]', growth), notes = $$('[data-gn]', growth), dot = $('[data-gdot]', growth);
      var setYear = function (k) {
        pts.forEach(function (p, j) { p.classList.toggle('is-on', j === k); p.classList.toggle('is-past', j < k); });
        notes.forEach(function (n, j) { n.classList.toggle('is-on', j === k); });
      };
      setYear(pts.length - 1);
      pts.forEach(function (p, j) { p.addEventListener('click', function () { setYear(j); }); });
      var prog = $('[data-gprog]', growth);
      if (motion && window.innerWidth > 900) {
        growth.classList.add('is-pinned');
      }
      /* Only hold the section if everything fits on this screen; otherwise it stays a normal section with clickable years */
      if (growth.classList.contains('is-pinned') && growth.offsetHeight > window.innerHeight + 2) growth.classList.remove('is-pinned');
      if (growth.classList.contains('is-pinned')) {
        setYear(0);
        if (prog) prog.style.setProperty('--p', 0.02);
        /* About 1.4 screens of scrolling moves through all seven years; the progress line shows how far is left */
        ScrollTrigger.create({ trigger: growth, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * 1.4); }, pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (s) { setYear(Math.min(pts.length - 1, Math.floor(s.progress * pts.length * 0.999))); if (prog) prog.style.setProperty('--p', Math.max(0.02, s.progress)); } });
      }
    }

    /* About: sticky steps with a photo that changes */
    var steps = $('[data-steps]');
    if (steps) {
      var items2 = $$('[data-step]', steps), pics = $$('[data-step-img]', steps);
      var on = function (k) { items2.forEach(function (s, j) { s.classList.toggle('is-on', j === k); }); pics.forEach(function (p, j) { p.classList.toggle('is-on', j === k); }); };
      on(0);
      items2.forEach(function (s, j) { s.querySelector('button').addEventListener('click', function () { on(j); }); });
      if (motion && window.innerWidth > 900) steps.classList.add('is-pinned');
      if (steps.classList.contains('is-pinned') && steps.offsetHeight > window.innerHeight + 2) steps.classList.remove('is-pinned');
      if (steps.classList.contains('is-pinned')) {
        ScrollTrigger.create({ trigger: steps, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * 1.1); }, pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (s) { on(Math.min(items2.length - 1, Math.floor(s.progress * items2.length * 0.999))); } });
      }
    }

    /* About: team carousel with a progress bar */
    var team = $('[data-carousel]');
    if (team) {
      var track = $('[data-track]', team), bar = $('[data-progress]', team);
      var upd = function () { var max = track.scrollWidth - track.clientWidth; bar.style.transform = 'scaleX(' + (max > 0 ? Math.max(0.12, (track.scrollLeft + track.clientWidth) / track.scrollWidth) : 1) + ')'; };
      track.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
      $$('[data-car]', team).forEach(function (b) { b.addEventListener('click', function () { track.scrollBy({ left: (b.getAttribute('data-car') === 'next' ? 1 : -1) * track.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }); }); });
      if (motion) {
        var down = false, sx = 0, sl = 0;
        track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = track.scrollLeft; track.classList.add('is-drag'); });
        window.addEventListener('pointermove', function (e) { if (down) track.scrollLeft = sl - (e.clientX - sx); });
        window.addEventListener('pointerup', function () { down = false; track.classList.remove('is-drag'); });
      }
    }

    /* Infrastructure flow and CommTB loop: a dot travels along the path */
    $$('[data-flow]').forEach(function (svg) {
      var path = svg.querySelector('[data-flow-path]'), dots = $$('[data-flow-dot]', svg);
      if (!path || !motion) return;
      var L = path.getTotalLength();
      path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
      gsap.to(path, { strokeDashoffset: 0, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: svg, start: 'top 80%', once: true } });
      dots.forEach(function (d, k) {
        var o = { t: k / dots.length };
        gsap.to(o, { t: o.t + 1, duration: parseFloat(svg.getAttribute('data-flow')) || 6, repeat: -1, ease: 'none', onUpdate: function () { var pt = path.getPointAtLength((o.t % 1) * L); d.setAttribute('cx', pt.x); d.setAttribute('cy', pt.y); } });
      });
    });
  });
})();
