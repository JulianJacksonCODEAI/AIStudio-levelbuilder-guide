/*
  CSV helpers for the AI Studio tools. Everything runs in the reader's browser.
  MAX_OPTIONS matches AI Studio's UNIQUE_OPTIONS_MAX: a categorical field with
  more categories than this can't be used to train.
*/
(function () {
  "use strict";

  var MAX_OPTIONS = 50;

  function parseCsv(text) {
    text = String(text || "").replace(/^﻿/, "");
    var out = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; } else { q = false; }
        } else { cell += ch; }
      } else if (ch === '"') { q = true; }
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") { i++; }
        row.push(cell);
        if (row.some(function (c) { return c !== ""; })) { out.push(row); }
        row = []; cell = "";
      } else { cell += ch; }
    }
    row.push(cell);
    if (row.some(function (c) { return c !== ""; })) { out.push(row); }
    return out;
  }

  function isNum(v) { return v !== "" && !isNaN(Number(v)); }

  function uniq(values) {
    var seen = [], set = new Set();
    values.forEach(function (v) { if (!set.has(v)) { set.add(v); seen.push(v); } });
    return seen;
  }

  window.AilabCsv = { parseCsv: parseCsv, isNum: isNum, uniq: uniq, MAX_OPTIONS: MAX_OPTIONS };
})();
