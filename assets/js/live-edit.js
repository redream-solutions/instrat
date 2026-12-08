/* InStrat prototype: live text editing inside the shared prototype artifact.
   Loaded before every other script. Does nothing unless the page is framed by the prototype shell,
   which keeps the saved text changes and decides whether the page is in edit mode. */
(function () {
  var host = null;
  try { if (window.parent !== window && window.parent.__INSTRAT) host = window.parent.__INSTRAT; } catch (e) { host = null; }
  var page = document.documentElement.getAttribute('data-page') || '';
  var E = (window.InEdit = { editing: !!(host && host.editing), page: page });
  if (!host) return;

  var els = {}, orig = {}, origClean = {}, current = {};
  var ALLOW = { EM: 1, STRONG: 1, B: 1, I: 1, BR: 1, SPAN: 1, SUP: 1, SUB: 1, SMALL: 1, A: 1, MARK: 1, ABBR: 1, U: 1, S: 1, TIME: 1, CODE: 1 };
  function okHref(h) { return /^(https:\/\/|mailto:|tel:|#)/i.test(h) || (/^[\w\-.\/]+(#[\w\-]*)?$/.test(h) && h.indexOf(':') < 0); }

  // Rebuild only allowed inline tags, keeping class and safe links. Text stays text.
  function clean(src, dst, collapse) {
    for (var n = src.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(collapse ? n.nodeValue.replace(/[\s ]+/g, ' ') : n.nodeValue)); }
      else if (n.nodeType === 1) {
        if (ALLOW[n.tagName]) {
          var c = document.createElement(n.tagName.toLowerCase());
          var cl = n.getAttribute('class'); if (cl && !/\ble-/.test(cl)) c.setAttribute('class', cl);
          if (n.tagName === 'A') { var h = n.getAttribute('href') || ''; if (okHref(h)) c.setAttribute('href', h); if (/^https:/i.test(h)) { c.setAttribute('target', '_blank'); c.setAttribute('rel', 'noopener'); } }
          clean(n, c, collapse); dst.appendChild(c);
        } else if (!/^(SCRIPT|STYLE|SVG|IFRAME|OBJECT|EMBED|TEMPLATE)$/i.test(n.tagName)) clean(n, dst, collapse);
      }
    }
  }
  function frag(html) {
    var d = new DOMParser().parseFromString('<body>' + String(html).slice(0, 8000) + '</body>', 'text/html');
    var f = document.createDocumentFragment(); clean(d.body, f, false); return f;
  }
  function serialize(node) {
    var f = document.createDocumentFragment(); clean(node, f, true);
    var d = document.createElement('div'); d.appendChild(f); return d.innerHTML.trim();
  }
  function textOf(html) { var d = document.createElement('div'); d.appendChild(frag(html)); return d.textContent.replace(/\s+/g, ' ').trim(); }

  [].forEach.call(document.querySelectorAll('[data-k]'), function (el) {
    var k = el.getAttribute('data-k'); els[k] = el; orig[k] = el.innerHTML; origClean[k] = serialize(el);
  });

  function apply(k, html) {
    var el = els[k]; if (!el) return;
    if (el._split) { try { el._split.revert(); } catch (e) {} el._split = null; }
    var val = html == null ? orig[k] : html;
    el.replaceChildren(frag(val));
    if (html == null) delete current[k]; else current[k] = html;
    el.classList.toggle('le-edited', html != null);
  }
  E.applyAll = function (map) {
    map = map || {};
    Object.keys(els).forEach(function (k) {
      var want = Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null;
      var have = Object.prototype.hasOwnProperty.call(current, k) ? current[k] : null;
      if (want === have) return;
      if (document.activeElement === els[k]) return; // never overwrite text someone is typing
      apply(k, want);
    });
  };
  E.applyAll((host.edits && host.edits[page]) || {});

  E.keyAtTop = function () {
    var ks = Object.keys(els);
    for (var i = 0; i < ks.length; i++) { var r = els[ks[i]].getBoundingClientRect(); if (r.height && r.top >= 60) return ks[i]; }
    return null;
  };
  E.scrollToKey = function (k, flash) {
    var el = els[k]; if (!el) return false;
    var y = el.getBoundingClientRect().top + window.scrollY - Math.max(90, window.innerHeight * 0.25);
    if (window.InKit && InKit.lenis) InKit.lenis.scrollTo(Math.max(0, y), { immediate: true }); else window.scrollTo(0, Math.max(0, y));
    if (flash) { el.classList.remove('le-flash'); void el.offsetWidth; el.classList.add('le-flash'); }
    return true;
  };
  E.original = function (k) { return orig[k] != null ? textOf(orig[k]) : ''; };

  var st = document.createElement('style');
  st.textContent =
    '.le-on [data-k]{cursor:text;outline:1.5px dashed transparent;outline-offset:3px;border-radius:2px;transition:outline-color .15s}' +
    '.le-on [data-k]:hover{outline-color:#2563eb}' +
    '.le-on [data-k]:focus{outline:2px solid #2563eb;background:rgba(37,99,235,.08)}' +
    '.le-on .le-edited{outline:1.5px solid rgba(234,88,12,.75)}' +
    '.le-flash{animation:leFlash 1.6s ease-out}' +
    '@keyframes leFlash{0%,30%{outline:3px solid #ea580c;outline-offset:5px;background:rgba(234,88,12,.12)}100%{outline-color:transparent;background:transparent}}';
  document.head.appendChild(st);

  if (!E.editing) return;
  document.documentElement.classList.add('le-on');
  var probe = document.createElement('div'); probe.contentEditable = 'plaintext-only';
  var mode = probe.contentEditable === 'plaintext-only' ? 'plaintext-only' : 'true';
  Object.keys(els).forEach(function (k) { els[k].setAttribute('contenteditable', mode); els[k].setAttribute('spellcheck', 'true'); });

  // Links do not navigate while editing; buttons (tabs, menus) still work so hidden panels can be reached.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); }, true);

  var before = null;
  document.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-k]'); if (el) before = el.innerHTML; });
  document.addEventListener('keydown', function (e) {
    var el = e.target.closest && e.target.closest('[data-k]'); if (!el) return;
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); el.blur(); }
    if (e.key === 'Escape') { e.preventDefault(); if (before != null) el.innerHTML = before; el.blur(); }
    e.stopPropagation(); // keep page shortcuts (menus, tabs) out of typing
  }, true);
  document.addEventListener('paste', function (e) {
    var el = e.target.closest && e.target.closest('[data-k]'); if (!el || mode === 'plaintext-only') return;
    e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t.replace(/\s+/g, ' '));
  });
  document.addEventListener('focusout', function (e) {
    var el = e.target.closest && e.target.closest('[data-k]'); if (!el) return;
    var k = el.getAttribute('data-k'), html = serialize(el);
    if (!html) { el.replaceChildren(frag(current[k] != null ? current[k] : orig[k])); host.notice && host.notice('Text cannot be empty, so the last version was kept.'); return; }
    var was = current[k] != null ? current[k] : origClean[k];
    if (html === was) return;
    if (html === origClean[k]) { delete current[k]; el.classList.remove('le-edited'); host.onRevert(page, k); return; }
    current[k] = html; el.classList.add('le-edited');
    host.onEdit(page, k, html, textOf(orig[k]));
  });
})();
