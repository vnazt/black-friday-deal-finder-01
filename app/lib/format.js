// DealBeacon formatting helpers: money, discount math, check times.
// Pure functions; no DOM, no network.
function fmtMoney(n) {
  var s = Number(n).toFixed(2);
  return "$" + s.replace(/\.00$/, "");
}

function fmtPct(d) {
  if (!d.up || d.up <= 0) return 0;
  return Math.round((1 - d.sp / d.up) * 100);
}

function fmtSave(d) {
  return Math.max(0, Math.round((d.up - d.sp) * 100) / 100);
}

function fmtUtc(iso) {
  var dt = new Date(iso);
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function pad(x) { return (x < 10 ? "0" : "") + x; }
  return dt.getUTCDate() + " " + months[dt.getUTCMonth()] + " " + dt.getUTCFullYear() +
    ", " + pad(dt.getUTCHours()) + ":" + pad(dt.getUTCMinutes()) + " UTC";
}

function fmtRel(iso, nowMs) {
  var diff = (nowMs || Date.now()) - new Date(iso).getTime();
  if (diff < 0) diff = 0;
  var mins = Math.floor(diff / 60000);
  if (mins < 60) return "checked " + mins + "m ago";
  var hours = Math.floor(mins / 60);
  if (hours < 48) return "checked " + hours + "h ago";
  return "checked " + Math.floor(hours / 24) + "d ago";
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Display translation: the checking agents recorded the usual-price basis,
// lowest-seen source and conditions in Indonesian; the site is in English,
// so the display layer maps those recorded phrases to English. The recorded
// data in deals.js is never changed — only what the page shows. Rules run
// in order, specific phrases first, generic words last.
var BASIS_RULES = [
  [/harga coret\/list price di /g, "strikethrough/list price at "],
  [/harga coret \(comparable value\) di halaman toko/g, "strikethrough price (comparable value) on the store page"],
  [/harga normal menurut siaran pers Black Friday Newegg/g, "list price per Newegg's Black Friday press release"],
  [/harga reguler menurut situs produsen SharkNinja/g, "regular price per the SharkNinja manufacturer site"],
  [/harga sebelum diskon menurut /g, "pre-discount price per "],
  [/harga saat ini di /g, "current price at "],
  [/di bawah harga terbaik 30 hari/g, "below the best price in 30 days"],
  [/postingan deal (Slickdeals\/Target app)/g, "$1 deal post"],
  [/harga pembanding /g, "comparison price "],
  [/harga coret /g, "strikethrough price "],
  [/harga coret/g, "strikethrough price"],
  [/harga reguler menurut /g, "regular price per "],
  [/harga reguler/g, "regular price"],
  [/harga normal menurut /g, "list price per "],
  [/harga normal/g, "list price"],
  [/harga sale /g, "sale price "],
  [/harga sale/g, "sale price"],
  [/harga di /g, "price at "],
  [/harga /g, "price "],
  [/di halaman Newegg/g, "on the Newegg page"],
  [/di halaman toko/g, "on the store page"],
  [/di listing sale Nike/g, "on the Nike sale listing"],
  [/di (Apple|Amazon)/g, "at $1"],
  [/kode BFRIDAY -25% jadi /g, "BFRIDAY code \u221225% brings it to "],
  [/juga tampil /g, "also listed "],
  [/sejak Oktober/g, "since October"],
  [/bukan rekor terendah baru/g, "not a new record low"],
  [/tabel harga LEGO\.com/g, "LEGO.com price table"],
  [/sebelum doorbuster/g, "before the doorbuster"],
  [/menurut /g, "per "],
  [/pada /g, "on "],
  [/\bdan\b/g, "and"],
  [/\bOkt\b/g, "Oct"],
  [/kupon tidak berlaku/g, "coupons do not apply"],
  [/stok terbatas/g, "limited stock"]
];

function translateBasis(s) {
  if (!s) return s;
  var t = String(s);
  for (var i = 0; i < BASIS_RULES.length; i++) t = t.replace(BASIS_RULES[i][0], BASIS_RULES[i][1]);
  return t;
}
