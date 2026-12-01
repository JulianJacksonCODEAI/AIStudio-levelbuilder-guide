/*
  The dataset JSON maker. It fills the <div data-aist-tool="..."> on its
  page. Everything runs in the reader's browser.

  The metadata shape comes from the code-dot-org repository, read 2026-11-30:
  apps/src/ailab/README.md ("Adding a dataset") and engine/types.ts (Metadata).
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
    return '<div class="aist-scroll"><table class="aist-table"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + esc(h) + "</th>"; }).join("") +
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
    var data = window.AilabCsv.parseCsv(text);
    if (!data.length) { return null; }
    return { head: data[0].map(function (h) { return h.trim(); }), rows: data.slice(1) };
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
        var numeric = filled.length > 0 && filled.every(window.AilabCsv.isNum);
        info[i] = { blanks: vals.length - filled.length, cats: window.AilabCsv.uniq(filled).length, numeric: numeric, values: filled };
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
      if (dupes.length) { checks.push({ level: "error", text: "Two fields share a name: " + window.AilabCsv.uniq(dupes).join(", ") + "." }); }
      if (head.some(function (h) { return h === ""; })) { checks.push({ level: "error", text: "A field has no name in the header." }); }
      var ragged = data.rows.map(function (r, i) { return r.length !== head.length ? i + 1 : 0; }).filter(Boolean);
      if (ragged.length) { checks.push({ level: "error", text: "These records have a different number of cells than the header: " + ragged.slice(0, 10).join(", ") + (ragged.length > 10 ? "…" : "") + "." }); }
      if (labelField && labelField === idField) { checks.push({ level: "error", text: "The default label and the default ID can't be the same field." }); }
      if (data.rows.length > 100) { checks.push({ level: "info", text: "The Dataset tab shows only the first 100 of " + data.rows.length + " records." }); }
      fields.forEach(function (fl, i) {
        var d = info[i];
        if (d.blanks) { checks.push({ level: "warn", text: fl.id + " has " + plural(d.blanks, "blank cell") + ". Fill every cell." }); }
        if (fl.type === "numerical" && !d.numeric) { checks.push({ level: "error", text: fl.id + " is numerical but has values that aren't numbers." }); }
        if (fl.type === "categorical" && d.cats > window.AilabCsv.MAX_OPTIONS && fl.id !== idField) {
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
    ["dataset-json-maker", initJson]
  ];
  function init() {
    if (!window.AilabCsv) { return; }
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
