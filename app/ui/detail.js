// detail.js — the deal detail panel (#/deal/<id>), compact enough that the
// evidence URL fits inside an 800px-wide panel.
(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function open(id) {
    var d = null;
    for (var i = 0; i < window.DEALS.length; i++) if (window.DEALS[i].id === id) { d = window.DEALS[i]; break; }
    var panel = document.getElementById('detail-panel');
    var wrap = document.getElementById('detail-wrap');
    if (!d) { panel.hidden = true; wrap.innerHTML = ''; return; }
    var sig = window.SIGNAL.signal(d);
    var p = window.FMT.pct(d.sp, d.up);
    var low = d.ls != null ? '<dt>Lowest seen</dt><dd>' + window.FMT.money(d.ls) + ' — ' + esc(window.FMT.translateBasis(d.lss)) + '</dd>' : '';
    var cond = d.cd ? '<dt>Conditions</dt><dd>' + esc(window.FMT.translateBasis(d.cd)) + '</dd>' : '';
    wrap.innerHTML =
      '<article class="detail-card" aria-label="Deal detail">' +
      '<div class="detail-head"><h2>' + esc(d.p) + '</h2><span class="badge badge-' + sig.tier.replace(/ /g, '-') + '">' + sig.tier + '</span></div>' +
      '<p class="detail-sub">' + esc(d.b) + ' · ' + esc(d.s) + ' · ' + esc(d.c) + '</p>' +
      '<div class="price-row big"><span class="sale">' + window.FMT.money(d.sp) + '</span><s class="usual">' + window.FMT.money(d.up) + '</s><span class="pct">−' + p + '%</span><span class="save">Save ' + window.FMT.money(window.FMT.savings(d.sp, d.up)) + '</span></div>' +
      '<dl class="detail-dl">' +
      '<dt>Why this signal</dt><dd>' + esc(sig.reason) + '</dd>' +
      '<dt>Usual price basis</dt><dd>' + esc(window.FMT.translateBasis(d.ub)) + '</dd>' + low + cond +
      '<dt>Evidence</dt><dd>' + (d.ev === 'store' ? 'Store listing' : 'Deals source') + ' — <a class="evidence-link" href="' + esc(d.evu) + '" target="_blank" rel="noopener">' + esc(d.evu) + '</a></dd>' +
      '<dt>Checked</dt><dd>' + window.FMT.relTime(d.at) + ' (' + window.FMT.utc(d.at) + ')</dd>' +
      '</dl>' +
      '<div class="detail-actions"><a class="btn primary" href="' + esc(d.u) + '" target="_blank" rel="noopener">Open at ' + esc(d.s) + '</a> <a class="btn" href="#/">← Back to all deals</a></div>' +
      '</article>';
    panel.hidden = false;
    window.scrollTo(0, 0);
  }
  window.DETAIL = { open: open };
})();
