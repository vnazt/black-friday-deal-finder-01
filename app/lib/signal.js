// DealBeacon signal: is this really a deal? Computed from the data only.
// Tiers, best first: REAL DEAL, GOOD, OKAY, WEAK, NOT ENOUGH EVIDENCE.
// A top tier needs proof: the sale price at or below the lowest price a
// named price-history tracker recorded. A deal report saying "all-time low"
// is not enough on its own. Every deal gets a one-sentence reason.
var HISTORY_TRACKERS = ["camelcamelcamel", "keepa", "pricehistory.app", "brickfact", "brickdb"];

function signalHasHistoryProof(d) {
  if (d.ls == null || d.lss == null) return false;
  var src = String(d.lss).toLowerCase();
  for (var i = 0; i < HISTORY_TRACKERS.length; i++) {
    if (src.indexOf(HISTORY_TRACKERS[i]) !== -1) return true;
  }
  return false;
}

function signalBasisSupported(d) {
  var b = (d.ub || "").trim().toLowerCase();
  if (!b) return false;
  if (b.indexOf("tidak ada dasar") !== -1) return false;
  return true;
}

function signalFor(d) {
  var pct = fmtPct(d);
  // The basis text sometimes ends with "(NN% off)"; the reason already
  // states the percent, so drop that tail to avoid repeating it.
  var ub = translateBasis((d.ub || "").replace(/ \(\d+% off\)$/, ""));
  if (d.ls != null && d.sp <= d.ls && signalHasHistoryProof(d)) {
    return { tier: "REAL DEAL", cls: "real",
      reason: "At or below the lowest price a named price-history tracker recorded (" + translateBasis(d.lss) + ")." };
  }
  if (!signalBasisSupported(d)) {
    return { tier: "NOT ENOUGH EVIDENCE", cls: "nee",
      reason: "No stated basis for the usual price, so the discount cannot be judged." };
  }
  var anchor = (d.ub || "").toLowerCase().indexOf("comparable value") !== -1;
  var caveat = anchor ? " The usual price is the store's comparable value, not its last selling price." : "";
  if (pct >= 35) {
    return { tier: "GOOD", cls: "good",
      reason: fmtPct(d) + "% off a supported usual price (" + ub + ")." + caveat };
  }
  if (pct >= 20) {
    return { tier: "OKAY", cls: "okay",
      reason: "A real cut of " + fmtPct(d) + "% off a supported usual price (" + ub + ")." + caveat };
  }
  return { tier: "WEAK", cls: "weak",
    reason: "Only " + fmtPct(d) + "% off the usual price — a routine sale, not a standout." + caveat };
}

// Counts of each tier across a list, for the page summary.
function signalCounts(list) {
  var out = { "REAL DEAL": 0, "GOOD": 0, "OKAY": 0, "WEAK": 0, "NOT ENOUGH EVIDENCE": 0 };
  for (var i = 0; i < list.length; i++) out[signalFor(list[i]).tier]++;
  return out;
}
