// DealBeacon filtering + sorting. Pure functions over a deal list and a
// state object { q, category, store, minPct, signal, sort }.
// Search matches product, brand, store and category, case-insensitive.
function filterDeals(list, state) {
  var q = (state.q || "").trim().toLowerCase();
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var d = list[i];
    if (state.category && d.c !== state.category) continue;
    if (state.store && d.s !== state.store) continue;
    if (state.minPct && fmtPct(d) < state.minPct) continue;
    if (state.signal && signalFor(d).tier !== state.signal) continue;
    if (q) {
      var hay = (d.p + " " + d.b + " " + d.s + " " + d.c).toLowerCase();
      if (hay.indexOf(q) === -1) continue;
    }
    out.push(d);
  }
  return out;
}

function sortDeals(list, sort) {
  var arr = list.slice();
  if (sort === "save") {
    arr.sort(function (a, b) { return fmtSave(b) - fmtSave(a); });
  } else if (sort === "price") {
    arr.sort(function (a, b) { return a.sp - b.sp; });
  } else if (sort === "fresh") {
    arr.sort(function (a, b) { return b.at.localeCompare(a.at); });
  } else {
    arr.sort(function (a, b) { return fmtPct(b) - fmtPct(a) || fmtSave(b) - fmtSave(a); });
  }
  return arr;
}

function distinctValues(list, key) {
  var seen = {};
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var v = list[i][key];
    if (!seen[v]) { seen[v] = true; out.push(v); }
  }
  out.sort();
  return out;
}
