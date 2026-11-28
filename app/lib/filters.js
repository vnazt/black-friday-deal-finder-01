// filters.js — pure search / filter / sort over the deal list.
(function () {
  'use strict';
  function norm(s) { return String(s || '').toLowerCase(); }
  function matches(d, st) {
    if (st.q) {
      var q = norm(st.q);
      var hay = norm(d.p) + ' ' + norm(d.b) + ' ' + norm(d.s) + ' ' + norm(d.c);
      if (hay.indexOf(q) === -1) return false;
    }
    if (st.cat && d.c !== st.cat) return false;
    if (st.store && d.s !== st.store) return false;
    if (st.signal) {
      var sig = window.SIGNAL.signal(d).tier;
      if (sig !== st.signal) return false;
    }
    if (st.minDisc) {
      var p = window.FMT.pct(d.sp, d.up);
      if (p < Number(st.minDisc)) return false;
    }
    return true;
  }
  function applyFilters(deals, st) {
    var out = deals.filter(function (d) { return matches(d, st); });
    var sort = st.sort || 'discount';
    out.sort(function (a, b) {
      if (sort === 'discount') return window.FMT.pct(b.sp, b.up) - window.FMT.pct(a.sp, a.up);
      if (sort === 'savings') return window.FMT.savings(b.sp, b.up) - window.FMT.savings(a.sp, a.up);
      if (sort === 'price') return a.sp - b.sp;
      if (sort === 'newest') return String(b.at).localeCompare(String(a.at));
      return 0;
    });
    return out;
  }
  function facets(deals, key) {
    var seen = {};
    var list = [];
    deals.forEach(function (d) { if (!seen[d[key]]) { seen[d[key]] = true; list.push(d[key]); } });
    return list.sort();
  }
  window.FILTERS = { applyFilters: applyFilters, facets: facets };
})();
