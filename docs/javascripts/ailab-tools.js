/*
  The four AI Studio tools: settings builder, test-record calculator,
  tree preview and dataset JSON maker. Each one fills its own container
  (by id) on its page. Everything runs in the reader's browser.

  Rules come from the code-dot-org repository, read 2026-11-30:
  dashboard/app/models/levels/ailab.rb (save rules and messages) and
  apps/src/lab2/levelEditors/ailabMode/ailabMode.ts (what the edit page
  ticks and clears for you).
*/
(function () {
  "use strict";

  var uid = 0;
  function nextId(prefix) { uid += 1; return "aist-" + prefix + "-" + uid; }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  function pct(right, total) {
    if (!total) { return "none"; }
    return String(Number(((right / total) * 100).toFixed(2))) + "%";
  }

  /* ---------- Shared pieces ---------- */

  // A code block with a copy button (and an optional download button).
  function outputBlock(title, text, download) {
    var id = nextId("code");
    return (
      '<div class="aist-code">' +
      '<div class="aist-code-head"><h2 class="aist-h">' + esc(title) + "</h2>" +
      '<span class="aist-copy">' +
      '<button type="button" class="aist-btn secondary" data-aist-copy="' + id + '">Copy</button>' +
      '<span class="aist-tip" role="status"></span></span>' +
      (download
        ? '<button type="button" class="aist-btn secondary" data-aist-download="' + id + '" data-filename="' + esc(download) + '">Download ' + esc(download) + "</button>"
        : "") +
      "</div>" +
      '<pre><code id="' + id + '">' + esc(text) + "</code></pre></div>"
    );
  }

  var LEVEL_LABELS = { error: "Problem", warn: "Check", info: "Note", ok: "OK" };

  function checkList(items) {
    if (!items.length) { return ""; }
    return '<ul class="aist-checks">' + items.map(function (c) {
      return '<li class="' + c.level + '"><span class="aist-visually-hidden">' + LEVEL_LABELS[c.level] + ": </span>" + esc(c.text) + "</li>";
    }).join("") + "</ul>";
  }

  function table(head, rows) {
    return '<div class="aist-scroll"><table><thead><tr>' + head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") +
      "</tr></thead><tbody>" + rows.map(function (r) {
        return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
  }

  // Copy and download, wired once for every tool.
  var copyTimers = new WeakMap();
  function report(button, ok) {
    var tip = button.nextElementSibling;
    clearTimeout(copyTimers.get(button));
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    tip.textContent = "";
    button.setAttribute(ok ? "data-copied" : "data-failed", "");
    requestAnimationFrame(function () { tip.textContent = ok ? "Copied" : "Copy failed"; });
    copyTimers.set(button, setTimeout(function () {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      tip.textContent = "";
    }, 2000));
  }
  if (!window.__aistWired) {
    window.__aistWired = true;
    document.addEventListener("click", function (event) {
      if (event.defaultPrevented) { return; }
      var copyBtn = event.target.closest("[data-aist-copy]");
      if (copyBtn) {
        var src = document.getElementById(copyBtn.getAttribute("data-aist-copy"));
        if (!src) { return; }
        var text = src.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { report(copyBtn, true); }, function () { report(copyBtn, false); });
        } else {
          report(copyBtn, false);
        }
        return;
      }
      var dl = event.target.closest("[data-aist-download]");
      if (dl) {
        var code = document.getElementById(dl.getAttribute("data-aist-download"));
        if (!code) { return; }
        var blob = new Blob([code.textContent + "\n"], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = dl.getAttribute("data-filename");
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      }
    });
  }

  // A CSV box plus a file picker that reads the file into the box (locally).
  function csvInputs(prefix, rows) {
    var ta = nextId(prefix + "-csv"), file = nextId(prefix + "-file"), hint = nextId(prefix + "-hint");
    return {
      ids: { text: ta, file: file },
      html:
        '<div class="aist-field"><label for="' + ta + '">CSV text</label>' +
        '<p class="aist-hint" id="' + hint + '">Paste the whole file, header line first.</p>' +
        '<textarea id="' + ta + '" name="csv" rows="' + (rows || 8) + '" spellcheck="false" autocapitalize="none" autocorrect="off" aria-describedby="' + hint + '"></textarea></div>' +
        '<div class="aist-field"><label for="' + file + '">Or open a CSV file</label>' +
        '<input type="file" id="' + file + '" accept=".csv,text/csv"></div>'
    };
  }
  function wireFile(root, ids, then) {
    var input = root.querySelector("#" + ids.file);
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) { return; }
      f.text().then(function (text) {
        root.querySelector("#" + ids.text).value = text;
        if (then) { then(); }
      });
    });
  }

  function readCsv(text) {
    var data = window.AilabTree.parseCsv(text);
    if (!data.length) { return null; }
    return { head: data[0].map(function (h) { return h.trim(); }), rows: data.slice(1) };
  }

  /* ---------- Settings builder ---------- */

  var RULES = {
    dataset: "must select no more than one known dataset.",
    needsDataset: "must select a dataset to choose, lock, or pretrain on its columns.",
    idColumn: "cannot use the id column as the label or a feature.",
    accuracy: "must have a required accuracy from 0 to 100.",
    testRows: "must test on a whole number of rows of at least 1, or a percentage of rows above 0 and below 100.",
    pretrainedColumns: "must choose a label and features when pretrained.",
    pretrainedLocks: "must lock the label and features when pretrained.",
    pretrainedLast: "must test on the last rows when pretrained.",
    pretrainedAccuracy: "cannot require an accuracy when pretrained.",
    hideDataset: "cannot hide the dataset view unless pretrained.",
    hideTestingPretrained: "cannot hide the testing view when pretrained.",
    hideTestingAccuracy: "cannot require an accuracy when the testing view is hidden."
  };
  var DATASET_KEYS = ["label", "features", "hideSelectLabel", "lockFeatures", "pretrained", "idColumn"];
  var KNOWN_KEYS = ["datasets", "trainer", "hyperparameters", "label", "features", "hideSelectLabel", "lockFeatures", "idColumn",
    "pretrained", "hideDatasetView", "hideTestingView", "requireAccuracy", "testRows", "reserveLastRows", "hideColumnClicking",
    "defaultCardView", "hideSave"];

  function present(v) {
    if (v === null || v === undefined || v === false) { return false; }
    if (typeof v === "string" || Array.isArray(v)) { return v.length > 0; }
    if (typeof v === "object") { return Object.keys(v).length > 0; }
    return true;
  }

  function validTestRows(t) {
    if (!t || typeof t !== "object" || Array.isArray(t) || Object.keys(t).length !== 1) { return false; }
    var unit = Object.keys(t)[0], amount = t[unit];
    if (unit === "count") { return Number.isInteger(amount) && amount >= 1; }
    if (unit === "percent") { return typeof amount === "number" && amount > 0 && amount < 100; }
    return false;
  }

  // Level Builder's save rules (Ailab#validate_lab2_mode), with its messages.
  function saveErrors(m) {
    var errs = [];
    var datasets = m.datasets || [];
    if (!Array.isArray(datasets) || datasets.length > 1) {
      errs.push(RULES.dataset);
    } else if (!datasets.length && DATASET_KEYS.some(function (k) { return present(m[k]); })) {
      errs.push(RULES.needsDataset);
    }
    if (present(m.idColumn) && (m.idColumn === m.label || (Array.isArray(m.features) && m.features.indexOf(m.idColumn) >= 0))) {
      errs.push(RULES.idColumn);
    }
    if ("requireAccuracy" in m && !(typeof m.requireAccuracy === "number" && m.requireAccuracy >= 0 && m.requireAccuracy <= 100)) {
      errs.push(RULES.accuracy);
    }
    if ("testRows" in m && !validTestRows(m.testRows)) { errs.push(RULES.testRows); }
    if (m.pretrained === true) {
      var others = Array.isArray(m.features) ? m.features.filter(function (f) { return f !== m.label; }) : [];
      if (!(typeof m.label === "string" && m.label && Array.isArray(m.features) && others.length)) { errs.push(RULES.pretrainedColumns); }
      if (!(m.hideSelectLabel === true && m.lockFeatures === true)) { errs.push(RULES.pretrainedLocks); }
      if (m.reserveLastRows !== true) { errs.push(RULES.pretrainedLast); }
      if ("requireAccuracy" in m) { errs.push(RULES.pretrainedAccuracy); }
    }
    if (m.hideDatasetView === true && m.pretrained !== true) { errs.push(RULES.hideDataset); }
    if (m.hideTestingView === true) {
      if (m.pretrained === true) { errs.push(RULES.hideTestingPretrained); }
      else if ("requireAccuracy" in m) { errs.push(RULES.hideTestingAccuracy); }
    }
    return errs;
  }

  function initSettings(root) {
    var f = {};
    ["load", "loadBtn", "loadOut", "dataset", "trainer", "hyper", "hyperLabel", "accuracy", "label", "lockLabel", "features",
      "lockFeatures", "idColumn", "noId", "pretrained", "hideDataset", "hideTesting", "testUnit", "testAmount", "reserveLast",
      "hideClicking", "cards", "hideSave", "insDataset", "insResults", "out"].forEach(function (k) { f[k] = nextId("sb-" + k); });

    function check(id, label, hint) {
      return '<div class="aist-check"><input type="checkbox" id="' + f[id] + '" name="' + id + '"' + (hint ? ' aria-describedby="' + f[id] + '-h"' : "") + '>' +
        '<label for="' + f[id] + '">' + label + "</label></div>" +
        (hint ? '<p class="aist-hint aist-check-hint" id="' + f[id] + '-h">' + hint + "</p>" : "");
    }
    function text(id, label, hint, attrs) {
      return '<div class="aist-field"><label for="' + f[id] + '"' + (id === "hyper" ? ' id="' + f.hyperLabel + '"' : "") + ">" + label + "</label>" +
        (hint ? '<p class="aist-hint" id="' + f[id] + '-h">' + hint + "</p>" : "") +
        '<input id="' + f[id] + '" name="' + id + '" ' + (attrs || 'type="text" autocomplete="off" spellcheck="false"') + (hint ? ' aria-describedby="' + f[id] + '-h"' : "") + "></div>";
    }

    root.innerHTML =
      '<form class="aist-form" aria-label="Settings builder" novalidate>' +
      '<details class="aist-load"><summary>Load settings</summary>' +
      '<div class="aist-field"><label for="' + f.load + '">Paste a level\'s <code>mode</code> JSON (or its whole level properties)</label>' +
      '<textarea id="' + f.load + '" rows="5" spellcheck="false" autocapitalize="none" autocorrect="off"></textarea></div>' +
      '<button type="button" class="aist-btn secondary" id="' + f.loadBtn + '">Load and check</button>' +
      '<div id="' + f.loadOut + '" role="status"></div></details>' +

      "<fieldset><legend>Dataset</legend>" +
      text("dataset", "Dataset id", "Leave blank for <strong>None: students choose one or upload a CSV</strong> (development only).") +
      "</fieldset>" +

      "<fieldset><legend>Training</legend>" +
      '<div class="aist-row"><div class="aist-field"><label for="' + f.trainer + '">Trainer</label>' +
      '<select id="' + f.trainer + '" name="trainer"><option value="decisionTree">Decision tree</option><option value="knn">k-nearest neighbors</option></select></div>' +
      text("hyper", "Maximum tree depth", null, 'type="number" min="1" step="1" inputmode="numeric" placeholder="Automatic"') +
      text("accuracy", "Required accuracy (%)", null, 'type="number" min="0" max="100" step="any" inputmode="decimal" placeholder="None"') +
      "</div></fieldset>" +

      "<fieldset><legend>Label and features</legend>" +
      text("label", "Label") + check("lockLabel", "Lock the label", "With no label set, it locks the dataset's default label.") +
      text("features", "Features", "Field names separated by commas, exactly as in the CSV header.") + check("lockFeatures", "Lock the features") +
      text("idColumn", "ID column", "Blank uses the dataset's default.") + check("noId", "No ID column") +
      "</fieldset>" +

      "<fieldset><legend>Start and views</legend>" +
      check("pretrained", "Pretrain the model") +
      check("hideDataset", "Hide the dataset view (open on the results)", "Needs Pretrain the model. The edit page's name for this setting isn't recorded.") +
      check("hideTesting", "Hide training and testing") +
      "</fieldset>" +

      "<fieldset><legend>Test records</legend>" +
      '<div class="aist-row"><div class="aist-field"><label for="' + f.testUnit + '">Test on</label>' +
      '<select id="' + f.testUnit + '" name="testUnit"><option value="percent">Percent of records</option><option value="count">Number of records</option></select></div>' +
      text("testAmount", "Amount", "Blank means 10 percent.", 'type="number" min="0" step="any" inputmode="decimal"') + "</div>" +
      check("reserveLast", "Reserve the last rows for testing instead of random rows") +
      "</fieldset>" +

      "<fieldset><legend>Display</legend>" +
      check("hideClicking", "Disable clicking and highlighting columns in the data table") +
      check("cards", "Show the dataset as cards instead of a table by default") +
      check("hideSave", "Hide the save model step") +
      "</fieldset>" +

      "<fieldset><legend>Instructions</legend>" +
      '<div class="aist-field"><label for="' + f.insDataset + '">Dataset tab</label>' +
      '<textarea id="' + f.insDataset + '" rows="3"></textarea></div>' +
      '<div class="aist-field"><label for="' + f.insResults + '">Testing tab</label>' +
      '<textarea id="' + f.insResults + '" rows="3"></textarea></div>' +
      "</fieldset></form>" +
      '<div class="aist-out" id="' + f.out + '"></div>';

    var $ = function (k) { return root.querySelector("#" + f[k]); };
    var beforePretrained = null;

    function setDisabled(k, off) {
      var input = $(k);
      input.disabled = off;
      var wrap = input.closest(".aist-check, .aist-field");
      if (wrap) { wrap.classList.toggle("is-off", off); }
    }

    function applyState() {
      var hasData = $("dataset").value.trim() !== "";
      var pre = hasData && $("pretrained").checked;
      var hideT = $("hideTesting").checked;
      ["label", "lockLabel", "features", "lockFeatures", "idColumn", "noId", "pretrained"].forEach(function (k) { setDisabled(k, !hasData); });
      setDisabled("idColumn", !hasData || $("noId").checked);
      setDisabled("hideDataset", !pre);
      if (!pre) { $("hideDataset").checked = false; }
      if (pre) { ["lockLabel", "lockFeatures", "reserveLast", "accuracy", "hideTesting"].forEach(function (k) { setDisabled(k, true); }); }
      else {
        setDisabled("reserveLast", false);
        setDisabled("hideTesting", false);
        setDisabled("accuracy", hideT);
      }
      setDisabled("pretrained", !hasData || hideT);
      ["hyper", "testUnit", "testAmount", "hideSave"].forEach(function (k) { setDisabled(k, hideT); });
      if (hideT) { setDisabled("accuracy", true); }
      setDisabled("insResults", hideT);
      $("hyperLabel").textContent = $("trainer").value === "knn" ? "Number of neighbors (k)" : "Maximum tree depth";
    }

    function onPretrained() {
      var on = $("pretrained").checked;
      if (on) {
        beforePretrained = {
          lockLabel: $("lockLabel").checked, lockFeatures: $("lockFeatures").checked, reserveLast: $("reserveLast").checked,
          accuracy: $("accuracy").value, hideTesting: $("hideTesting").checked
        };
        $("lockLabel").checked = true; $("lockFeatures").checked = true; $("reserveLast").checked = true;
        $("accuracy").value = ""; $("hideTesting").checked = false;
      } else if (beforePretrained) {
        $("lockLabel").checked = beforePretrained.lockLabel; $("lockFeatures").checked = beforePretrained.lockFeatures;
        $("reserveLast").checked = beforePretrained.reserveLast; $("accuracy").value = beforePretrained.accuracy;
        $("hideTesting").checked = beforePretrained.hideTesting;
      }
    }
    function onHideTesting() {
      if ($("hideTesting").checked) {
        $("accuracy").value = ""; $("hideSave").checked = false; $("hyper").value = ""; $("testAmount").value = "";
      }
    }

    function list(s) {
      var seen = [];
      s.split(",").map(function (x) { return x.trim(); }).forEach(function (x) { if (x && seen.indexOf(x) < 0) { seen.push(x); } });
      return seen;
    }

    function buildMode(notes) {
      var m = {}, ds = $("dataset").value.trim(), trainer = $("trainer").value;
      if (ds) { m.datasets = [ds]; }
      m.trainer = trainer;
      var hyper = $("hyper").value.trim();
      if (hyper && !$("hyper").disabled) {
        var h = Number(hyper);
        if (Number.isInteger(h) && h >= 1) { m.hyperparameters = {}; m.hyperparameters[trainer === "knn" ? "k" : "maxDepth"] = h; }
        else { notes.push({ level: "error", text: "The " + (trainer === "knn" ? "k" : "maximum tree depth") + " must be a whole number of at least 1. The edit page won't keep " + hyper + "." }); }
      }
      if (ds) {
        var label = $("label").value.trim();
        if (label) { m.label = label; }
        var feats = list($("features").value);
        if (label && feats.indexOf(label) >= 0) {
          feats = feats.filter(function (x) { return x !== label; });
          notes.push({ level: "info", text: "The label is also in Features. The edit page takes it out of the features." });
        }
        if (feats.length) { m.features = feats; }
        if ($("lockLabel").checked) { m.hideSelectLabel = true; }
        if ($("lockFeatures").checked) { m.lockFeatures = true; }
        if ($("noId").checked) { m.idColumn = null; }
        else if ($("idColumn").value.trim()) { m.idColumn = $("idColumn").value.trim(); }
        if ($("pretrained").checked) { m.pretrained = true; }
        if ($("hideDataset").checked && m.pretrained) { m.hideDatasetView = true; }
      }
      if ($("hideTesting").checked) { m.hideTestingView = true; }
      var acc = $("accuracy").value.trim();
      if (acc && !$("accuracy").disabled) { m.requireAccuracy = Number(acc); }
      var amount = $("testAmount").value.trim();
      if (amount && !$("testAmount").disabled) { m.testRows = {}; m.testRows[$("testUnit").value] = Number(amount); }
      if ($("reserveLast").checked) { m.reserveLastRows = true; }
      if ($("hideClicking").checked) { m.hideColumnClicking = true; }
      if ($("cards").checked) { m.defaultCardView = true; }
      if ($("hideSave").checked && !$("hideSave").disabled) { m.hideSave = true; }
      return m;
    }

    function fieldList(m) {
      var lines = [];
      var yes = function (k) { return m[k] === true; };
      lines.push("Dataset: " + (m.datasets ? m.datasets[0] : "None: students choose one or upload a CSV"));
      lines.push("Trainer: " + (m.trainer === "knn" ? "k-nearest neighbors" : "Decision tree"));
      if (m.hyperparameters) { lines.push((m.trainer === "knn" ? "k: " + m.hyperparameters.k : "Maximum tree depth: " + m.hyperparameters.maxDepth)); }
      if (m.label) { lines.push("Label: " + m.label); }
      if (yes("hideSelectLabel")) { lines.push("Lock the label: on"); }
      if (m.features) { lines.push("Features: " + m.features.join(", ")); }
      if (yes("lockFeatures")) { lines.push("Lock the features: on"); }
      if (m.idColumn === null) { lines.push("ID column: none"); } else if (m.idColumn) { lines.push("ID column: " + m.idColumn); }
      if (yes("pretrained")) { lines.push("Pretrain the model: on"); }
      if (yes("hideDatasetView")) { lines.push("Hide the dataset view (hideDatasetView): on"); }
      if (yes("hideTestingView")) { lines.push("Hide training and testing: on"); }
      if ("requireAccuracy" in m) { lines.push("Required accuracy (%): " + m.requireAccuracy); }
      if (m.testRows) { lines.push("Test on: " + (m.testRows.count !== undefined ? m.testRows.count + " rows" : m.testRows.percent + "%")); }
      if (yes("reserveLastRows")) { lines.push("Reserve the last rows for testing instead of random rows: on"); }
      if (yes("hideColumnClicking")) { lines.push("Disable clicking and highlighting columns in the data table: on"); }
      if (yes("defaultCardView")) { lines.push("Show the dataset as cards instead of a table by default: on"); }
      if (yes("hideSave")) { lines.push("Hide the save model step: on"); }
      lines.push("Everything else: off or blank");
      return lines.join("\n");
    }

    function render() {
      applyState();
      var notes = [];
      var m = buildMode(notes);
      var checks = saveErrors(m).map(function (e) { return { level: "error", text: "Level Builder won't save: “" + e + "”" }; });
      checks = checks.concat(notes);
      if (!m.datasets) { checks.push({ level: "warn", text: "No dataset: students see the picker and Upload CSV. The edit page marks this as for development only." }); }
      if (m.trainer === "knn") { checks.push({ level: "warn", text: "k-nearest neighbors makes no tree. Choose Decision tree for decision tree lessons." }); }
      if (m.hideSelectLabel && !m.label) { checks.push({ level: "info", text: "Lock the label with no label set locks the dataset's default label (defaultLabelColumn)." }); }
      if (m.features && !m.lockFeatures) { checks.push({ level: "info", text: "Features are only where a new project starts. A returning student keeps their own features." }); }
      if (m.hyperparameters && m.hyperparameters.maxDepth) { checks.push({ level: "info", text: "A forced depth can add a question whose two answers give the same label. Check the tree." }); }
      if (!m.hideTestingView && !m.reserveLastRows) { checks.push({ level: "warn", text: "Random test records: each student gets their own set, so trees and accuracy can differ from a key." }); }
      if (m.testRows && m.testRows.count !== undefined) { checks.push({ level: "info", text: "If the count is as large as the dataset, AI Studio tests on every record but one." }); }
      if (m.hideSave) { checks.push({ level: "info", text: "Hide the save model step has no effect yet: Lab 2 can't save models." }); }
      if (m.hideTestingView) { checks.push({ level: "info", text: "Only the Dataset tab instructions show." }); }

      var ins = {};
      var insD = $("insDataset").value.trim(), insR = $("insResults").value.trim();
      if (insD) { ins.datasetView = insD; } else { checks.push({ level: "warn", text: "The Dataset tab instructions are blank, so students see the default: “Choose one column to predict, and one or more columns to help make the prediction.”" }); }
      if (!m.hideTestingView) {
        if (insR) { ins.results = insR; } else { checks.push({ level: "warn", text: "The Testing tab instructions are blank, so students see the default: “Review the results.”" }); }
      }
      if (!checks.some(function (c) { return c.level === "error"; })) { checks.unshift({ level: "ok", text: "No save rule broken." }); }

      $("out").innerHTML =
        '<h2 class="aist-h">Checks</h2>' + checkList(checks) +
        outputBlock("Set these fields in Level Builder", fieldList(m)) +
        outputBlock("mode JSON", JSON.stringify(m, null, 2)) +
        outputBlock("Instructions JSON (dynamic_instructions)", Object.keys(ins).length ? JSON.stringify(ins, null, 2) : "{}");
    }

    function load() {
      var out = $("loadOut"), raw = $("load").value.trim(), m;
      try { m = JSON.parse(raw); } catch (e) {
        out.innerHTML = checkList([{ level: "error", text: "That isn't valid JSON: " + e.message }]);
        return;
      }
      var ins = null;
      if (m && typeof m === "object" && !Array.isArray(m) && ("mode" in m || "properties" in m)) {
        var props = m.properties && typeof m.properties === "object" ? m.properties : m;
        ins = props.dynamic_instructions || props.dynamicInstructions || m.dynamic_instructions || m.dynamicInstructions || null;
        m = props.mode !== undefined ? props.mode : m.mode;
        if (typeof m === "string") { try { m = JSON.parse(m); } catch (e2) { m = null; } }
        if (typeof ins === "string") { try { ins = JSON.parse(ins); } catch (e3) { ins = null; } }
      }
      if (!m || typeof m !== "object" || Array.isArray(m)) {
        out.innerHTML = checkList([{ level: "error", text: "Level Builder won't save: “must be a JSON object.”" }]);
        return;
      }
      var found = saveErrors(m).map(function (e) { return { level: "error", text: "As pasted, Level Builder won't save: “" + e + "”" }; });
      Object.keys(m).forEach(function (k) {
        if (KNOWN_KEYS.indexOf(k) < 0) { found.push({ level: "warn", text: "AI Studio doesn't read " + k + "; the edit page drops it on the next save." }); }
      });
      if (!("trainer" in m)) { found.push({ level: "info", text: "No trainer set, so AI Studio uses k-nearest neighbors." }); }
      if (!found.some(function (c) { return c.level === "error"; })) { found.unshift({ level: "ok", text: "The pasted settings pass Level Builder's save rules." }); }

      var hp = m.hyperparameters || {};
      $("dataset").value = Array.isArray(m.datasets) && m.datasets.length ? m.datasets[0] : "";
      $("trainer").value = m.trainer === "decisionTree" ? "decisionTree" : "knn";
      $("hyper").value = hp.maxDepth !== undefined ? hp.maxDepth : (hp.k !== undefined ? hp.k : "");
      $("accuracy").value = typeof m.requireAccuracy === "number" ? m.requireAccuracy : "";
      $("label").value = typeof m.label === "string" ? m.label : "";
      $("lockLabel").checked = m.hideSelectLabel === true;
      $("features").value = Array.isArray(m.features) ? m.features.join(", ") : "";
      $("lockFeatures").checked = m.lockFeatures === true;
      $("noId").checked = m.idColumn === null;
      $("idColumn").value = typeof m.idColumn === "string" ? m.idColumn : "";
      $("pretrained").checked = m.pretrained === true;
      $("hideDataset").checked = m.hideDatasetView === true;
      $("hideTesting").checked = m.hideTestingView === true;
      var tr = m.testRows && typeof m.testRows === "object" ? m.testRows : null;
      $("testUnit").value = tr && tr.count !== undefined ? "count" : "percent";
      $("testAmount").value = tr ? (tr.count !== undefined ? tr.count : (tr.percent !== undefined ? tr.percent : "")) : "";
      $("reserveLast").checked = m.reserveLastRows === true;
      $("hideClicking").checked = m.hideColumnClicking === true;
      $("cards").checked = m.defaultCardView === true;
      $("hideSave").checked = m.hideSave === true;
      if (ins && typeof ins === "object") {
        $("insDataset").value = ins.datasetView || "";
        $("insResults").value = ins.results || "";
      }
      beforePretrained = null;
      out.innerHTML = checkList(found);
      render();
    }

    root.querySelector("form").addEventListener("change", function (event) {
      var t = event.target;
      if (t === $("pretrained")) { onPretrained(); }
      if (t === $("hideTesting")) { onHideTesting(); }
      if (t === $("trainer")) { $("hyper").value = ""; }
      render();
    });
    root.querySelector("form").addEventListener("submit", function (event) { event.preventDefault(); });
    $("loadBtn").addEventListener("click", load);
    $("trainer").value = "decisionTree";
    render();
  }

  /* ---------- Test-record calculator ---------- */

  function initCalc(root) {
    var f = {};
    ["records", "unit", "amount", "last", "out"].forEach(function (k) { f[k] = nextId("tc-" + k); });
    root.innerHTML =
      '<form class="aist-form" aria-label="Test-record calculator" novalidate><fieldset><legend>Dataset and level setting</legend>' +
      '<div class="aist-row">' +
      '<div class="aist-field"><label for="' + f.records + '">Records in the dataset</label>' +
      '<input id="' + f.records + '" type="number" min="1" step="1" inputmode="numeric" value="30"></div>' +
      '<div class="aist-field"><label for="' + f.unit + '">Test on</label>' +
      '<select id="' + f.unit + '"><option value="percent">Percent of records</option><option value="count">Number of records</option></select></div>' +
      '<div class="aist-field"><label for="' + f.amount + '">Amount</label>' +
      '<p class="aist-hint" id="' + f.amount + '-h">Blank means 10 percent.</p>' +
      '<input id="' + f.amount + '" type="number" min="0" step="any" inputmode="decimal" aria-describedby="' + f.amount + '-h"></div>' +
      "</div>" +
      '<div class="aist-check"><input type="checkbox" id="' + f.last + '" checked><label for="' + f.last + '">Reserve the last rows for testing instead of random rows</label></div>' +
      "</fieldset></form>" +
      '<div class="aist-out" id="' + f.out + '" aria-live="polite"></div>';

    var $ = function (k) { return root.querySelector("#" + f[k]); };

    function render() {
      var n = Math.floor(Number($("records").value));
      var unit = $("unit").value, raw = $("amount").value.trim();
      var amount = raw === "" ? 10 : Number(raw), usedUnit = raw === "" ? "percent" : unit;
      var out = $("out");
      if (!(n >= 1)) { out.innerHTML = checkList([{ level: "error", text: "Enter how many records the dataset has." }]); return; }
      var valid = usedUnit === "count" ? Number.isInteger(amount) && amount >= 1 : amount > 0 && amount < 100;
      if (!valid) {
        out.innerHTML = checkList([{ level: "error", text: "Level Builder won't save: “" + RULES.testRows + "”" }]);
        return;
      }
      var t = window.AilabTree.testCount(n, usedUnit, amount), train = n - t;
      var requested = usedUnit === "count" ? amount : Math.ceil((n * amount) / 100);
      var math = usedUnit === "count"
        ? plural(amount, "record") + " requested"
        : amount + "% of " + n + " = " + Number(((n * amount) / 100).toFixed(4)) + ", rounded up to " + requested;
      var lines = [];
      lines.push("<p class=\"aist-big\"><strong>" + plural(t, "test record") + "</strong>, " + plural(train, "training record") + ".</p>");
      lines.push("<p>" + esc(math) + (requested > t ? ". AI Studio keeps at least one record for training, so it tests on " + t + "." : ".") + "</p>");
      if (n === 1) {
        lines.push("<p>A dataset needs at least two records to have a test record.</p>");
      } else if ($("last").checked) {
        var first = n - t + 1;
        lines.push("<p>Test records: <strong>" + (t === 1 ? "record " + n : "records " + first + " to " + n) + "</strong>" +
          " (spreadsheet rows " + (first + 1) + (t === 1 ? "" : " to " + (n + 1)) + ", with the header in row 1). Every student gets these.</p>");
      } else {
        lines.push("<p>AI Studio picks " + plural(t, "record") + " at random the first time each student trains. They stay the same when the student retrains, until <strong>Start over</strong>.</p>");
      }
      if (n <= 300) {
        var cells = "";
        for (var i = 1; i <= n; i++) {
          var isTest = $("last").checked && i > n - t;
          cells += '<span class="' + (isTest ? "t" : "") + '" title="Record ' + i + (isTest ? ": test" : "") + '"></span>';
        }
        lines.push('<div class="aist-strip" aria-hidden="true">' + cells + "</div>");
        lines.push('<p class="aist-hint" aria-hidden="true">' + ($("last").checked ? "Each square is a record, in file order. Filled squares are test records." : "Each square is a record. Random test records can be any of them.") + "</p>");
      }
      out.innerHTML = lines.join("");
    }
    root.querySelector("form").addEventListener("input", render);
    root.querySelector("form").addEventListener("change", render);
    root.querySelector("form").addEventListener("submit", function (event) { event.preventDefault(); });
    render();
  }

  /* ---------- Tree preview ---------- */

  var SAMPLE = [
    "Animal,Hair,Feathers,Lays Eggs,Legs,Mammal",
    "Dog,Yes,No,No,4,Yes", "Eagle,No,Yes,Yes,2,No", "Cat,Yes,No,No,4,Yes", "Salmon,No,No,Yes,0,No",
    "Cow,Yes,No,No,4,Yes", "Frog,No,No,Yes,4,No", "Bat,Yes,No,No,2,Yes", "Duck,No,Yes,Yes,2,No",
    "Horse,Yes,No,No,4,Yes", "Snake,No,No,Yes,0,No", "Whale,No,No,No,0,Yes", "Owl,No,Yes,Yes,2,No",
    "Goat,Yes,No,No,4,Yes", "Turtle,No,No,Yes,4,No", "Bear,Yes,No,No,4,Yes", "Shark,No,No,No,0,No",
    "Mouse,Yes,No,No,4,Yes", "Lizard,No,No,Yes,4,No", "Dolphin,No,No,No,0,Yes", "Penguin,No,Yes,Yes,2,No",
    "Rabbit,Yes,No,No,4,Yes", "Platypus,Yes,No,Yes,4,Yes", "Robin,No,Yes,Yes,2,No", "Manatee,No,No,No,0,Yes"
  ].join("\n");

  function renderTree(node) {
    function notes(list) {
      return list.length ? '<ul class="aist-notes">' + list.map(function (x) {
        return '<li class="' + x.level + '"><span class="aist-visually-hidden">' + LEVEL_LABELS[x.level] + ": </span>" + esc(x.text) + "</li>";
      }).join("") + "</ul>" : "";
    }
    function leafHtml(n) {
      var mix = n.mix.map(function (m) { return esc(m.label) + " " + m.count; }).join(", ");
      return '<span class="aist-leaf">' + esc(n.label) + "</span>" +
        ' <span class="aist-counts">' +
        (n.right + n.wrong ? '<span class="r" aria-label="' + n.right + ' test records right">✔ ' + n.right + '</span> <span class="w" aria-label="' + n.wrong + ' test records wrong">✖ ' + n.wrong + "</span>" : "no test records") +
        "</span>" +
        ' <span class="aist-hint-inline">training: ' + mix + "</span>" + notes(n.notes);
    }
    function nodeHtml(n) {
      if (n.leaf) { return leafHtml(n); }
      return '<span class="aist-q">' + esc(n.feature) + "?</span>" +
        ' <span class="aist-hint-inline">' + plural(n.testReach, "test record") + "</span>" + notes(n.notes) +
        "<ul>" + n.branches.map(function (b) {
          return '<li><span class="aist-branch">' + esc(b.text) + "</span>" + (b.node.leaf ? " → " : "") + nodeHtml(b.node) + "</li>";
        }).join("") + "</ul>";
    }
    return '<div class="aist-tree" role="group" aria-label="Predicted tree">' + nodeHtml(node) + "</div>";
  }

  function initPreview(root) {
    var csv = csvInputs("tp", 9);
    var f = {};
    ["read", "sample", "setup", "out"].forEach(function (k) { f[k] = nextId("tp-" + k); });
    root.innerHTML =
      '<form class="aist-form" aria-label="Tree preview" novalidate><fieldset><legend>Dataset</legend>' + csv.html +
      '<div class="aist-row"><button type="button" class="aist-btn" id="' + f.read + '">Read the CSV</button>' +
      '<button type="button" class="aist-btn secondary" id="' + f.sample + '">Try a sample</button></div>' +
      '</fieldset><div id="' + f.setup + '"></div></form>' +
      '<div class="aist-out" id="' + f.out + '"></div>';

    var $ = function (id) { return root.querySelector("#" + id); };
    var data = null, s = {};

    function read() {
      data = readCsv($(csv.ids.text).value);
      $(f.out).innerHTML = "";
      if (!data || !data.head.length || !data.rows.length) {
        $(f.setup).innerHTML = checkList([{ level: "error", text: "Paste a CSV with a header line and at least one record." }]);
        return;
      }
      var head = data.head, n = data.rows.length;
      var cats = {}, numeric = {};
      head.forEach(function (h, i) {
        var vals = data.rows.map(function (r) { return String(r[i] == null ? "" : r[i]).trim(); }).filter(function (v) { return v !== ""; });
        cats[h] = window.AilabTree.uniq(vals).length;
        numeric[h] = vals.length > 0 && vals.every(window.AilabTree.isNum);
      });
      ["label", "depth", "unit", "amount", "go"].forEach(function (k) { s[k] = nextId("tp-" + k); });
      var guessLabel = head[head.length - 1];
      var rows = head.map(function (h, i) {
        var id = nextId("tp-f"), tid = nextId("tp-t");
        var idLike = cats[h] === n && !numeric[h];
        return "<tr data-field=\"" + i + "\"><td><input type=\"checkbox\" id=\"" + id + "\"" + (idLike ? "" : " checked") + "> <label for=\"" + id + "\">" + esc(h) + "</label></td>" +
          '<td><label class="aist-visually-hidden" for="' + tid + '">Type of ' + esc(h) + "</label>" +
          '<select id="' + tid + '"><option value="categorical"' + (numeric[h] ? "" : " selected") + '>Categorical</option><option value="numerical"' + (numeric[h] ? " selected" : "") + ">Numerical</option></select></td>" +
          "<td>" + cats[h] + "</td></tr>";
      });
      $(f.setup).innerHTML =
        '<p class="aist-status">' + plural(n, "record") + ", " + plural(head.length, "field") + ".</p>" +
        "<fieldset><legend>Label and features</legend>" +
        '<div class="aist-field"><label for="' + s.label + '">Label (Predict)</label><select id="' + s.label + '">' +
        head.map(function (h) { return "<option" + (h === guessLabel ? " selected" : "") + ">" + esc(h) + "</option>"; }).join("") + "</select></div>" +
        '<p class="aist-hint">Tick the features (Using). Ties go to the feature listed first, so this uses the CSV order. Set each type to match the dataset\'s JSON: a number field can be categorical.</p>' +
        '<div class="aist-scroll"><table><thead><tr><th>Feature</th><th>Type</th><th>Categories</th></tr></thead><tbody>' + rows.join("") + "</tbody></table></div>" +
        "</fieldset>" +
        "<fieldset><legend>Test records (the last records)</legend><div class=\"aist-row\">" +
        '<div class="aist-field"><label for="' + s.unit + '">Test on</label><select id="' + s.unit + '"><option value="percent">Percent of records</option><option value="count">Number of records</option></select></div>' +
        '<div class="aist-field"><label for="' + s.amount + '">Amount</label><p class="aist-hint" id="' + s.amount + '-h">Blank means 10 percent.</p>' +
        '<input id="' + s.amount + '" type="number" min="0" step="any" inputmode="decimal" aria-describedby="' + s.amount + '-h"></div>' +
        '<div class="aist-field"><label for="' + s.depth + '">Maximum tree depth</label><p class="aist-hint" id="' + s.depth + '-h">Blank means automatic.</p>' +
        '<input id="' + s.depth + '" type="number" min="1" step="1" inputmode="numeric" aria-describedby="' + s.depth + '-h"></div>' +
        "</div></fieldset>" +
        '<button type="submit" class="aist-btn" id="' + s.go + '">Preview the tree</button>';
      syncLabel();
    }

    function syncLabel() {
      var label = $(s.label).value;
      root.querySelectorAll("tr[data-field]").forEach(function (tr) {
        var h = data.head[Number(tr.getAttribute("data-field"))];
        var box = tr.querySelector("input[type=checkbox]");
        var isLabel = h === label;
        box.disabled = isLabel;
        tr.classList.toggle("is-off", isLabel);
        if (isLabel) { box.checked = false; }
      });
    }

    function run() {
      if (!data) { return; }
      var label = $(s.label).value, feats = [], types = {};
      root.querySelectorAll("tr[data-field]").forEach(function (tr) {
        var h = data.head[Number(tr.getAttribute("data-field"))];
        types[h] = tr.querySelector("select").value;
        if (tr.querySelector("input[type=checkbox]").checked && h !== label) { feats.push(h); }
      });
      var out = $(f.out);
      if (!feats.length) { out.innerHTML = checkList([{ level: "error", text: "Tick at least one feature." }]); return; }
      var raw = $(s.amount).value.trim(), unit = raw === "" ? "percent" : $(s.unit).value, amount = raw === "" ? 10 : Number(raw);
      var okAmount = unit === "count" ? Number.isInteger(amount) && amount >= 1 : amount > 0 && amount < 100;
      if (!okAmount) { out.innerHTML = checkList([{ level: "error", text: "Level Builder won't save: “" + RULES.testRows + "”" }]); return; }
      var depthRaw = $(s.depth).value.trim(), depth = depthRaw === "" ? null : Number(depthRaw);
      if (depth !== null && !(Number.isInteger(depth) && depth >= 1)) { out.innerHTML = checkList([{ level: "error", text: "The maximum tree depth must be a whole number of at least 1." }]); return; }

      var r = window.AilabTree.preview({ head: data.head, rows: data.rows, label: label, features: feats, types: types, testUnit: unit, testAmount: amount, maxDepth: depth });
      var html = '<p><span class="status unverified">Prediction</span> AI Studio decides. Train it in AI Studio before a lesson relies on it.</p>';
      html += "<p>" + plural(r.records, "record") + ": " + r.training + " training, " + r.testing + " test" +
        (r.testing ? " (" + (r.testing === 1 ? "record " + r.records : "records " + r.firstTest + " to " + r.records) + ")" : "") +
        ". Predict <strong>" + esc(r.label) + "</strong> using " + esc(r.used.join(", ")) + ".</p>";
      if (r.testing) {
        html += '<p class="aist-big">Accuracy <strong>' + pct(r.right, r.testing) + "</strong> (" + r.right + " of " + r.testing + " test records right), depth " + r.depth + ".</p>";
      }
      html += checkList(r.warnings);
      html += '<h2 class="aist-h">Depths tried</h2>' + table(["Depth limit", "Test records right", "Kept"], r.runs.map(function (x) {
        return [String(x.depth), x.right + " of " + r.testing, x.kept ? "✔ kept" : ""];
      }));
      html += '<h2 class="aist-h">Tree</h2>' + renderTree(r.tree);
      if (r.results.length) {
        html += '<h2 class="aist-h">Test records</h2>' + table(["Record"].concat(r.used, ["AI predicts", "Label", "Result"]), r.results.map(function (x) {
          return [String(x.n)].concat(x.values.map(esc), [esc(x.predicted), esc(x.label), x.ok ? '<span class="r">✔ Right</span>' : '<span class="w">✖ Wrong</span>']);
        }));
      }
      out.innerHTML = html;
    }

    wireFile(root, csv.ids, read);
    $(f.read).addEventListener("click", read);
    $(f.sample).addEventListener("click", function () { $(csv.ids.text).value = SAMPLE; read(); });
    root.querySelector("form").addEventListener("change", function (event) { if (s.label && event.target.id === s.label) { syncLabel(); } });
    root.querySelector("form").addEventListener("submit", function (event) { event.preventDefault(); run(); });
  }

  /* ---------- Dataset JSON maker ---------- */

  function initJson(root) {
    var csv = csvInputs("dj", 7);
    var f = {};
    ["read", "fields", "id", "name", "image", "desc", "source", "updated", "by", "uses", "misuses", "go", "out"].forEach(function (k) { f[k] = nextId("dj-" + k); });
    function text(k, label, hint, area) {
      return '<div class="aist-field"><label for="' + f[k] + '">' + label + "</label>" +
        (hint ? '<p class="aist-hint" id="' + f[k] + '-h">' + hint + "</p>" : "") +
        (area ? '<textarea id="' + f[k] + '" rows="2"' : '<input type="text" id="' + f[k] + '" autocomplete="off"') +
        (hint ? ' aria-describedby="' + f[k] + '-h"' : "") + (area ? "></textarea>" : ">") + "</div>";
    }
    root.innerHTML =
      '<form class="aist-form" aria-label="Dataset JSON maker" novalidate>' +
      "<fieldset><legend>CSV</legend>" + csv.html +
      '<button type="button" class="aist-btn" id="' + f.read + '">Read the CSV</button></fieldset>' +
      "<fieldset><legend>Dataset</legend>" +
      text("id", "Dataset id", "The file name without .csv, for example zoo-animals. Letters, numbers and hyphens.") +
      text("name", "Tile name", "What students see on the dataset tile, for example Zoo Animals.") +
      '<div class="aist-check"><input type="checkbox" id="' + f.image + '"><label for="' + f.image + '">It has a tile picture (<code>&lt;id&gt;.jpg</code>)</label></div>' +
      "</fieldset>" +
      "<fieldset><legend>About this data (students read this)</legend>" +
      text("desc", "Description", "What the records are.", true) +
      text("source", "Source", "Where the records come from. Say if they're made up.") +
      '<div class="aist-row">' + text("updated", "Last updated", "A year is enough.") + text("by", "Created by") + "</div>" +
      text("uses", "Potential uses", "What students could predict with it.", true) +
      text("misuses", "Potential misuses", "What it shouldn't be used for, and why.", true) +
      "</fieldset>" +
      '<div id="' + f.fields + '"></div>' +
      '<button type="submit" class="aist-btn" id="' + f.go + '">Make the JSON</button></form>' +
      '<div class="aist-out" id="' + f.out + '"></div>';

    var $ = function (k) { return root.querySelector("#" + (f[k] || k)); };
    var data = null, info = {};

    function read() {
      data = readCsv($(csv.ids.text).value);
      $("out").innerHTML = "";
      if (!data || !data.head.length) { $("fields").innerHTML = checkList([{ level: "error", text: "Paste a CSV with a header line." }]); return; }
      info = {};
      var rows = data.head.map(function (h, i) {
        var vals = data.rows.map(function (r) { return String(r[i] == null ? "" : r[i]).trim(); });
        var filled = vals.filter(function (v) { return v !== ""; });
        var numeric = filled.length > 0 && filled.every(window.AilabTree.isNum);
        info[i] = { blanks: vals.length - filled.length, cats: window.AilabTree.uniq(filled).length, numeric: numeric, values: filled };
        var tid = nextId("dj-t"), did = nextId("dj-d"), lid = nextId("dj-l"), iid = nextId("dj-i");
        return [
          esc(h),
          '<label class="aist-visually-hidden" for="' + tid + '">Type of ' + esc(h) + "</label>" +
            '<select id="' + tid + '" data-k="type"><option value="categorical"' + (numeric ? "" : " selected") + '>categorical</option><option value="numerical"' + (numeric ? " selected" : "") + ">numerical</option></select>",
          '<label class="aist-visually-hidden" for="' + did + '">Description of ' + esc(h) + "</label>" +
            '<input type="text" id="' + did + '" data-k="desc" placeholder="A question, for example: Does it have hair?">',
          '<input type="radio" name="' + f.fields + '-label" id="' + lid + '" value="' + i + '"' + (i === data.head.length - 1 ? " checked" : "") + '><label class="aist-visually-hidden" for="' + lid + '">Default label: ' + esc(h) + "</label>",
          '<input type="radio" name="' + f.fields + '-id" id="' + iid + '" value="' + i + '"><label class="aist-visually-hidden" for="' + iid + '">Default ID: ' + esc(h) + "</label>"
        ];
      });
      var noneL = nextId("dj-nl"), noneI = nextId("dj-ni");
      rows.push(["<em>None</em>", "", "",
        '<input type="radio" name="' + f.fields + '-label" id="' + noneL + '" value=""><label class="aist-visually-hidden" for="' + noneL + '">No default label</label>',
        '<input type="radio" name="' + f.fields + '-id" id="' + noneI + '" value="" checked><label class="aist-visually-hidden" for="' + noneI + '">No default ID</label>']);
      $("fields").innerHTML = "<fieldset><legend>Fields</legend>" +
        '<p class="aist-status">' + plural(data.rows.length, "record") + ", " + plural(data.head.length, "field") + ".</p>" +
        table(["Field", "Type", "Description", "Default label", "Default ID"], rows) + "</fieldset>";
      if (!$("id").value.trim()) { $("id").focus(); }
    }

    function make() {
      if (!data) { read(); if (!data) { return; } }
      var head = data.head, checks = [];
      var id = $("id").value.trim(), name = $("name").value.trim();
      var csvText = $(csv.ids.text).value;
      var bytes = new Blob([csvText]).size;
      var dupes = head.filter(function (h, i) { return head.indexOf(h) !== i; });
      var trs = $("fields").querySelectorAll("tbody tr");
      var fields = head.map(function (h, i) {
        var tr = trs[i];
        return { id: h, type: tr.querySelector('[data-k="type"]').value, description: tr.querySelector('[data-k="desc"]').value.trim() };
      });
      var labelPick = root.querySelector('input[name="' + f.fields + '-label"]:checked');
      var idPick = root.querySelector('input[name="' + f.fields + '-id"]:checked');
      var labelField = labelPick && labelPick.value !== "" ? head[Number(labelPick.value)] : null;
      var idField = idPick && idPick.value !== "" ? head[Number(idPick.value)] : null;

      if (!id) { checks.push({ level: "error", text: "Add a dataset id." }); }
      else if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(id)) { checks.push({ level: "warn", text: "Use only letters, numbers and hyphens in the id; it becomes the file names." }); }
      if (!name) { checks.push({ level: "error", text: "Add a tile name. The manifest and the dataset manager need one." }); }
      if (data.rows.length < 2) { checks.push({ level: "error", text: "A dataset needs at least 2 records." }); }
      if (bytes >= 5 * 1024 * 1024) { checks.push({ level: "error", text: "The CSV is " + (bytes / 1048576).toFixed(1) + " MB. The dataset manager takes files under 5 MB." }); }
      if (dupes.length) { checks.push({ level: "error", text: "Two fields share a name: " + window.AilabTree.uniq(dupes).join(", ") + "." }); }
      if (head.some(function (h) { return h === ""; })) { checks.push({ level: "error", text: "A field has no name in the header." }); }
      var ragged = data.rows.map(function (r, i) { return r.length !== head.length ? i + 1 : 0; }).filter(Boolean);
      if (ragged.length) { checks.push({ level: "error", text: "These records have a different number of cells than the header: " + ragged.slice(0, 10).join(", ") + (ragged.length > 10 ? "…" : "") + "." }); }
      if (labelField && labelField === idField) { checks.push({ level: "error", text: "The default label and the default ID can't be the same field." }); }
      if (data.rows.length > 100) { checks.push({ level: "info", text: "The Dataset tab shows only the first 100 of " + data.rows.length + " records." }); }
      fields.forEach(function (fl, i) {
        var d = info[i];
        if (d.blanks) { checks.push({ level: "warn", text: fl.id + " has " + plural(d.blanks, "blank cell") + ". Fill every cell." }); }
        if (fl.type === "numerical" && !d.numeric) { checks.push({ level: "error", text: fl.id + " is numerical but has values that aren't numbers." }); }
        if (fl.type === "categorical" && d.cats > window.AilabTree.MAX_OPTIONS && fl.id !== idField) {
          checks.push({ level: "warn", text: fl.id + " has " + d.cats + " categories. Over 50, it can't be used to train." });
        }
        if (!fl.description) { checks.push({ level: "warn", text: fl.id + " has no description. Students see it in the field's details." }); }
        else if (!/\?$/.test(fl.description)) { checks.push({ level: "info", text: fl.id + ": write the description as a question." }); }
      });
      if (labelField && fields[head.indexOf(labelField)].type === "numerical") {
        checks.push({ level: "warn", text: "The default label is numerical, so AI Studio builds a regression tree. Use categorical for classification." });
      }
      ["desc", "source", "uses", "misuses"].forEach(function (k) {
        if (!$(k).value.trim()) { checks.push({ level: "warn", text: { desc: "Description", source: "Source", uses: "Potential uses", misuses: "Potential misuses" }[k] + " is blank. Students see it in About this data." }); }
      });
      if (!checks.some(function (c) { return c.level === "error"; })) { checks.unshift({ level: "ok", text: "Ready: the metadata fields match the CSV header." }); }

      var card = {};
      if ($("desc").value.trim()) { card.description = $("desc").value.trim(); }
      if ($("source").value.trim()) { card.source = $("source").value.trim(); }
      if ($("updated").value.trim()) { card.lastUpdated = $("updated").value.trim(); }
      var ctx = {};
      if ($("by").value.trim()) { ctx.createdBy = $("by").value.trim(); }
      if ($("uses").value.trim()) { ctx.potentialUses = $("uses").value.trim(); }
      if ($("misuses").value.trim()) { ctx.potentialMisuses = $("misuses").value.trim(); }
      if (Object.keys(ctx).length) { card.context = ctx; }
      var meta = { name: id || "dataset-id", card: card };
      if (labelField) { meta.defaultLabelColumn = labelField; }
      if (idField) { meta.defaultIdColumn = idField; }
      meta.fields = fields.map(function (fl) {
        var o = { id: fl.id, type: fl.type };
        if (fl.description) { o.description = fl.description; }
        return o;
      });
      var manifest = { id: id || "dataset-id", name: name || "Tile name", path: "datasets/" + (id || "dataset-id") + ".csv", metadataPath: "datasets/" + (id || "dataset-id") + ".json" };
      if ($("image").checked) { manifest.imagePath = "datasets/" + (id || "dataset-id") + ".jpg"; }
      manifest.rowCount = data.rows.length;

      var out = $("out");
      out.innerHTML = '<h2 class="aist-h">Checks</h2>' + checkList(checks) +
        outputBlock("Metadata: " + (id || "dataset-id") + ".json", JSON.stringify(meta, null, 2), (id || "dataset-id") + ".json") +
        outputBlock("Manifest entry (for the engineer)", JSON.stringify(manifest, null, 2));
    }

    wireFile(root, csv.ids, read);
    $("read").addEventListener("click", read);
    root.querySelector("form").addEventListener("submit", function (event) { event.preventDefault(); make(); });
  }

  /* ---------- Start ---------- */

  var TOOLS = [
    ["settings-builder", initSettings],
    ["test-record-calculator", initCalc],
    ["tree-preview", initPreview],
    ["dataset-json-maker", initJson]
  ];
  function init() {
    if (!window.AilabTree) { return; }
    TOOLS.forEach(function (t) {
      var root = document.querySelector('[data-aist-tool="' + t[0] + '"]');
      if (root && !root.hasAttribute("data-ready")) {
        root.setAttribute("data-ready", "");
        t[1](root);
      }
    });
  }
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
