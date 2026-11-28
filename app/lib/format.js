// format.js — money, dates and the Indonesian-to-English basis translator.
// The recorded usual-price basis stays in the data as the verifiers wrote it;
// only the displayed text is translated, so the record stays auditable.
(function () {
  'use strict';
  function money(n) {
    var s = Number(n).toFixed(2);
    if (s.slice(-3) === '.00') s = s.slice(0, -3);
    return '$' + s;
  }
  function pct(sp, up) { return Math.round((1 - sp / up) * 1000) / 10; }
  function savings(sp, up) { return up - sp; }
  function relTime(iso, nowMs) {
    var ms = (nowMs || Date.now()) - Date.parse(iso);
    if (ms < 0) ms = 0;
    var m = Math.floor(ms / 60000);
    if (m < 60) return m <= 1 ? 'checked just now' : 'checked ' + m + 'm ago';
    var h = Math.floor(m / 60);
    if (h < 24) return 'checked ' + h + 'h ago';
    var d = Math.floor(h / 24);
    return 'checked ' + d + 'd ago';
  }
  function utc(iso) {
    var d = new Date(iso);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()) + ', ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ' UTC';
  }
  // Specific phrases first, generic words last. '$$' in a replacement is a
  // literal dollar sign; '$1' is the first capture group.
  var RULES = [
    [/harga coret \(comparable value\) di halaman toko/g, 'strikethrough price (comparable value) on the store page'],
    [/harga coret \(comparable value\) \$([\d,.]+) di halaman toko/g, 'strikethrough price (comparable value) $$$1 on the store page'],
    [/harga coret \$([\d,.]+) di halaman toko ([a-z]+\.[a-z]+)/g, 'strikethrough price $$$1 on the $2 store page'],
    [/harga coret \$([\d,.]+) di halaman toko Nike/g, 'strikethrough price $$$1 on the Nike store page'],
    [/harga coret \$([\d,.]+) di halaman toko/g, 'strikethrough price $$$1 on the store page'],
    [/harga coret\/list price di ([\w.]+)/g, 'strikethrough/list price on $1'],
    [/harga coret di halaman toko/g, 'strikethrough price on the store page'],
    [/harga reguler \$([\d,.]+) menurut BrickReport \(tabel harga LEGO\.com, 27 Nov 2026\)/g, 'regular price $$$1 per BrickReport (LEGO.com price table, 27 Nov 2026)'],
    [/harga reguler menurut situs produsen SharkNinja \(\$([\d,.]+)\)/g, 'regular price per the SharkNinja manufacturer site ($$$1)'],
    [/harga reguler di halaman toko/g, 'regular price on the store page'],
    [/harga normal \$([\d,.]+) \(Amazon listing: 38% off from \$([\d,.]+)\); \$([\d,.]+) di Amazon menurut ([^()]+) \(([^)]+)\)/g, 'list price $$$1 (Amazon listing: 38% off from $$$2); $$$3 at Amazon per $4 ($5)'],
    [/harga normal \$([\d,.]+) di Apple; (?:harga )?\$([\d,.]+) di Amazon menurut ([^()]+) \(([^)]+)\)/g, 'list price $$$1 at Apple; $$$2 at Amazon per $3 ($4)'],
    [/harga normal \$([\d,.]+); \$([\d,.]+) di Amazon menurut ([^()]+)/g, 'list price $$$1; $$$2 at Amazon per $3'],
    [/harga normal menurut siaran pers Black Friday Newegg/g, 'list price per Newegg\u2019s Black Friday press release'],
    [/harga pembanding \$([\d,.]+) di halaman Newegg \(harga \$([\d,.]+) juga tampil sejak Oktober — bukan rekor terendah baru\)/g, 'comparison price $$$1 on the Newegg page ($$$2 has also shown since October — not a new record low)'],
    [/harga di lowes\.com sebelum doorbuster, menurut Slickdeals \(([^)]+)\)/g, 'price on lowes.com before the doorbuster, per Slickdeals ($1)'],
    [/harga sebelum diskon menurut Bob Vila \(([^)]+)\)/g, 'pre-discount price per Bob Vila ($1)'],
    [/harga sale \$([\d,.]+) pre-code di listing sale Nike/g, 'sale price $$$1 before code in the Nike sale listing'],
    [/harga sale \$([\d,.]+) pre-code \(([^)]+)\)/g, 'sale price $$$1 before code ($2)'],
    [/harga saat ini di LEGO\.com, di bawah harga terbaik 30 hari \(\$([\d,.]+)\) menurut (Brickfact|BrickDb)/g, 'current price at LEGO.com, below the best price in 30 days ($$$1) per $2'],
    [/postingan deal Slickdeals\/Target app, ([^,]+)/g, 'Slickdeals/Target app deal post, $1'],
    [/pada (\d+) Okt 2026 menurut/g, 'on $1 Oct 2026 per'],
    [/menurut /g, 'per '],
    [/ dan /g, ' and '],
    [/kupon tidak berlaku/g, 'coupon does not apply'],
    [/stok terbatas/g, 'limited stock']
  ];
  function translateBasis(s) {
    if (!s) return '';
    var out = s;
    for (var i = 0; i < RULES.length; i++) out = out.replace(RULES[i][0], RULES[i][1]);
    return out;
  }
  window.FMT = { money: money, pct: pct, savings: savings, relTime: relTime, utc: utc, translateBasis: translateBasis };
})();
