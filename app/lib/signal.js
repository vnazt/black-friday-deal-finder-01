// signal.js — the is-it-really-a-deal signal, computed from the data, never
// hardcoded. REAL DEAL only when a NAMED price-history tracker recorded a
// lowest price and the sale price is at or below it. A deals-source claim
// of "all-time low" alone is never enough.
(function () {
  'use strict';
  var TRACKERS = ['brickfact', 'brickdb', 'pricehistory.app', 'keepa', 'camelcamelcamel'];
  function isTrackerSource(lss) {
    if (!lss) return false;
    var s = String(lss).toLowerCase();
    for (var i = 0; i < TRACKERS.length; i++) if (s.indexOf(TRACKERS[i]) !== -1) return true;
    return false;
  }
  function signal(d) {
    var p = window.FMT.pct(d.sp, d.up);
    var basis = window.FMT.translateBasis(d.ub);
    if (d.ls != null && isTrackerSource(d.lss) && d.sp <= d.ls) {
      return { tier: 'REAL DEAL', pct: p, reason: 'At or below the lowest price a named price-history tracker recorded (' + window.FMT.translateBasis(d.lss) + ').' };
    }
    if (p >= 40) {
      return { tier: 'GOOD', pct: p, reason: p + '% off a supported usual price (' + basis + ').' };
    }
    if (p >= 20) {
      return { tier: 'OKAY', pct: p, reason: 'A moderate ' + p + '% off a supported usual price (' + basis + ').' };
    }
    return { tier: 'WEAK', pct: p, reason: 'Only ' + p + '% off — a small discount off ' + basis + '.' };
  }
  window.SIGNAL = { signal: signal, isTrackerSource: isTrackerSource };
})();
