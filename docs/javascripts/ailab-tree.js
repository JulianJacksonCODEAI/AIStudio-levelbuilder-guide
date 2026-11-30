/*
  AI Studio decision tree preview engine.

  Copies how AI Studio trains a decision tree (apps/src/ailab/engine in the
  code-dot-org repository, which runs ml-cart 2.1.1), as read on 2026-10-23
  and 2026-11-30. Ported from the curriculum team's simulate.js. It is a
  prediction: AI Studio decides.

  - Categorical features: each category becomes a number in order of first
    appearance in the whole file, test records included. A split is
    "number < midpoint", so 3+ categories split by that order.
  - ml-cart only offers a split point between sorted neighbors with different
    labels; records with the same category stay in file order.
  - Gini gain; a tie keeps the first feature. No split when a group has 3
    records or fewer, the gain is 0.01 or less, or the gain equals the
    parent's. A leaf predicts its most common label (a tie goes to the label
    that appears first in the file).
  - Without a set depth it trains maxDepth 1, 2, 3, 5 and 8 and keeps the tree
    that gets the most test records right; a tie keeps the shallower tree.
    With no test records it builds only depth 1.
  - Test records: Test on as a count, or a percent rounded up, and always at
    least one record left for training.
*/
(function () {
  "use strict";

  var DEPTHS = [1, 2, 3, 5, 8];
  var MIN_SAMPLES = 3;
  var GAIN_MIN = 0.01;
  var MARGIN = 0.02;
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

  // AI Studio's testRowCount: a count, or a percent rounded up, capped to leave one record for training.
  function testCount(records, unit, amount) {
    if (!(records > 1)) { return 0; }
    var requested = unit === "count" ? amount : Math.ceil((records * amount) / 100);
    return Math.max(0, Math.min(requested, records - 1));
  }

  function giniOf(y) {
    if (!y.length) { return 0; }
    var c = {};
    y.forEach(function (v) { c[v] = (c[v] || 0) + 1; });
    return 1 - Object.keys(c).reduce(function (a, k) { return a + Math.pow(c[k] / y.length, 2); }, 0);
  }
  function gainOf(y, lesser, greater) {
    return giniOf(y) - (giniOf(lesser) * lesser.length + giniOf(greater) * greater.length) / y.length;
  }
  function cut(rs, col, v) {
    var lesser = [], greater = [];
    rs.forEach(function (r) { (r.x[col] < v ? lesser : greater).push(r); });
    return { lesser: lesser, greater: greater };
  }
  // all = false: ml-cart's split points (neighbors with different labels). all = true: every midpoint, to spot skips.
  function bestFor(rs, col, all) {
    var s = rs.map(function (r) { return [r.x[col], r.y]; }).sort(function (a, b) { return a[0] - b[0]; });
    var y = rs.map(function (r) { return r.y; });
    var best = null;
    for (var i = 1; i < s.length; i++) {
      if (all ? s[i - 1][0] === s[i][0] : s[i - 1][1] === s[i][1]) { continue; }
      var v = (s[i - 1][0] + s[i][0]) / 2, p = cut(rs, col, v);
      var g = gainOf(y, p.lesser.map(function (r) { return r.y; }), p.greater.map(function (r) { return r.y; }));
      if (!best || g > best.g) { best = { col: col, v: v, g: g }; }
    }
    return best;
  }
  function leaf(rs, node) {
    var c = [];
    rs.forEach(function (r) { c[r.y] = (c[r.y] || 0) + 1; });
    var k = 0;
    for (var i = 0; i < c.length; i++) { if ((c[i] || 0) > (c[k] || 0)) { k = i; } }
    node.y = k;
    return node;
  }
  function grow(rs, nf, maxDepth, d, parentGain) {
    var node = { rs: rs };
    if (rs.length <= MIN_SAMPLES) { return leaf(rs, node); }
    var per = [];
    for (var col = 0; col < nf; col++) { per.push(bestFor(rs, col, false)); }
    var best = per.reduce(function (b, p) { return p && (!b || p.g > b.g) ? p : b; }, null);
    var bg = best ? best.g : 0;
    var ideal = [];
    for (var c2 = 0; c2 < nf; c2++) {
      var q = bestFor(rs, c2, true);
      if (q && q.g > bg + 1e-9 && q.g > GAIN_MIN && !(per[c2] && per[c2].g >= q.g - 1e-9)) { ideal.push(q); }
    }
    if (d < maxDepth) { node.skipped = ideal.sort(function (a, b) { return b.g - a.g; })[0]; }
    if (!best) { return leaf(rs, node); }
    var p = cut(rs, best.col, best.v);
    if (!(d < maxDepth && best.g > GAIN_MIN && best.g !== parentGain && p.lesser.length && p.greater.length)) {
      return leaf(rs, node);
    }
    var rival = per.filter(function (x) { return x && x.col !== best.col; }).sort(function (a, b) { return b.g - a.g; })[0];
    node.col = best.col; node.v = best.v; node.g = best.g; node.rival = rival;
    node.a = grow(p.lesser, nf, maxDepth, d + 1, best.g);
    node.b = grow(p.greater, nf, maxDepth, d + 1, best.g);
    return node;
  }
  function walk(t, x, mark) {
    while (t.a) { if (mark) { t.hit = true; } t = x[t.col] < t.v ? t.a : t.b; }
    if (mark) { t.hit = true; }
    return t;
  }

  /*
    o = {head, rows, label, features (in tie-break order), types {field: 'numerical'|'categorical'},
         testUnit 'percent'|'count', testAmount, maxDepth (optional)}
  */
  function preview(o) {
    var head = o.head, L = o.label, types = o.types || {};
    var recs = o.rows.map(function (r) {
      var x = {};
      head.forEach(function (h, i) { x[h] = String(r[i] == null ? "" : r[i]).trim(); });
      return x;
    });
    var n = recs.length;
    var nt = testCount(n, o.testUnit || "percent", o.testAmount || 10);
    var feats = o.features.filter(function (f) { return head.indexOf(f) >= 0 && f !== L; });
    var num = {}, key = {}, warnings = [];

    feats.concat([L]).forEach(function (c) {
      var vals = recs.map(function (r) { return r[c]; });
      var filled = vals.filter(function (v) { return v !== ""; });
      num[c] = c !== L && types[c] === "numerical";
      key[c] = uniq(filled);
      var blanks = vals.length - filled.length;
      if (blanks) {
        warnings.push({ level: "warn", text: c + " has " + blanks + " blank cell" + (blanks > 1 ? "s" : "") + ". How AI Studio trains on blanks isn't confirmed; this preview puts a blank before every category." });
      }
      if (num[c] && !filled.every(isNum)) {
        warnings.push({ level: "error", text: c + " is set to numerical but has values that aren't numbers." });
      }
    });
    if (key[L].length && key[L].every(isNum)) {
      warnings.push({ level: "warn", text: "Every label is a number. If the dataset's JSON marks " + L + " as numerical, AI Studio builds a regression tree, which this preview doesn't cover. It treats the label as categories." });
    }

    var dropped = feats.filter(function (f) { return !num[f] && key[f].length > MAX_OPTIONS; });
    var used = feats.filter(function (f) { return dropped.indexOf(f) < 0; });
    if (dropped.length) {
      warnings.push({ level: "warn", text: "Left out (over " + MAX_OPTIONS + " categories): " + dropped.join(", ") + "." });
    }

    var all = recs.map(function (r, i) {
      return {
        n: i + 1,
        r: r,
        y: key[L].indexOf(r[L]),
        x: used.map(function (f) { return num[f] ? Number(r[f]) : key[f].indexOf(r[f]); })
      };
    });
    var train = all.slice(0, n - nt), test = all.slice(n - nt);

    // Categories that appear only in test records.
    used.concat([L]).forEach(function (f) {
      if (num[f]) { return; }
      var inTrain = new Set(train.map(function (e) { return e.r[f]; }));
      var only = uniq(test.map(function (e) { return e.r[f]; }).filter(function (v) { return v !== "" && !inTrain.has(v); }));
      if (only.length) {
        warnings.push({ level: "warn", text: "Category only in test records: " + f + " = " + only.join(", ") + ". Make a prediction won't offer it." });
      }
    });

    var depths = o.maxDepth ? [o.maxDepth] : (nt === 0 ? [1] : DEPTHS);
    var runs = depths.map(function (d) {
      var t = grow(train, used.length, d, 0, null);
      var right = test.filter(function (e) { return walk(t, e.x, false).y === e.y; }).length;
      return { d: d, t: t, right: right };
    });
    var best = runs.reduce(function (b, r) { return r.right > b.right ? r : b; }, runs[0]);
    var tree = best.t;

    var results = test.map(function (e) {
      var lf = walk(tree, e.x, true), ok = lf.y === e.y;
      lf.testRight = (lf.testRight || 0) + (ok ? 1 : 0);
      lf.testWrong = (lf.testWrong || 0) + (ok ? 0 : 1);
      return {
        n: e.n,
        values: used.map(function (f) { return e.r[f]; }),
        predicted: key[L][lf.y],
        label: e.r[L],
        ok: ok
      };
    });

    if (nt === 0) {
      warnings.push({ level: "warn", text: "No test records, so AI Studio builds only the depth 1 tree and can't show an accuracy." });
    } else if (!o.maxDepth && best.d === 1 && runs.every(function (r) { return r.right === best.right; })) {
      warnings.push({ level: "warn", text: "Every depth gets the same test score, so AI Studio keeps the one-question tree. Change the test records or the training records." });
    } else if (runs.some(function (r) { return r !== best && r.right === best.right && r.d > best.d; })) {
      warnings.push({ level: "info", text: "Deeper trees tie on the test records; AI Studio keeps the shallower one." });
    }

    function side(node, left) {
      var f = used[node.col];
      if (num[f]) { return (left ? "< " : "≥ ") + node.v; }
      return key[f].filter(function (c, i) { return (i < node.v) === left; }).join(" or ");
    }
    function mix(rs) {
      var c = {};
      rs.forEach(function (e) { var k = key[L][e.y]; c[k] = (c[k] || 0) + 1; });
      return Object.keys(c).map(function (k) { return { label: k, count: c[k] }; });
    }
    function describe(node) {
      var notes = [];
      if (node.skipped) {
        notes.push({
          level: node.hit ? "warn" : "info",
          text: "Skipped " + used[node.skipped.col] + " (gain " + node.skipped.g.toFixed(3) + (node.a ? " vs " + node.g.toFixed(3) : "") + "): the records on each side of its split share a label" + (node.hit ? "." : ". No test record passes here.")
        });
      }
      if (!node.a) {
        return { leaf: true, label: key[L][node.y], mix: mix(node.rs), right: node.testRight || 0, wrong: node.testWrong || 0, hit: !!node.hit, notes: notes };
      }
      var gap = node.rival ? node.g - node.rival.g : Infinity;
      if (gap < MARGIN) {
        notes.push({
          level: node.hit ? "warn" : "info",
          text: "Near tie with " + used[node.rival.col] + " (gap " + gap.toFixed(3) + ")" + (node.hit ? " on a test record's path." : ". No test record passes here.")
        });
      }
      var reach = 0;
      (function count(t) { if (!t.a) { reach += (t.testRight || 0) + (t.testWrong || 0); return; } count(t.a); count(t.b); })(node);
      return {
        leaf: false,
        feature: used[node.col],
        testReach: reach,
        records: node.rs.length,
        notes: notes,
        branches: [
          { text: side(node, true), node: describe(node.a) },
          { text: side(node, false), node: describe(node.b) }
        ]
      };
    }

    return {
      records: n,
      training: train.length,
      testing: nt,
      firstTest: nt ? n - nt + 1 : null,
      used: used,
      label: L,
      runs: runs.map(function (r) { return { depth: r.d, right: r.right, kept: r === best }; }),
      depth: best.d,
      right: best.right,
      tree: describe(tree),
      results: results,
      warnings: warnings
    };
  }

  window.AilabTree = {
    parseCsv: parseCsv,
    isNum: isNum,
    uniq: uniq,
    testCount: testCount,
    preview: preview,
    MAX_OPTIONS: MAX_OPTIONS
  };
})();
