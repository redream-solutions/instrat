/* Dotted globe (canvas), carried over from the v1 prototype and extended with an on-frame hook. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var K = (window.InKit = window.InKit || {});
  /* ---------- Dotted globe on canvas ---------- */
  K.globe = function (canvas, opts) {
    var dots = window.LAND_DOTS || [], places = opts.places || [], home = opts.home || places[0];
    var ctx = canvas.getContext('2d'), DPR = Math.min(2, window.devicePixelRatio || 1);
    var lam = -(opts.startLon != null ? opts.startLon : 10), phi = opts.startLat != null ? opts.startLat : 12;
    var tLam = lam, tPhi = phi, sel = -1, running = false, visible = false, arcT = reduce ? 1 : 0, spin = !reduce;
    var R = Math.PI / 180, W = 0, H = 0, r = 0, cx = 0, cy = 0, lastT = 0, idleSince = 0;
    function size() {
      var b = canvas.getBoundingClientRect(); W = b.width; H = b.height;
      canvas.width = W * DPR; canvas.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      r = Math.min(W, H) * 0.46; cx = W / 2; cy = H / 2; draw();
    }
    function proj(lon, lat, alt) {
      var l = (lon + lam) * R, la = lat * R, cp = Math.cos(phi * R), sp = Math.sin(phi * R);
      var X = Math.cos(la) * Math.sin(l), Y = Math.sin(la), Z = Math.cos(la) * Math.cos(l);
      var Y2 = Y * cp - Z * sp, Z2 = Y * sp + Z * cp, k = alt || 1;
      return [cx + r * k * X, cy - r * k * Y2, Z2];
    }
    function v3(lon, lat) { var l = lon * R, a = lat * R; return [Math.cos(a) * Math.cos(l), Math.cos(a) * Math.sin(l), Math.sin(a)]; }
    function slerp(a, b, t) {
      var d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))); if (d < 1e-6) return a;
      var s = Math.sin(d), wa = Math.sin((1 - t) * d) / s, wb = Math.sin(t * d) / s;
      return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb];
    }
    function ll(v) { return [Math.atan2(v[1], v[0]) / R, Math.asin(Math.max(-1, Math.min(1, v[2]))) / R]; }
    function draw() {
      if (!W) return;
      ctx.clearRect(0, 0, W, H);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = opts.sea; ctx.fill();
      var ds = Math.max(1.1, r / 190);
      for (var i = 0; i < dots.length; i++) {
        var p = proj(dots[i][0], dots[i][1]); if (p[2] <= 0.02) continue;
        ctx.globalAlpha = 0.25 + 0.75 * p[2]; ctx.fillStyle = opts.land;
        ctx.fillRect(p[0] - ds / 2, p[1] - ds / 2, ds, ds);
      }
      ctx.globalAlpha = 1;
      if (opts.arcs && home) {
        var hv = v3(home.lon, home.lat);
        places.forEach(function (pl, k) {
          if (pl === home) return;
          var pv = v3(pl.lon, pl.lat), steps = 48, lim = Math.floor(steps * arcT);
          ctx.beginPath(); var started = false;
          for (var s = 0; s <= lim; s++) {
            var t = s / steps, q = ll(slerp(hv, pv, t)), pp = proj(q[0], q[1], 1 + 0.18 * Math.sin(Math.PI * t));
            if (pp[2] > -0.05) { if (!started) { ctx.moveTo(pp[0], pp[1]); started = true; } else ctx.lineTo(pp[0], pp[1]); } else started = false;
          }
          ctx.strokeStyle = k === sel ? opts.accent : opts.arc; ctx.lineWidth = k === sel ? 2 : 1.25; ctx.stroke();
        });
      }
      if (opts.onFrame) { var sp = sel >= 0 ? proj(places[sel].lon, places[sel].lat) : null; opts.onFrame(sp, W, H); }
      places.forEach(function (pl, k) {
        var p = proj(pl.lon, pl.lat); if (p[2] <= 0) return;
        var on = k === sel, rad = on ? 7 : (pl.kind === 'Collaborations' ? 4.5 : 5);
        ctx.beginPath(); ctx.arc(p[0], p[1], rad + 4, 0, Math.PI * 2); ctx.fillStyle = opts.halo; ctx.globalAlpha = on ? 0.9 : 0.5; ctx.fill(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(p[0], p[1], rad, 0, Math.PI * 2); ctx.fillStyle = on ? opts.accent : (pl.kind === 'Collaborations' ? opts.collab : opts.marker); ctx.fill();
        if (on || opts.labels) {
          ctx.font = (on ? '600 ' : '500 ') + (opts.labelSize || 13) + 'px "Rethink Sans", system-ui, sans-serif';
          ctx.fillStyle = opts.labelColor; var lo = (opts.labelOffsets || {})[pl.c] || [0, 0]; var tw = ctx.measureText(pl.c).width; ctx.fillText(pl.c, lo[0] < 0 ? p[0] - rad - 6 - tw : p[0] + rad + 6 + lo[0], p[1] + 4 + lo[1]);
        }
      });
    }
    function loop(t) {
      if (!running) return;
      var dt = Math.min(64, t - (lastT || t)); lastT = t;
      if (spin && sel < 0 && t - idleSince > 1200) tLam += dt * 0.004;
      lam += (tLam - lam) * 0.06; phi += (tPhi - phi) * 0.06;
      if (opts.arcs && arcT < 1 && visible) arcT = Math.min(1, arcT + dt / 2400);
      draw(); requestAnimationFrame(loop);
    }
    function start() { if (running || reduce) { draw(); return; } running = true; lastT = 0; requestAnimationFrame(loop); }
    function stop() { running = false; }
    var api = {
      select: function (k) {
        sel = k; idleSince = performance.now();
        if (k >= 0) { var pl = places[k]; var target = -pl.lon; var d = ((target - tLam) % 360 + 540) % 360 - 180; tLam = tLam + d; tPhi = Math.max(-30, Math.min(40, pl.lat * 0.8)); }
        if (reduce) { lam = tLam; phi = tPhi; draw(); }
      },
      redraw: draw
    };
    window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); else stop(); }, { threshold: 0.05 }).observe(canvas);
    } else start();
    canvas.addEventListener('pointerdown', function () { spin = false; });
    size();
    return api;
  };
})();
