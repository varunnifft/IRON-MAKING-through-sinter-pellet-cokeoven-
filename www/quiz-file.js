/* Daily quiz: read questions from a sheet (Google Sheet, Excel or CSV).
   Columns: Question, Option A, Option B, Option C, Option D, Right answer (A to D, 1 to 4 or the text), Remark. Any order when a header row names them. */
(function () {
  'use strict';
  function txt(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function head(r) {                                // finds the columns from a header row, or null
    var c = { q: -1, o: [-1, -1, -1, -1], a: -1, e: -1 };
    r.forEach(function (v, i) {
      var s = txt(v).toLowerCase(), m = s.match(/^(?:option|choice|opt|answer)?\s*[-.:(]?\s*([abcd1-4])\s*[).]?$/);
      if (m) { var k = 'abcd'.indexOf(m[1]); if (k < 0) k = +m[1] - 1; if (c.o[k] < 0) c.o[k] = i; }
      else if (/remark|explan|reason|solution|comment|note/.test(s)) { if (c.e < 0) c.e = i; }
      else if (/right|correct|answer|^key$|^ans/.test(s)) { if (c.a < 0) c.a = i; }
      else if (/question|^q(ue)?s?\.?$/.test(s) && !/(no|number|#)\.?$/.test(s)) { if (c.q < 0) c.q = i; }
    });
    return c.q >= 0 && c.o.every(function (x) { return x >= 0; }) && c.a >= 0 ? c : null;
  }
  function key(v, o) {                              // "B", "Option B", "(b)", the option text, or 1 to 4
    var s = txt(v), m = s.match(/^(?:option|opt|ans(?:wer)?)?\s*[-.:(]?\s*([A-D])\s*[).]?$/i); if (m) return 'ABCD'.indexOf(m[1].toUpperCase());
    var k = o.map(function (x) { return x.toLowerCase(); }).indexOf(s.toLowerCase()); if (k >= 0) return k;
    m = s.match(/^(?:option)?\s*([1-4])$/i); return m ? +m[1] - 1 : -1;
  }
  /** tabs = [{name, rows:[[..]]}]  ->  { list:[{q,o,a,e,tab}], bad:[text] } */
  function parse(tabs) {
    var list = [], bad = [];
    (tabs || []).forEach(function (t) {
      var c = null, from = 0, rows = t.rows || [];
      for (var i = 0; i < Math.min(rows.length, 15) && !c; i++) { c = head(rows[i] || []); if (c) from = i + 1; }
      if (!c) c = { q: 0, o: [1, 2, 3, 4], a: 5, e: 6 };
      for (i = from; i < rows.length; i++) {
        var r = rows[i] || [], q = txt(r[c.q]), o = c.o.map(function (k) { return txt(r[k]); }), at = (tabs.length > 1 ? t.name + ', ' : '') + 'row ' + (i + 1);
        if (!q && !o.join('')) continue;
        if (!q) { bad.push(at + ': no question'); continue; } if (o.indexOf('') >= 0) { bad.push(at + ': four options are needed'); continue; }
        var a = key(r[c.a], o); if (a < 0) { bad.push(at + ': the right answer must be A, B, C or D'); continue; }
        list.push({ q: q.slice(0, 500), o: o.map(function (x) { return x.slice(0, 200); }), a: a, e: c.e >= 0 ? String(r[c.e] == null ? '' : r[c.e]).trim().slice(0, 1500) : '', tab: t.name });
      }
    });
    return { list: list, bad: bad };
  }
  function lib() { return window.XLSX ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'lib/xlsx.full.min.js'; s.onload = ok; s.onerror = function () { no(new Error('The Excel reader did not load.')); }; document.head.appendChild(s); }); }
  function bytes(u8) {
    return lib().then(function () {
      var zip = u8[0] === 0x50 && u8[1] === 0x4b, old = u8[0] === 0xd0 && u8[1] === 0xcf, wb;
      try { wb = zip || old ? XLSX.read(u8, { type: 'array' }) : XLSX.read(new TextDecoder('utf-8').decode(u8).replace(/^\ufeff/, ''), { type: 'string', raw: true }); } catch (e) { throw new Error('This file could not be read. Use Excel (.xlsx) or CSV.'); }
      return wb.SheetNames.map(function (n) { return { name: n, rows: XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '' }) }; });
    });
  }
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  window.IMQuizFile = { parse: parse, bytes: bytes, b64: b64 };
})();
