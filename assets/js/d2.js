/* Direction 2 · Purposeful Simplicity: page behaviour. Each block runs only if its section exists. */
(function () {
  var K = window.InKit, motion = K.motion, reduce = K.reduce;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  var NS = 'http://www.w3.org/2000/svg';

  K.ready(function () {
    K.slideshow($('[data-hero]'), { duration: 8000 });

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
    if (lg) K.tabs(lg, function (k) {
      var p = $('[data-panel="' + k + '"]', lg);
      if (p && motion) gsap.fromTo(p.querySelectorAll('li'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.025, ease: 'expo.out' });
    });

    /* Map explorer: one country at a time, drawn from precomputed outlines */
    var map = $('[data-map]');
    if (map && window.MAP_VIEWS) {
      var places = JSON.parse($('[data-places]', map).textContent), holder = $('[data-map-svgs]', map), count = $('[data-map-count]', map);
      var svgs = {}, cur = 0;
      places.forEach(function (p) {
        var v = window.MAP_VIEWS[p.id]; if (!v) return;
        var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 ' + v.w + ' ' + v.h); s.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        var o = document.createElementNS(NS, 'path'); o.setAttribute('d', v.others); o.setAttribute('class', 'm-o'); s.appendChild(o);
        var f = document.createElementNS(NS, 'path'); f.setAttribute('d', v.focus); f.setAttribute('class', 'm-f'); s.appendChild(f);
        v.labels.forEach(function (l) { var t = document.createElementNS(NS, 'text'); t.setAttribute('x', l.xy[0]); t.setAttribute('y', l.xy[1]); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'm-l' + (l.sea ? ' sea' : '')); t.textContent = l.n; s.appendChild(t); });
        v.pins.forEach(function (pn) {
          var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'm-p');
          var c1 = document.createElementNS(NS, 'circle'); c1.setAttribute('cx', pn.xy[0]); c1.setAttribute('cy', pn.xy[1]); c1.setAttribute('r', 16);
          var c2 = document.createElementNS(NS, 'circle'); c2.setAttribute('cx', pn.xy[0]); c2.setAttribute('cy', pn.xy[1]); c2.setAttribute('r', 7);
          var t = document.createElementNS(NS, 'text'); t.setAttribute('x', pn.xy[0] + 14); t.setAttribute('y', pn.xy[1] + 30); t.setAttribute('class', 'm-pl'); t.textContent = pn.n;
          g.appendChild(c1); g.appendChild(c2); g.appendChild(t); s.appendChild(g);
        });
        holder.appendChild(s); svgs[p.id] = s;
      });
      var chipsM = $$('[data-map-pick]', map), cards = $$('[data-map-card]', map);
      var show = function (k) {
        cur = (k + places.length) % places.length; var id = places[cur].id;
        Object.keys(svgs).forEach(function (x) { svgs[x].classList.toggle('is-on', x === id); });
        cards.forEach(function (c) { c.hidden = c.getAttribute('data-map-card') !== id; });
        chipsM.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-map-pick') === id)); });
        count.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(places.length).padStart(2, '0');
        if (motion) {
          var card = $('[data-map-card="' + id + '"]', map);
          gsap.fromTo(card.children, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
          var pins = svgs[id].querySelectorAll('.m-p');
          gsap.fromTo(pins, { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: 0.8, delay: 0.3, stagger: 0.1, ease: 'back.out(2)' });
        }
      };
      chipsM.forEach(function (c) { c.addEventListener('click', function () { show(places.findIndex(function (p) { return p.id === c.getAttribute('data-map-pick'); })); }); });
      $$('[data-map-step]', map).forEach(function (b) { b.addEventListener('click', function () { show(cur + parseInt(b.getAttribute('data-map-step'), 10)); }); });
      show(places.findIndex(function (p) { return p.id === 'united-kingdom'; }));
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
/* Design system: a small map sample */
(function(){var K=window.InKit;K.ready(function(){var m=document.querySelector('[data-map-mini]');if(!m||!window.MAP_VIEWS)return;var v=window.MAP_VIEWS['belgium'];m.innerHTML='<svg viewBox="0 0 '+v.w+' '+v.h+'" preserveAspectRatio="xMidYMid slice"><path class="m-o" d="'+v.others+'" fill="#D5D9CF" stroke="#E8EBE3"/><path d="'+v.focus+'" fill="#9CAD3A" stroke="#E8EBE3"/>'+v.pins.map(function(p){return '<circle cx="'+p.xy[0]+'" cy="'+p.xy[1]+'" r="16" fill="rgba(57,73,41,.18)"/><circle cx="'+p.xy[0]+'" cy="'+p.xy[1]+'" r="7" fill="#394929" stroke="#fff" stroke-width="2.5"/><text x="'+(p.xy[0]+14)+'" y="'+(p.xy[1]+30)+'" style="font:500 15px Satoshi,sans-serif">'+p.n+'</text>';}).join('')+v.labels.map(function(l){return '<text x="'+l.xy[0]+'" y="'+l.xy[1]+'" text-anchor="middle" style="font:500 11px Rethink Sans,sans-serif;letter-spacing:.12em;text-transform:uppercase;fill:#8C9185">'+l.n.toUpperCase()+'</text>';}).join('')+'</svg>';});})();
