/* Mood board 'Partners at a glance': each group runs as three logo tickers (left, right, left) */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function build(ul) {
    if (ul.classList.contains('is-ticker')) return;
    var items = [].slice.call(ul.children), rows = [[], [], []];
    items.forEach(function (li, i) { rows[i % 3].push(li); });
    ul.innerHTML = ''; ul.classList.add('is-ticker');
    rows.forEach(function (set, r) {
      if (!set.length) return;
      var row = document.createElement('li'); row.className = 'lt-row lt-row--' + (r % 2 ? 'right' : 'left');
      var move = document.createElement('div'); move.className = 'lt-move';
      var a = document.createElement('ul'); a.className = 'lt-set';
      set.forEach(function (li) { a.appendChild(li); });
      move.appendChild(a); row.appendChild(move); ul.appendChild(row);
    });
  }
  function fill(panel) {
    if (reduce) return;
    var w = panel.clientWidth; if (!w) return;
    panel.querySelectorAll('.lt-row').forEach(function (row) {
      var move = row.querySelector('.lt-move'), a = move.querySelector('.lt-set');
      if (row.getAttribute('data-filled') === String(w)) return;
      [].slice.call(move.querySelectorAll('.lt-set[aria-hidden]')).forEach(function (u) { u.remove(); });
      [].slice.call(a.querySelectorAll('[data-clone]')).forEach(function (u) { u.remove(); });
      var orig = [].slice.call(a.children), guard = 0;
      while (a.scrollWidth < w && guard++ < 12) orig.forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('data-clone', ''); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('[data-k]').forEach(function (e) { e.removeAttribute('data-k'); }); a.appendChild(c); });
      var b = a.cloneNode(true); b.setAttribute('aria-hidden', 'true'); b.querySelectorAll('[data-k]').forEach(function (e) { e.removeAttribute('data-k'); });
      move.appendChild(b);
      move.style.setProperty('--dur', Math.round(a.scrollWidth / 38) + 's');
      row.setAttribute('data-filled', String(w)); row.classList.add('is-run');
    });
  }
  window.D2Ticker = { fill: fill };
  var sec = document.querySelector('[data-logo-grid]'); if (!sec) return;
  sec.querySelectorAll('.logos__grid').forEach(build);
  var go = function () { sec.querySelectorAll('.logos__panel:not([hidden])').forEach(fill); };
  go(); window.addEventListener('load', go);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(go, 200); });
})();
/* Direction 2 · Purposeful Simplicity: page behaviour. Each block runs only if its section exists. */
(function () {
  var K = window.InKit, motion = K.motion, reduce = K.reduce;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  var NS = 'http://www.w3.org/2000/svg';

  K.ready(function () {
    K.slideshow($('[data-hero]'), { duration: 8000 });

    /* Mega menu: hovering a platform shows its summary */
    var mega = $('[data-mega]');
    if (mega) {
      var mis = $$('[data-mi]', mega), mps = $$('[data-mp]', mega);
      var prev = function (n) {
        if (!mps.some(function (m) { return m.getAttribute('data-mp') === n; })) return;
        mis.forEach(function (m) { m.classList.toggle('is-on', m.getAttribute('data-mi') === n); });
        mps.forEach(function (m) { m.hidden = m.getAttribute('data-mp') !== n; });
      };
      mis.forEach(function (m) { ['mouseenter', 'focus'].forEach(function (ev) { m.addEventListener(ev, function () { prev(m.getAttribute('data-mi')); }); }); });
      prev('CommTB');
    }

    /* Figures come into focus as they pass the middle of the screen */
    var stats = $$('[data-stat]');
    if (stats.length && motion) {
      stats.forEach(function (s) {
        ScrollTrigger.create({ trigger: s, start: 'top 75%', end: 'bottom 35%',
          onToggle: function (self) { s.style.setProperty('--o', self.isActive ? 1 : 0.28); } });
        s.style.setProperty('--o', 0.28);
      });
    }

    /* Zaari chat */
    var chat = $('[data-chat]');
    if (chat) {
      var q = $('[data-chat-q]', chat), a = $('[data-chat-a]', chat), chips = $$('[data-chat-chip]', chat), base = a.querySelector('p').textContent, typing = null;
      var play = function (text) {
        clearInterval(typing);
        if (!motion) { q.textContent = text; return; }
        a.style.opacity = 0; q.textContent = ''; var n = 0;
        typing = setInterval(function () {
          n++; q.innerHTML = text.slice(0, n) + '<span class="caret"></span>';
          if (n >= text.length) { clearInterval(typing); q.textContent = text; gsap.fromTo(a, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, delay: 0.35, ease: 'expo.out' }); }
        }, 26);
      };
      chips.forEach(function (c, k) { c.addEventListener('click', function () {
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        a.querySelector('p').textContent = k === 0 ? base : 'Zaari prepares this from your programme data in seconds, with the source records one click away.';
        play(c.textContent);
      }); });
      if (motion) ScrollTrigger.create({ trigger: chat, start: 'top 75%', once: true, onEnter: function () { play(q.textContent); } });
    }

    /* Logo grid tabs: tiles settle in one by one */
    var lg = $('[data-logo-grid]');
    if (lg) {
      var lgSel = K.tabs(lg, function (k) {
        var p = $('[data-panel="' + k + '"]', lg);
        if (p && window.D2Ticker) window.D2Ticker.fill(p);
        if (p && motion) gsap.fromTo(p.querySelectorAll('.lt-row').length ? p.querySelectorAll('.lt-row') : p.querySelectorAll('li'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'expo.out' });
      });
      /* The groups take turns on their own, so nobody has to click to see the other logos */
      var lgTabs = $$('[data-tab]', lg);
      var lgTour = K.autoTour(lg, function () {
        var k = lgTabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
        lgSel(lgTabs[(k + 1) % lgTabs.length].getAttribute('data-tab'));
      }, { every: 7000, holds: $$('.logos__grid', lg) });
      lgTabs.forEach(function (t) { t.addEventListener('click', function () { lgTour.touch(); }); });
    }

    /* Map explorer: one continuous world map that glides between countries, like a web map.
       Leaving: highlight, pins, labels and the connector fade. Flying: pan and zoom along a smooth path
       (zooming out a little for long jumps). Landing: detailed outlines fade in, the country turns green,
       pins drop and the connector draws to the card. */
    var map = $('[data-map]');
    if (map && window.MAP_WORLD) {
      var MW = window.MAP_WORLD, places = JSON.parse($('[data-places]', map).textContent);
      var stage = $('.map__stage', map), holder = $('[data-map-svgs]', map), count = $('[data-map-count]', map);
      var card = $('.mcard', map), cards = $$('[data-map-card]', map), chipsM = $$('[data-map-pick]', map);
      var mk = function (tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
      var svg = mk('svg', { class: 'wmap', preserveAspectRatio: 'none' }, holder);
      var gWorld = mk('path', { d: MW.world, class: 'w110' }, svg);
      var layers = {};
      places.forEach(function (p) {
        var v = MW.places[p.id]; if (!v) return;
        var g = mk('g', { class: 'wdet' }, svg);
        mk('path', { d: v.detail, class: 'm-o' }, g);
        var f = mk('path', { d: v.focus, class: 'm-f' }, g);
        layers[p.id] = { g: g, f: f, v: v };
      });
      var ov = document.createElement('div'); ov.className = 'map__ov'; holder.appendChild(ov);
      var wire = mk('svg', { class: 'map__wire' }, holder);
      var wl = mk('path', { d: '', fill: 'none' }, wire);
      var wd = mk('circle', { r: 4, cx: -10, cy: -10 }, wire);
      var cur = -1, view = null, flying = null;
      var anchorX = function () { return window.innerWidth <= 1020 ? 0.5 : Math.max(0.3, ((stage.clientWidth - card.offsetWidth - 48) / 2) / stage.clientWidth); };
      var aspect = function () { return holder.clientWidth / Math.max(1, holder.clientHeight); };
      var target = function (id) { var v = MW.places[id], a = aspect(); return [v.ux, v.uy, Math.max(v.w, v.h * a)]; };
      var apply = function (p) {
        view = p; var a = aspect(), W = p[2], H = W / a, fx = anchorX();
        svg.setAttribute('viewBox', (p[0] - fx * W).toFixed(3) + ' ' + (p[1] - 0.5 * H).toFixed(3) + ' ' + W.toFixed(3) + ' ' + H.toFixed(3));
      };
      var toScreen = function (xy) { var a = aspect(), W = view[2], H = W / a, fx = anchorX(), s = holder.clientWidth / W;
        return [(xy[0] - (view[0] - fx * W)) * s, (xy[1] - (view[1] - 0.5 * H)) * s]; };
      /* van Wijk and Nuij's smooth zoom-and-pan path (the method web maps use for "fly to") */
      var zoomPath = function (p0, p1) {
        var rho = 1.42, rho2 = rho * rho, rho4 = rho2 * rho2, ux0 = p0[0], uy0 = p0[1], w0 = p0[2], ux1 = p1[0], uy1 = p1[1], w1 = p1[2];
        var dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, S, fn;
        var cosh = function (x) { return ((x = Math.exp(x)) + 1 / x) / 2; }, sinh = function (x) { return ((x = Math.exp(x)) - 1 / x) / 2; }, tanh = function (x) { return ((x = Math.exp(2 * x)) - 1) / (x + 1); };
        if (d2 < 1e-12) { S = Math.log(w1 / w0) / rho; fn = function (t) { return [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)]; }; }
        else {
          var d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1), b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1);
          var r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1); S = (r1 - r0) / rho;
          fn = function (t) { var s = t * S, c0 = cosh(r0), u = w0 / (rho2 * d1) * (c0 * tanh(rho * s + r0) - sinh(r0)); return [ux0 + u * dx, uy0 + u * dy, w0 * c0 / cosh(rho * s + r0)]; };
        }
        fn.duration = Math.min(2600, Math.max(1100, Math.abs(S) * 520));
        return fn;
      };
      var drawOverlay = function (id, animate) {
        ov.innerHTML = '';
        var v = MW.places[id];
        var cardL = window.innerWidth > 1020 ? card.getBoundingClientRect().left - holder.getBoundingClientRect().left : holder.clientWidth;
        v.labels.forEach(function (l) { var p = toScreen(l.xy); if (p[0] < 70 || p[0] > cardL - 70 || p[1] < 24 || p[1] > holder.clientHeight - 24) return; var e = document.createElement('span'); e.className = 'mlab' + (l.sea ? ' sea' : ''); e.textContent = l.n; e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; ov.appendChild(e); });
        v.pins.forEach(function (pn, k) { var p = toScreen(pn.xy); var e = document.createElement('span'); e.className = 'mpin' + (k === 0 ? ' mpin--main' : ''); e.innerHTML = '<i></i><b>' + pn.n + '</b>'; e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; ov.appendChild(e); });
        // connector: from the first pin to the card's edge
        var showWire = window.innerWidth > 1020;
        if (showWire) {
          var p0 = toScreen(v.pins[0].xy), hb = holder.getBoundingClientRect(), kb = card.getBoundingClientRect();
          var x1 = kb.left - hb.left, y1 = Math.min(Math.max(p0[1], kb.top - hb.top + 40), kb.bottom - hb.top - 40);
          var mid = x1 - 36;
          wl.setAttribute('d', 'M' + (p0[0] + 9).toFixed(1) + ' ' + p0[1].toFixed(1) + ' H' + mid.toFixed(1) + ' V' + y1.toFixed(1) + ' H' + x1.toFixed(1));
          wd.setAttribute('cx', x1); wd.setAttribute('cy', y1);
        }
        wire.style.display = showWire ? '' : 'none';
        var pins = $$('.mpin', ov), labs = $$('.mlab', ov);
        if (animate && motion) {
          var L = wl.getTotalLength ? wl.getTotalLength() : 0;
          gsap.fromTo(pins, { scale: 0 }, { scale: 1, duration: 0.7, stagger: 0.12, ease: 'back.out(2.2)' });
          gsap.fromTo(labs, { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.15 });
          if (showWire) { wl.style.strokeDasharray = L; gsap.fromTo(wl, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 0.8, delay: 0.35, ease: 'power2.inOut' }); gsap.fromTo(wd, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 1.05 }); }
          else { wd.style.opacity = 0; }
        } else { wl.style.strokeDasharray = ''; wl.style.strokeDashoffset = ''; wd.style.opacity = 1; }
      };
      var land = function (id, animate) {
        Object.keys(layers).forEach(function (x) { layers[x].g.classList.toggle('is-on', x === id); layers[x].f.classList.toggle('is-lit', false); });
        holder.classList.add('is-landed');
        setTimeout(function () { layers[id].f.classList.add('is-lit'); }, animate && motion ? 120 : 0);
        drawOverlay(id, animate);
      };
      var leave = function () {
        holder.classList.remove('is-landed');
        Object.keys(layers).forEach(function (x) { layers[x].f.classList.remove('is-lit'); });
        if (motion) { gsap.to($$('.mpin,.mlab', ov), { opacity: 0, duration: 0.25 }); gsap.to([wl, wd], { opacity: 0, duration: 0.25, onComplete: function () { wl.setAttribute('d', ''); wd.setAttribute('cx', -10); wl.style.opacity = ''; } }); }
        else { ov.innerHTML = ''; wl.setAttribute('d', ''); }
      };
      var showCard = function (id) {
        cards.forEach(function (c) { c.hidden = c.getAttribute('data-map-card') !== id; });
        if (motion) gsap.fromTo($('[data-map-card="' + id + '"]', map).children, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
      };
      var show = function (k, instant) {
        k = (k + places.length) % places.length; if (k === cur && !instant) return;
        cur = k; var id = places[k].id;
        chipsM.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-map-pick') === id)); });
        count.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(places.length).padStart(2, '0'); runTimer(7000);
        if (flying) { flying.kill(); flying = null; }
        if (instant || !motion || !view) { apply(target(id)); land(id, false); showCard(id); return; }
        leave();
        var path = zoomPath(view.slice(), target(id)), o = { t: 0 };
        flying = gsap.to(o, { t: 1, duration: path.duration / 1000, delay: 0.3, ease: 'power1.inOut',
          onUpdate: function () { apply(path(o.t)); },
          onComplete: function () { flying = null; apply(target(id)); land(id, true); showCard(id); } });
      };
      /* The map tours the places on its own, every 7 seconds, while the section is on screen */
      var timerEl = $('[data-map-timer]', map);
      function runTimer(ms) { if (!timerEl) return; timerEl.classList.remove('is-run'); void timerEl.offsetWidth; timerEl.style.setProperty('--t', ms + 'ms'); timerEl.classList.add('is-run'); }
      var mapTour = K.autoTour(map, function () { if (!flying) show(cur + 1); }, { every: 7000, holds: [card, $('.map__nav', map)].concat(chipsM) });
      var tourTouch = mapTour.touch; mapTour.touch = function () { tourTouch(); runTimer(16000); };
      chipsM.forEach(function (c) { c.addEventListener('click', function () { show(places.findIndex(function (p) { return p.id === c.getAttribute('data-map-pick'); })); mapTour.touch(); }); });
      $$('[data-map-step]', map).forEach(function (b) { b.addEventListener('click', function () { show(cur + parseInt(b.getAttribute('data-map-step'), 10)); mapTour.touch(); }); });
      var start = places.findIndex(function (p) { return p.id === 'united-kingdom'; });
      show(start, true);
      if ('IntersectionObserver' in window && timerEl) new IntersectionObserver(function (es) { if (es[0].isIntersecting) runTimer(7000); }, { threshold: 0.35 }).observe(map);
      var rt = null; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (!flying) { apply(target(places[cur].id)); drawOverlay(places[cur].id, false); } }, 150); });
    }

    /* Collage: photos drift at different depths */
    var col = $('[data-collage]');
    if (col && motion && window.innerWidth > 760) {
      $$('[data-depth]', col).forEach(function (ph) {
        var d = parseFloat(ph.getAttribute('data-depth'));
        gsap.fromTo(ph, { y: 90 * d }, { y: -90 * d, ease: 'none', scrollTrigger: { trigger: col, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }

    /* Insights filter: dims cards outside the chosen type */
    var fb = $$('[data-ins-filter]');
    if (fb.length) fb.forEach(function (b) { b.addEventListener('click', function () {
      var f = b.getAttribute('data-ins-filter');
      fb.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('[data-ins]').forEach(function (c) { c.classList.toggle('is-dim', f !== 'All' && c.getAttribute('data-ins') !== f); });
    }); });

    /* About: timeline rows come into focus */
    var rows = $$('[data-tl]');
    if (rows.length && motion) rows.forEach(function (r) {
      r.classList.add('is-dim');
      ScrollTrigger.create({ trigger: r, start: 'top 70%', end: 'bottom 40%', onToggle: function (s) { r.classList.toggle('is-dim', !s.isActive); } });
    });

    /* About: network diagram draws itself, nodes light in turn */
    var net = $('[data-net]');
    if (net) {
      var lines = $$('[data-net-line]', net), nodes = $$('[data-net-node]', net);
      if (motion) {
        lines.forEach(function (l) { var L = l.getTotalLength(); l.style.strokeDasharray = L; l.style.strokeDashoffset = L; });
        var tl = gsap.timeline({ scrollTrigger: { trigger: net, start: 'top 70%', once: true } });
        tl.to(lines, { strokeDashoffset: 0, duration: 1.4, stagger: 0.18, ease: 'expo.out' })
          .fromTo(nodes, { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: 0.6, stagger: 0.15, ease: 'back.out(2)' }, 0.4);
        var k = 0; setInterval(function () { if (document.hidden) return; nodes.forEach(function (n, j) { n.classList.toggle('is-on', j === k); }); $$('[data-net-text]').forEach(function (t, j) { t.classList.toggle('is-on', j === k); }); k = (k + 1) % nodes.length; }, 2600);
      }
    }

    /* Flow lines (infrastructure, CommTB loop): a dot travels the path */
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
/* Design system: a small map sample, cut from the same world map */
(function(){var K=window.InKit;K.ready(function(){var m=document.querySelector('[data-map-mini]');if(!m||!window.MAP_WORLD)return;var v=window.MAP_WORLD.places['belgium'];var a=m.clientWidth/m.clientHeight,W=Math.max(v.w,v.h*a)*1.1,H=W/a;
m.innerHTML='<svg class="wmap" viewBox="'+(v.ux-0.5*W)+' '+(v.uy-0.5*H)+' '+W+' '+H+'" preserveAspectRatio="none"><g class="wdet is-on"><path class="m-o" d="'+v.detail+'"/><path class="m-f is-lit" d="'+v.focus+'"/></g></svg>';});})();

/* Mood board pass: khaki progress bar under the sticky Impact heading */
(function(){var bar=document.querySelector('[data-stats-bar]'),list=document.querySelector('[data-stats]');if(!bar||!list)return;
var f=function(){var r=list.getBoundingClientRect(),h=window.innerHeight,p=(h*0.6-r.top)/Math.max(1,r.height-h*0.2);bar.style.setProperty('--p',Math.max(0,Math.min(1,p)).toFixed(3));};
window.addEventListener('scroll',f,{passive:true});window.addEventListener('resize',f);f();})();
