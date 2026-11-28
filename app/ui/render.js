// DealBeacon rendering: deal cards, filter chips, result count, empty state.
// Self-made SVG category icons (stroke only, no external assets).
var CATEGORY_ICONS = {
  "TVs": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/></svg>',
  "Laptops": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/></svg>',
  "Electronics": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3"/></svg>',
  "Gaming": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 8h10a5 5 0 0 1 4.8 6.3l-.7 2.4a2.4 2.4 0 0 1-4.3 1.1L15.5 16h-7l-1.3 1.8a2.4 2.4 0 0 1-4.3-1.1l-.7-2.4A5 5 0 0 1 7 8Z"/><path d="M8 11v3M6.5 12.5h3M16 11.5h.01M18 13.5h.01"/></svg>',
  "Tools": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></svg>',
  "Home & Kitchen": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5.5h4V20"/></svg>',
  "Appliances": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="12" r="4"/><path d="M9 6.5h6"/></svg>',
  "Toys": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="12" width="8" height="8" rx="1"/><rect x="12.5" y="4" width="8" height="8" rx="1"/><path d="M7.5 15.5h.01M16.5 7.5h.01"/></svg>',
  "Furniture": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 11V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M2.5 11h19v4.5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2Z"/><path d="M5 20v-2.5M19 20v-2.5"/></svg>',
  "Fitness": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 8v8M17 8v8M7 12h10"/><path d="M4.5 9.5v5M19.5 9.5v5"/></svg>',
  "Fashion": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 4 4 6.5 6 10l2-1v11h8V9l2 1 2-3.5L15.5 4a3 3 0 0 1-7 0Z"/></svg>',
  "Beauty": '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/></svg>'
};

function catIcon(cat) {
  return CATEGORY_ICONS[cat] || CATEGORY_ICONS["Electronics"];
}

// Same product at another store? Group key: brand + first 3 words of product.
function groupKey(d) {
  var words = d.p.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  return d.b.toLowerCase() + "|" + words.slice(0, 3).join(" ");
}

function alsoAt(d, list) {
  var key = groupKey(d);
  var out = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].id !== d.id && groupKey(list[i]) === key) out.push(list[i]);
  }
  return out;
}

function dealCard(d, list) {
  var sig = signalFor(d);
  var pct = fmtPct(d);
  var others = alsoAt(d, list);
  var also = "";
  if (others.length) {
    var bits = [];
    for (var i = 0; i < others.length; i++) {
      bits.push('<a href="#/deal/' + esc(others[i].id) + '">' + esc(others[i].s) + " — " + fmtMoney(others[i].sp) + "</a>");
    }
    also = '<p class="also">Also at ' + bits.join(" · ") + "</p>";
  }
  var conds = d.cd ? '<p class="conds">' + esc(translateBasis(d.cd)) + "</p>" : "";
  return '<article class="card">' +
    '<div class="card-top"><span class="cat">' + catIcon(d.c) + esc(d.c) + '</span>' +
    '<span class="badge badge-' + sig.cls + '">' + sig.tier + "</span></div>" +
    '<h3 class="card-title"><a href="#/deal/' + esc(d.id) + '">' + esc(d.p) + "</a></h3>" +
    '<p class="store">' + esc(d.s) + " · " + esc(d.b) + "</p>" +
    '<p class="prices"><span class="sale">' + fmtMoney(d.sp) + '</span> <s class="usual">' + fmtMoney(d.up) +
    '</s> <span class="pct">−' + pct + "%</span></p>" +
    '<p class="save">Save ' + fmtMoney(fmtSave(d)) + "</p>" +
    '<p class="reason">' + esc(sig.reason) + "</p>" + conds + also +
    '<p class="checked">' + fmtRel(d.at) + " · " + fmtUtc(d.at) + "</p>" +
    '<p class="actions"><a class="btn" href="' + esc(d.u) + '" target="_blank" rel="noopener noreferrer">Open at ' + esc(d.s) + " ↗</a>" +
    '<a class="details-link" href="#/deal/' + esc(d.id) + '">Details</a></p>' +
    "</article>";
}

function renderGrid(el, list, all) {
  var html = "";
  for (var i = 0; i < list.length; i++) html += dealCard(list[i], all);
  el.innerHTML = html;
}

function renderChips(el, state, onClear) {
  var chips = [];
  if (state.q) chips.push({ label: "Search: " + state.q, key: "q" });
  if (state.category) chips.push({ label: state.category, key: "category" });
  if (state.store) chips.push({ label: state.store, key: "store" });
  if (state.minPct) chips.push({ label: "≥" + state.minPct + "% off", key: "minPct" });
  if (state.signal) chips.push({ label: state.signal, key: "signal" });
  if (!chips.length) { el.innerHTML = ""; return; }
  var html = "";
  for (var i = 0; i < chips.length; i++) {
    html += '<button type="button" class="chip" data-clear="' + chips[i].key + '">' + esc(chips[i].label) + " ×</button>";
  }
  el.innerHTML = html;
  var btns = el.querySelectorAll(".chip");
  for (var j = 0; j < btns.length; j++) {
    btns[j].addEventListener("click", function (ev) {
      onClear(ev.currentTarget.getAttribute("data-clear"));
    });
  }
}

function renderEmpty(el, show) {
  el.style.display = show ? "block" : "none";
}
