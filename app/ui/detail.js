// DealBeacon detail view: one deal, full evidence. Reached via #/deal/<id>.
function renderDetail(el, d, all) {
  var sig = signalFor(d);
  var pct = fmtPct(d);
  var others = alsoAt(d, all);
  var also = "";
  if (others.length) {
    var bits = [];
    for (var i = 0; i < others.length; i++) {
      bits.push('<a href="#/deal/' + esc(others[i].id) + '">' + esc(others[i].s) + " — " + fmtMoney(others[i].sp) + " (" + fmtPct(others[i]) + "% off)</a>");
    }
    also = "<h3>Same product elsewhere</h3><p>" + bits.join("<br>") + "</p>";
  }
  var lowest = "";
  if (d.ls != null) {
    lowest = "<p><strong>Lowest seen:</strong> " + fmtMoney(d.ls) + " — " + esc(translateBasis(d.lss) || "") + "</p>";
  }
  var conds = d.cd ? "<p><strong>Conditions:</strong> " + esc(translateBasis(d.cd)) + "</p>" : "<p><strong>Conditions:</strong> none — the listed price is the price.</p>";
  el.innerHTML =
    '<p><a class="back" href="#/">&larr; All deals</a></p>' +
    '<div class="detail">' +
    '<div class="detail-top"><span class="cat">' + catIcon(d.c) + esc(d.c) + '</span>' +
    '<span class="badge badge-' + sig.cls + '">' + sig.tier + "</span></div>" +
    "<h2>" + esc(d.p) + "</h2>" +
    '<p class="store">' + esc(d.s) + " · " + esc(d.b) + "</p>" +
    '<p class="prices big"><span class="sale">' + fmtMoney(d.sp) + '</span> <s class="usual">' + fmtMoney(d.up) +
    '</s> <span class="pct">−' + pct + "%</span></p>" +
    "<p><strong>You save " + fmtMoney(fmtSave(d)) + ".</strong></p>" +
    "<h3>Why this signal</h3><p>" + esc(sig.reason) + "</p>" +
    "<h3>Usual price basis</h3><p>" + esc(translateBasis(d.ub)) + "</p>" + lowest + conds +
    "<h3>Evidence</h3><p>Price read from a " + (d.ev === "store" ? "store page" : "deals source naming the store") +
    ": <a class=\"ev-link\" href=\"" + esc(d.evu) + '" target="_blank" rel="noopener noreferrer">' + esc(d.evu) + "</a></p>" +
    "<p>" + fmtRel(d.at) + " · " + fmtUtc(d.at) + "</p>" + also +
    '<p class="actions"><a class="btn" href="' + esc(d.u) + '" target="_blank" rel="noopener noreferrer">Open at ' + esc(d.s) + " ↗</a></p>" +
    '<p class="note">Prices can change — re-check at the store before you buy.</p>' +
    "</div>";
}
