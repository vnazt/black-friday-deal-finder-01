// main.js — app state, hash routing (#/deal/<id>), filters and live search.
(function () {
  'use strict';
  var state = { q: '', cat: '', store: '', signal: '', minDisc: '', sort: 'discount' };
  function el(id) { return document.getElementById(id); }
  function fillSelect(id, items, label) {
    var s = el(id);
    s.innerHTML = '<option value="">' + label + '</option>' + items.map(function (x) { return '<option value="' + x.replace(/"/g, '&quot;') + '">' + x.replace(/</g, '&lt;') + '</option>'; }).join('');
  }
  function apply() {
    var list = window.FILTERS.applyFilters(window.DEALS, state);
    window.RENDER.renderList(list);
    window.RENDER.renderChips(state);
  }
  function readControls() {
    state.q = el('q').value.trim();
    state.cat = el('f-cat').value;
    state.store = el('f-store').value;
    state.signal = el('f-signal').value;
    state.minDisc = el('f-mindisc').value;
    state.sort = el('f-sort').value;
    apply();
  }
  function resetFilters() {
    state = { q: '', cat: '', store: '', signal: '', minDisc: '', sort: 'discount' };
    el('q').value = '';
    el('f-cat').value = '';
    el('f-store').value = '';
    el('f-signal').value = '';
    el('f-mindisc').value = '';
    el('f-sort').value = 'discount';
    apply();
  }
  function route() {
    var h = location.hash || '#/';
    var m = h.match(/^#\/deal\/(.+)$/);
    if (m) {
      el('list-view').hidden = true;
      el('detail-panel').hidden = false;
      window.DETAIL.open(decodeURIComponent(m[1]));
    } else {
      el('detail-panel').hidden = true;
      el('list-view').hidden = false;
    }
  }
  function init() {
    fillSelect('f-cat', window.FILTERS.facets(window.DEALS, 'c'), 'All categories');
    fillSelect('f-store', window.FILTERS.facets(window.DEALS, 's'), 'All stores');
    ['q', 'f-cat', 'f-store', 'f-signal', 'f-mindisc', 'f-sort'].forEach(function (id) {
      var n = el(id);
      n.addEventListener(id === 'q' ? 'input' : 'change', readControls);
    });
    el('filter-toggle').addEventListener('click', function () {
      var panel = el('filters');
      var open = panel.classList.toggle('open');
      el('filter-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    window.addEventListener('hashchange', route);
    var real = window.DEALS.filter(function (d) { return window.SIGNAL.signal(d).tier === 'REAL DEAL'; }).length;
    var stores = window.FILTERS.facets(window.DEALS, 's').length;
    var cats = window.FILTERS.facets(window.DEALS, 'c').length;
    el('hero-stats').textContent = window.DEALS.length + ' verified deals · ' + stores + ' stores · ' + cats + ' categories · ' + real + ' REAL DEALs · all prices USD · checked 28 Nov 2026';
    window.RENDER.renderRealDeals();
    window.RENDER.renderLog();
    apply();
    route();
  }
  window.APP = { resetFilters: resetFilters };
  document.addEventListener('DOMContentLoaded', init);
})();
