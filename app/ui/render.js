// render.js — cards, the REAL DEAL featured section, chips, count and the
// verification log. All rendering is string-built and escaped; no network.
(function () {
  'use strict';
  var ICONS = {
    'Electronics': '<circle cx="12" cy="12" r="8"/><rect x="9" y="9" width="6" height="6" fill="currentColor" stroke="none"/>',
    'TVs': '<rect x="2" y="5" width="20" height="13" rx="2"/><line x1="9" y1="21" x2="15" y2="21"/>',
    'Laptops': '<rect x="4" y="4" width="16" height="11" rx="1"/><line x1="2" y1="19" x2="22" y2="19"/>',
    'Gaming': '<circle cx="8" cy="11" r="1.6" fill="currentColor" stroke="none"/><circle cx="16" cy="13" r="1.6" fill="currentColor" stroke="none"/><path d="M7 7h10a5 5 0 0 1 5 5v2a4 4 0 0 1-7 2.6L13.6 15h-3.2L9 16.6A4 4 0 0 1 2 14v-2a5 5 0 0 1 5-5z"/>',
    'Tools': '<path d="M14.5 3a4.5 4.5 0 0 0-4.3 5.8L3 16l1 1 7.2-7.2A4.5 4.5 0 0 0 17 5.5L14.5 8 13 6.5 14.5 3z"/>',
    'Home & Kitchen': '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    'Appliances': '<rect x="5" y="3" width="14" height="18" rx="2"/><line x1="5" y1="9" x2="19" y2="9"/><circle cx="9" cy="6" r="1" fill="currentColor" stroke="none"/>',
    'Toys': '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8v12M4 12h16M8 8V4h8v4"/>',
    'Fashion': '<path d="M9 3l3 4 3-4 4 3-2 4-2 1v10H9V11l-2-1-2-4z"/>',
    'Beauty': '<path d="M9 3h6v3l-1 2v4l2 8H8l2-8V8L9 6z"/>',
    'Fitness': '<path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12"/>',
    'Furniture': '<path d="M4 11V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6M3 13h18M5 13v7M19 13v7M5 20h14"/>'
  };
  function icon(cat) {
    var body = ICONS[cat] || ICONS['Electronics'];
    return '<svg class="cat-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function crossKey(d) {
    var words = String(d.p).toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean).slice(0, 4).join(' ');
    return String(d.b).toLowerCase() + '|' + words;
  }
  function crossMap(deals) {
    var map = {};
    deals.forEach(function (d) {
      var k = crossKey(d);
      (map[k] = map[k] || []).push(d);
    });
    return map;
  }
  function card(d, map) {
    var sig = window.SIGNAL.signal(d);
    var p = window.FMT.pct(d.sp, d.up);
    var others = (map[crossKey(d)] || []).filter(function (x) { return x.id !== d.id && x.s !== d.s; });
    var also = others.length ? '<p class="also">Also at <a href="' + esc(others[0].u) + '" target="_blank" rel="noopener">' + esc(others[0].s) + ' — ' + window.FMT.money(others[0].sp) + '</a></p>' : '';
    var cond = d.cd ? '<p class="cond">' + esc(window.FMT.translateBasis(d.cd)) + '</p>' : '';
    return '<article class="card" data-id="' + esc(d.id) + '">' +
      '<div class="card-top">' + icon(d.c) + '<span class="cat">' + esc(d.c) + '</span><span class="badge badge-' + sig.tier.replace(/ /g, '-') + '">' + sig.tier + '</span></div>' +
      '<h3 class="card-title"><a href="#/deal/' + esc(d.id) + '">' + esc(d.p) + '</a></h3>' +
      '<p class="card-sub">' + esc(d.b) + ' · ' + esc(d.s) + '</p>' +
      '<div class="price-row"><span class="sale">' + window.FMT.money(d.sp) + '</span><s class="usual">' + window.FMT.money(d.up) + '</s><span class="pct">−' + p + '%</span></div>' +
      '<p class="basis">' + esc(window.FMT.translateBasis(d.ub)) + '</p>' +
      '<p class="reason">' + esc(sig.reason) + '</p>' + cond + also +
      '<p class="checked">' + window.FMT.relTime(d.at) + ' · ' + window.FMT.utc(d.at) + '</p>' +
      '<div class="card-actions"><a class="btn primary" href="' + esc(d.u) + '" target="_blank" rel="noopener">Open at ' + esc(d.s) + '</a> <a class="btn" href="#/deal/' + esc(d.id) + '">Details</a></div>' +
      '</article>';
  }
  function renderRealDeals() {
    var real = window.DEALS.filter(function (d) { return window.SIGNAL.signal(d).tier === 'REAL DEAL'; });
    var map = crossMap(window.DEALS);
    var el = document.getElementById('real-deal-grid');
    var countEl = document.getElementById('real-deal-count');
    if (countEl) countEl.textContent = real.length;
    if (!real.length) { el.innerHTML = '<p class="empty">No REAL DEALs verified yet — every deal below is judged by the same rule.</p>'; return; }
    el.innerHTML = real.map(function (d) { return card(d, map); }).join('');
  }
  function renderList(list) {
    var el = document.getElementById('deal-grid');
    var countEl = document.getElementById('result-count');
    var map = crossMap(window.DEALS);
    if (countEl) countEl.textContent = list.length + ' deal' + (list.length === 1 ? '' : 's');
    if (!list.length) {
      el.innerHTML = '<p class="empty" role="status">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>';
      return;
    }
    el.innerHTML = list.map(function (d) { return card(d, map); }).join('');
  }
  function renderChips(st) {
    var el = document.getElementById('chips');
    var parts = [];
    if (st.q) parts.push('Search: “' + st.q + '”');
    if (st.cat) parts.push('Category: ' + st.cat);
    if (st.store) parts.push('Store: ' + st.store);
    if (st.signal) parts.push('Signal: ' + st.signal);
    if (st.minDisc) parts.push('Min discount: ' + st.minDisc + '%');
    if (st.sort && st.sort !== 'discount') parts.push('Sort: ' + st.sort);
    el.innerHTML = parts.map(function (p) { return '<span class="chip">' + esc(p) + '</span>'; }).join('') + (parts.length ? '<button class="chip reset" id="reset-filters" type="button">Reset all ×</button>' : '');
    var reset = document.getElementById('reset-filters');
    if (reset) reset.addEventListener('click', function () { window.APP.resetFilters(); });
  }
  function renderLog() {
    var rows = window.DEALS.slice().sort(function (a, b) { return window.FMT.pct(b.sp, b.up) - window.FMT.pct(a.sp, a.up); });
    var html = rows.map(function (d) {
      var sig = window.SIGNAL.signal(d);
      return '<tr><td><a href="#/deal/' + esc(d.id) + '">' + esc(d.p) + '</a></td><td>' + esc(d.s) + '</td><td>' + window.FMT.money(d.sp) + '</td><td><s>' + window.FMT.money(d.up) + '</s></td><td>−' + window.FMT.pct(d.sp, d.up) + '%</td><td><span class="badge badge-' + sig.tier.replace(/ /g, '-') + '">' + sig.tier + '</span></td><td>' + window.FMT.utc(d.at) + '</td></tr>';
    }).join('');
    document.getElementById('log-body').innerHTML = html;
  }
  window.RENDER = { renderRealDeals: renderRealDeals, renderList: renderList, renderChips: renderChips, renderLog: renderLog };
})();
