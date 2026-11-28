// DealBeacon app entry: state, filter wiring, hash routing, page sections.
// Classic script; runs after data, lib and ui scripts. No network calls.
(function () {
  "use strict";
  var state = { q: "", category: "", store: "", minPct: 0, signal: "", sort: "pct" };

  var grid = document.getElementById("deal-grid");
  var empty = document.getElementById("empty-state");
  var countEl = document.getElementById("result-count");
  var chipsEl = document.getElementById("chips");
  var listView = document.getElementById("view-list");
  var detailView = document.getElementById("view-detail");
  var controls = document.getElementById("controls");

  var qInput = document.getElementById("q");
  var catSel = document.getElementById("f-category");
  var storeSel = document.getElementById("f-store");
  var sigSel = document.getElementById("f-signal");
  var pctInput = document.getElementById("f-minpct");
  var pctLabel = document.getElementById("minpct-label");
  var sortSel = document.getElementById("f-sort");
  var resetBtn = document.getElementById("reset");
  var toggleBtn = document.getElementById("filter-toggle");
  var filtersPanel = document.getElementById("filters");

  function fillSelect(sel, values) {
    for (var i = 0; i < values.length; i++) {
      var opt = document.createElement("option");
      opt.value = values[i];
      opt.textContent = values[i];
      sel.appendChild(opt);
    }
  }

  function apply() {
    var list = sortDeals(filterDeals(DEALS, state), state.sort);
    renderGrid(grid, list, DEALS);
    renderChips(chipsEl, state, clearOne);
    countEl.textContent = list.length + " of " + DEALS.length + " deals";
    renderEmpty(empty, list.length === 0);
  }

  function clearOne(key) {
    if (key === "q") { state.q = ""; qInput.value = ""; }
    if (key === "category") { state.category = ""; catSel.value = ""; }
    if (key === "store") { state.store = ""; storeSel.value = ""; }
    if (key === "minPct") { state.minPct = 0; pctInput.value = "0"; pctLabel.textContent = "Any"; }
    if (key === "signal") { state.signal = ""; sigSel.value = ""; }
    apply();
  }

  function resetAll() {
    state = { q: "", category: "", store: "", minPct: 0, signal: "", sort: "pct" };
    qInput.value = "";
    catSel.value = "";
    storeSel.value = "";
    sigSel.value = "";
    sortSel.value = "pct";
    pctInput.value = "0";
    pctLabel.textContent = "Any";
    apply();
  }

  function findDeal(id) {
    for (var i = 0; i < DEALS.length; i++) if (DEALS[i].id === id) return DEALS[i];
    return null;
  }

  function route() {
    var hash = window.location.hash || "#/";
    var m = hash.match(/^#\/deal\/([\w-]+)$/);
    if (m) {
      var d = findDeal(m[1]);
      if (d) {
        renderDetail(detailView, d, DEALS);
        detailView.style.display = "block";
        listView.style.display = "none";
        controls.style.display = "none";
        window.scrollTo(0, 0);
        return;
      }
    }
    detailView.style.display = "none";
    detailView.innerHTML = "";
    listView.style.display = "block";
    controls.style.display = "block";
  }

  function renderStats() {
    var counts = signalCounts(DEALS);
    var stores = distinctValues(DEALS, "s").length;
    var cats = distinctValues(DEALS, "c").length;
    document.getElementById("stats-line").textContent =
      DEALS.length + " verified deals · " + stores + " stores · " + cats + " categories · " +
      counts["REAL DEAL"] + " REAL DEALs · all prices USD · checked 28 Nov 2026";
  }

  function renderLog() {
    var rows = DEALS.slice().sort(function (a, b) { return b.at.localeCompare(a.at) || a.s.localeCompare(b.s); });
    var html = "";
    for (var i = 0; i < rows.length; i++) {
      var d = rows[i];
      html += "<tr><td>" + esc(d.p) + "</td><td>" + esc(d.s) + "</td><td>" +
        (d.ev === "store" ? "Store page" : "Deals source") + "</td><td>" + fmtUtc(d.at) + "</td></tr>";
    }
    document.getElementById("log-body").innerHTML = html;
  }

  fillSelect(catSel, distinctValues(DEALS, "c"));
  fillSelect(storeSel, distinctValues(DEALS, "s"));
  fillSelect(sigSel, ["REAL DEAL", "GOOD", "OKAY", "WEAK", "NOT ENOUGH EVIDENCE"]);

  qInput.addEventListener("input", function () { state.q = qInput.value; apply(); });
  catSel.addEventListener("change", function () { state.category = catSel.value; apply(); });
  storeSel.addEventListener("change", function () { state.store = storeSel.value; apply(); });
  sigSel.addEventListener("change", function () { state.signal = sigSel.value; apply(); });
  sortSel.addEventListener("change", function () { state.sort = sortSel.value; apply(); });
  pctInput.addEventListener("input", function () {
    state.minPct = Number(pctInput.value);
    pctLabel.textContent = state.minPct ? "≥" + state.minPct + "%" : "Any";
    apply();
  });
  resetBtn.addEventListener("click", resetAll);
  toggleBtn.addEventListener("click", function () {
    var open = filtersPanel.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  window.addEventListener("hashchange", route);

  renderStats();
  renderLog();
  apply();
  route();
})();
