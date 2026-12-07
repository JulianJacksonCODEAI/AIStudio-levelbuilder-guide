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

  function plural(n, word, many) { return n + " " + (n === 1 ? word : (many || word + "s")); }

  /* ---------- Shared pieces ---------- */

  function copyButton(targetId) {
    return '<span class="aist-copy"><button type="button" class="aist-btn secondary" data-aist-copy="' + targetId + '">Copy</button>' +
      '<span class="aist-tip" role="status"></span></span>';
  }
  function downloadButton(targetId, filename, type) {
    return '<span class="aist-copy"><button type="button" class="aist-btn secondary" data-aist-download="' + targetId + '" data-filename="' + esc(filename) +
      '" data-type="' + type + '">Download ' + esc(filename) + "</button>" +
      '<span class="aist-tip" role="status"></span></span>';
  }

  var LEVEL_LABELS = { error: "Problem", warn: "Check", info: "Note", ok: "OK" };
  var LEVEL_ORDER = { error: 0, warn: 1, info: 2, ok: 3 };

  // A check can name a field; then the field name links to that field's row.
  function checkList(items) {
    if (!items.length) { return ""; }
    return '<ul class="aist-checks">' + items.map(function (c) {
      var lead = c.rowId ? '<a href="#' + c.rowId + '" data-aist-jump="' + c.rowId + '">' + esc(c.field) + "</a> " : "";
      return '<li class="' + c.level + '"><span class="aist-visually-hidden">' + LEVEL_LABELS[c.level] + ": </span>" + lead + esc(c.text) + "</li>";
    }).join("") + "</ul>";
  }

  // Copy, download and jump-to-field, wired once. A failed copy selects the text so Ctrl+C still works.
  var tipTimers = new WeakMap();
  function report(button, message, state) {
    var tip = button.nextElementSibling;
    clearTimeout(tipTimers.get(button));
    tip.textContent = "";
    button.toggleAttribute("data-failed", state === "failed");
    requestAnimationFrame(function () { tip.textContent = message; });
    tipTimers.set(button, setTimeout(function () {
      button.removeAttribute("data-failed");
      tip.textContent = "";
    }, state === "failed" ? 6000 : 2000));
  }
  function selectText(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  function reduceMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  if (!window.__aistWired) {
    window.__aistWired = true;
    document.addEventListener("click", function (event) {
      if (event.defaultPrevented) { return; }
      var copyBtn = event.target.closest("[data-aist-copy]");
      if (copyBtn) {
        var src = document.getElementById(copyBtn.getAttribute("data-aist-copy"));
        if (!src) { return; }
        var fail = function () { selectText(src); report(copyBtn, "Selected below. Press Ctrl+C to copy.", "failed"); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(src.textContent).then(function () { report(copyBtn, "Copied", "done"); }, fail);
        } else {
          fail();
        }
        return;
      }
      var dl = event.target.closest("[data-aist-download]");
      if (dl) {
        var code = document.getElementById(dl.getAttribute("data-aist-download"));
        if (!code) { return; }
        var body = code.textContent.replace(/\s*$/, "\n");
        var blob = new Blob([body], { type: dl.getAttribute("data-type") || "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = dl.getAttribute("data-filename");
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        report(dl, "Downloaded", "done");
      }
    });
  }

  function readCsv(text) {
    var data = window.AilabCsv.parseCsv(text);
    if (!data.length) { return null; }
    return { head: data[0].map(function (h) { return h.trim(); }), rows: data.slice(1) };
  }

  // A file name as a dataset id: lowercase letters, numbers and hyphens.
  function idFromFileName(name) {
    return String(name).replace(/\.csv$/i, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  /* ---------- Dataset JSON maker ---------- */

  function initJson(root) {
    var f = {};
    ["csv", "csvHint", "file", "read", "clear", "readMsg", "readChecks", "rest", "restHint", "fields", "id", "name", "image", "desc", "source", "updated", "by",
      "uses", "misuses", "go", "out", "live"].forEach(function (k) { f[k] = nextId("dj-" + k); });

    function text(k, label, hint, area) {
      return '<div class="aist-field"><label for="' + f[k] + '">' + label + "</label>" +
        (hint ? '<p class="aist-hint" id="' + f[k] + '-h">' + hint + "</p>" : "") +
        (area ? '<textarea id="' + f[k] + '" rows="2"' : '<input type="text" id="' + f[k] + '" autocomplete="off"') +
        (hint ? ' aria-describedby="' + f[k] + '-h"' : "") + (area ? "></textarea>" : ">") + "</div>";
    }

    root.innerHTML =
      '<form class="aist-form" aria-label="Dataset JSON maker" novalidate>' +
      "<fieldset><legend>CSV</legend>" +
      '<div class="aist-field"><label for="' + f.csv + '">CSV text</label>' +
      '<p class="aist-hint" id="' + f.csvHint + '">Paste the whole file, header line first, with commas between fields.</p>' +
      '<textarea id="' + f.csv + '" rows="7" spellcheck="false" autocapitalize="none" autocorrect="off" aria-describedby="' + f.csvHint + '"></textarea></div>' +
      '<div class="aist-field"><label for="' + f.file + '">Or open a CSV file</label>' +
      '<input type="file" id="' + f.file + '" accept=".csv,text/csv"></div>' +
      '<button type="button" class="aist-btn" id="' + f.read + '">Read the CSV</button>' +
      '<button type="button" class="aist-btn secondary" id="' + f.clear + '">Clear everything</button>' +
      '<p class="aist-status" id="' + f.readMsg + '" role="status"></p>' +
      '<div id="' + f.readChecks + '"></div>' +
      "</fieldset>" +
      '<p class="aist-hint" id="' + f.restHint + '">The boxes for the dataset, its fields and About this data appear once the CSV is read.</p>' +
      // The rest of the form waits for a CSV, so nothing is typed before the fields are known.
      '<div id="' + f.rest + '" hidden>' +
      "<fieldset><legend>Dataset</legend>" +
      '<div class="aist-row">' +
      text("id", "Dataset id", "The file name without .csv, for example zoo-animals. Letters, numbers and hyphens only.") +
      text("name", "Dataset name", "Shown in Level Builder's Dataset list and on the dataset's tile, for example Zoo Animals.") +
      "</div>" +
      '<div class="aist-check"><input type="checkbox" id="' + f.image + '"><label for="' + f.image + '">It has a tile picture. Send it to the engineer as <code>&lt;id&gt;.jpg</code>.</label></div>' +
      "</fieldset>" +
      '<div id="' + f.fields + '"></div>' +
      "<fieldset><legend>About this data (students read this)</legend>" +
      text("desc", "Description", "What the records are.", true) +
      text("source", "Source", "Where the records come from. Say if they're made up.") +
      '<div class="aist-row">' +
      text("updated", "Last updated", "A year is enough, for example 2026.") +
      text("by", "Created by", "A person or team, for example CodeAI curriculum.") + "</div>" +
      text("uses", "Potential uses", "What students could predict with it.", true) +
      text("misuses", "Potential misuses", "What it shouldn't be used for, and why.", true) +
      "</fieldset>" +
      '<button type="button" class="aist-btn" id="' + f.go + '">Make the JSON</button></div></form>' +
      '<p class="aist-visually-hidden" id="' + f.live + '" role="status"></p>' +
      '<div class="aist-out" id="' + f.out + '"></div>';

    var $ = function (k) { return root.querySelector("#" + (f[k] || k)); };
    var data = null, info = {}, rowIds = {}, readText = null;
    // Field choices from a saved draft, applied by the next read().
    var pendingChoices = null;

    function announce(msg) {
      var live = $("live");
      live.textContent = "";
      requestAnimationFrame(function () { live.textContent = msg; });
    }
    function readMessage(msg, isError) {
      var p = $("readMsg");
      p.textContent = msg;
      p.classList.toggle("aist-field-error", !!isError);
    }
    // Read is the main button until a CSV is read, and again whenever the CSV box changes.
    function syncReadButton() {
      $("read").classList.toggle("secondary", readText !== null && $("csv").value === readText);
    }

    // The choices already made, by field name, so reading the CSV again keeps them.
    function captureChoices() {
      var c = { fields: {}, label: null, idField: null };
      root.querySelectorAll("[data-field]").forEach(function (row) {
        c.fields[row.getAttribute("data-field")] = {
          type: row.querySelector('[data-k="type"]').value,
          desc: row.querySelector('[data-k="desc"]').value
        };
      });
      var lab = root.querySelector('[data-k="label"]'), idf = root.querySelector('[data-k="idfield"]');
      if (lab) { c.label = lab.value; }
      if (idf) { c.idField = idf.value; }
      return c;
    }

    function summarize(vals, numeric) {
      if (numeric) {
        var nums = vals.map(Number);
        return "Numbers from " + Math.min.apply(null, nums) + " to " + Math.max.apply(null, nums);
      }
      var cats = window.AilabCsv.uniq(vals);
      var shown = cats.slice(0, 4).join(", ") + (cats.length > 4 ? ", …" : "");
      return plural(cats.length, "category", "categories") + ": " + shown;
    }

    // Commas are the only separator AI Studio reads.
    function wrongSeparator(textValue) {
      var first = textValue.replace(/^﻿/, "").split(/\r?\n/)[0] || "";
      if (first.indexOf(",") >= 0) { return null; }
      if (first.indexOf("\t") >= 0) { return "tabs"; }
      if (first.indexOf(";") >= 0) { return "semicolons"; }
      return null;
    }

    function markOldFields(isOld) {
      var box = $("fields");
      box.classList.toggle("is-old", isOld && !!box.innerHTML);
      var note = box.querySelector(".aist-old-note");
      if (note) { note.hidden = !isOld; }
    }

    function byLevel(a, b) { return LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]; }

    // Checks that need only the CSV, so Read the CSV can show them before the form is filled in.
    // typeOf(field) and idField say how each field is used: the first guess on read, the form's choices on Make the JSON.
    function csvChecks(typeOf, idField) {
      var head = data.head, checks = [], rowNotes = {};
      function fieldCheck(level, fieldName, textValue) {
        var ids = rowIds[fieldName];
        checks.push({ level: level, field: fieldName, rowId: ids && ids.row, text: textValue });
        (rowNotes[fieldName] = rowNotes[fieldName] || []).push({ level: level, text: textValue.charAt(0).toUpperCase() + textValue.slice(1) });
      }
      var bytes = new Blob([readText]).size;
      var dupes = head.filter(function (h, i) { return head.indexOf(h) !== i; });
      if (data.rows.length < 2) { checks.push({ level: "error", text: "A dataset needs at least 2 records." }); }
      if (bytes >= 5 * 1024 * 1024) { checks.push({ level: "error", text: "The CSV is " + (bytes / 1048576).toFixed(1) + " MB. Datasets must be under 5 MB." }); }
      if (dupes.length) { checks.push({ level: "error", text: "Two fields share a name: " + window.AilabCsv.uniq(dupes).join(", ") + ". Rename one in the CSV." }); }
      if (head.some(function (h) { return h === ""; })) { checks.push({ level: "error", text: "A field has no name in the header." }); }
      var ragged = data.rows.map(function (r, i) { return r.length !== head.length ? i + 1 : 0; }).filter(Boolean);
      if (ragged.length) { checks.push({ level: "error", text: "These records have a different number of cells than the header: " + ragged.slice(0, 10).join(", ") + (ragged.length > 10 ? "…" : "") + ". Records count from 1, under the header." }); }
      window.AilabCsv.uniq(head).forEach(function (h) {
        var d = info[h];
        if (d.blanks) { fieldCheck("error", h, "has " + plural(d.blanks, "blank cell") + ". AI Studio drops any record with an empty cell, so fill every cell in the CSV."); }
        if (typeOf(h) === "numerical" && !d.numeric) { fieldCheck("error", h, "is set to Numerical but has values that aren't numbers."); }
        if (typeOf(h) === "categorical" && d.cats > window.AilabCsv.MAX_OPTIONS && h !== idField) {
          fieldCheck("warn", h, "has " + d.cats + " categories. Over 50, it can't be used to train.");
        }
      });
      if (data.rows.length > 100) { checks.push({ level: "info", text: "The Dataset tab shows only the first 100 of " + data.rows.length + " records." }); }
      return { checks: checks, rowNotes: rowNotes };
    }

    // Each field's own notes, on its row.
    function showRowNotes(rowNotes) {
      Object.keys(rowIds).forEach(function (h) {
        var list = (rowNotes[h] || []).sort(byLevel);
        var ul = document.getElementById(rowIds[h].msg);
        if (ul) {
          ul.innerHTML = list.map(function (c) {
            return '<li class="' + c.level + '"><span class="aist-visually-hidden">' + LEVEL_LABELS[c.level] + ": </span>" + esc(c.text) + "</li>";
          }).join("");
        }
      });
    }

    // Reads the CSV box. Returns false, and greys out the last good fields, when it can't.
    function read() {
      var value = $("csv").value;
      var sep = wrongSeparator(value);
      var next = sep ? null : readCsv(value);
      if (sep || !next || !next.head.length || !next.rows.length) {
        readMessage(sep
          ? "This CSV uses " + sep + " between fields. Save it as comma-separated values (in Google Sheets: File > Download > Comma-separated values) and paste it again."
          : value.trim() ? "This CSV needs a header line and at least one record under it." : "Paste a CSV first, or open a file.", true);
        $("readChecks").innerHTML = "";
        markOldFields(true);
        return false;
      }
      var kept = pendingChoices || captureChoices();
      pendingChoices = null;
      data = next;
      readText = value;
      info = {};
      rowIds = {};
      var head = data.head, n = data.rows.length;
      head.forEach(function (h, i) {
        var vals = data.rows.map(function (r) { return String(r[i] == null ? "" : r[i]).trim(); });
        var filled = vals.filter(function (v) { return v !== ""; });
        var numeric = filled.length > 0 && filled.every(window.AilabCsv.isNum);
        var cats = window.AilabCsv.uniq(filled).length;
        info[h] = { blanks: vals.length - filled.length, cats: cats, numeric: numeric, summary: filled.length ? summarize(filled, numeric) : "No values" };
      });

      var labelPick = kept.label !== null && (kept.label === "" || head.indexOf(kept.label) >= 0) ? kept.label : head[head.length - 1];
      var idGuess = "";
      if (head.length > 1) {
        head.some(function (h) {
          var d = info[h];
          if (h !== labelPick && !d.numeric && d.cats === n && n > 1) { idGuess = h; return true; }
          return false;
        });
      }
      var idPick = kept.idField !== null && (kept.idField === "" || (head.indexOf(kept.idField) >= 0 && kept.idField !== labelPick)) ? kept.idField : idGuess;
      var options = function (pick) {
        return '<option value=""' + (pick === "" ? " selected" : "") + ">None</option>" + head.map(function (h) {
          return '<option value="' + esc(h) + '"' + (h === pick ? " selected" : "") + ">" + esc(h) + "</option>";
        }).join("");
      };
      var labId = nextId("dj-lab"), idId = nextId("dj-idf");
      var typeNow = {};
      var rows = head.map(function (h) {
        var k = kept.fields[h], d = info[h];
        var type = k ? k.type : (d.numeric ? "numerical" : "categorical");
        typeNow[h] = type;
        var rid = nextId("dj-row"), tid = nextId("dj-t"), did = nextId("dj-d"), sid = nextId("dj-s"), mid = nextId("dj-m");
        rowIds[h] = { row: rid, msg: mid };
        return '<div class="aist-fieldrow" id="' + rid + '" data-field="' + esc(h) + '">' +
          '<p class="aist-fieldrow-name"><strong>' + esc(h) + '</strong> <span class="aist-meta" id="' + sid + '">' + esc(d.summary) + "</span></p>" +
          '<div class="aist-fieldrow-body">' +
          '<div class="aist-field"><label for="' + tid + '">Type</label>' +
          '<select id="' + tid + '" data-k="type" aria-describedby="' + sid + " " + mid + '"><option value="categorical"' + (type === "numerical" ? "" : " selected") + '>Categorical</option>' +
          '<option value="numerical"' + (type === "numerical" ? " selected" : "") + ">Numerical</option></select></div>" +
          '<div class="aist-field aist-grow"><label for="' + did + '">Question for students</label>' +
          '<input type="text" id="' + did + '" data-k="desc" value="' + esc(k ? k.desc : "") + '" aria-describedby="' + mid + '"></div>' +
          "</div>" +
          '<ul class="aist-checks aist-row-checks" id="' + mid + '"></ul>' +
          "</div>";
      });

      $("fields").innerHTML = "<fieldset><legend>Fields</legend>" +
        '<p class="aist-old-note aist-field-error" hidden>These fields are from the last CSV that read correctly.</p>' +
        '<p class="aist-hint">Each question shows in the field\'s details in AI Studio. Write it for your students, for example "Does the animal have hair?". A number field can still be categorical.</p>' +
        '<div class="aist-row">' +
        '<div class="aist-field"><label for="' + labId + '">Default label</label>' +
        '<p class="aist-hint" id="' + labId + '-h">What students predict when a level locks the label without naming one.</p>' +
        '<select id="' + labId + '" data-k="label" aria-describedby="' + labId + '-h">' + options(labelPick) + "</select></div>" +
        '<div class="aist-field"><label for="' + idId + '">Default ID</label>' +
        '<p class="aist-hint" id="' + idId + '-h">AI Studio names each record with it in the table and cards, for example the animal\'s name. Pick a field that\'s different in every record.</p>' +
        '<select id="' + idId + '" data-k="idfield" aria-describedby="' + idId + '-h">' + options(idPick) + "</select></div>" +
        "</div>" + rows.join("") + "</fieldset>";
      markOldFields(false);
      syncReadButton();
      $("rest").hidden = false;
      $("restHint").hidden = true;
      // Show the CSV's own problems now, before anyone fills in the form.
      var found = csvChecks(function (h) { return typeNow[h]; }, idPick || null);
      showRowNotes(found.rowNotes);
      var problems = found.checks.filter(function (c) { return c.level === "error"; }).length;
      $("readChecks").innerHTML = checkList(found.checks.sort(byLevel));
      readMessage("Read " + plural(n, "record") + " and " + plural(head.length, "field") + (problems
        ? ". The CSV has " + plural(problems, "problem") + " to fix. Fix " + (problems === 1 ? "it" : "them") + " in the CSV, then read it again."
        : ". Fill in the fields below."), problems > 0);
      saveDraft();
      return true;
    }

    function make() {
      // Always read the box again, so the files match what's on screen.
      if (!read()) {
        $("out").innerHTML = "";
        announce("Fix the CSV first.");
        $("csv").focus();
        return;
      }
      var id = $("id").value.trim(), name = $("name").value.trim();
      var fields = [], typeOf = {};
      root.querySelectorAll("[data-field]").forEach(function (row) {
        var fl = { id: row.getAttribute("data-field"), type: row.querySelector('[data-k="type"]').value, description: row.querySelector('[data-k="desc"]').value.trim() };
        fields.push(fl);
        typeOf[fl.id] = fl.type;
      });
      var labelField = root.querySelector('[data-k="label"]').value || null;
      var idField = root.querySelector('[data-k="idfield"]').value || null;

      // The CSV's own checks, judged with the types and ID chosen in the form, then the form's.
      var found = csvChecks(function (h) { return typeOf[h]; }, idField);
      var checks = found.checks, rowNotes = found.rowNotes;
      if (!id) { checks.push({ level: "error", field: "Dataset id", rowId: f.id, text: "is missing." }); }
      else if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(id)) { checks.push({ level: "error", field: "Dataset id", rowId: f.id, text: "can use only letters, numbers and hyphens. It becomes the file names." }); }
      if (!name) { checks.push({ level: "error", field: "Dataset name", rowId: f.name, text: "is missing." }); }
      if (labelField && labelField === idField) { checks.push({ level: "error", text: "The default label and the default ID can't be the same field." }); }

      var noQuestion = [], notAsked = [];
      fields.forEach(function (fl) {
        if (!fl.description) { noQuestion.push(fl.id); (rowNotes[fl.id] = rowNotes[fl.id] || []).push({ level: "warn", text: "No question yet." }); }
        else if (!/\?$/.test(fl.description)) { notAsked.push(fl.id); (rowNotes[fl.id] = rowNotes[fl.id] || []).push({ level: "info", text: "Write this as a question." }); }
      });
      if (noQuestion.length) {
        checks.push({ level: "warn", text: plural(noQuestion.length, "field") + (noQuestion.length === 1 ? " has" : " have") + " no question yet: " + noQuestion.join(", ") + "." });
      }
      if (notAsked.length) { checks.push({ level: "info", text: "Write these as questions: " + notAsked.join(", ") + "." }); }
      if (labelField && fields.some(function (fl) { return fl.id === labelField && fl.type === "numerical"; })) {
        checks.push({ level: "warn", text: "The default label is numerical, so the tree predicts numbers. Use categorical for most lessons." });
      }
      var blankCard = ["desc", "source", "uses", "misuses"].filter(function (k) { return !$(k).value.trim(); })
        .map(function (k) { return { desc: "Description", source: "Source", uses: "Potential uses", misuses: "Potential misuses" }[k]; });
      if (blankCard.length) { checks.push({ level: "warn", text: "About this data is missing: " + blankCard.join(", ") + ". Students read this." }); }

      showRowNotes(rowNotes);
      checks.sort(byLevel);
      var errors = checks.filter(function (c) { return c.level === "error"; }).length;
      var others = checks.length - errors;
      var summary = errors
        ? plural(errors, "problem") + " to fix" + (others ? ", " + plural(others, "suggestion") : "") + "."
        : "Ready to send" + (others ? ", with " + plural(others, "suggestion") : "") + ".";
      // An empty About this data doesn't block the files, but it shouldn't look finished either.
      var aboutEmpty = !errors && ["desc", "source", "updated", "by", "uses", "misuses"].every(function (k) { return !$(k).value.trim(); });
      var note = errors ? " The files appear when nothing blocks them."
        : aboutEmpty ? " About this data is empty, so students will see no description of this dataset. Fill it in before you send the files."
        : others ? " Suggestions don't block the files, but fixing them makes the dataset better for students." : "";

      var html = '<h2 class="aist-h" tabindex="-1">Checks</h2>' +
        '<p class="aist-banner ' + (errors ? "error" : aboutEmpty ? "warn" : "ok") + '"><strong>' + esc(summary) + "</strong>" + note + "</p>" +
        checkList(checks);
      if (errors) {
        html += "<p>Fix the problems above, then click <strong>Make the JSON</strong> again.</p>";
      } else {
        var card = {};
        if ($("desc").value.trim()) { card.description = $("desc").value.trim(); }
        if ($("source").value.trim()) { card.source = $("source").value.trim(); }
        if ($("updated").value.trim()) { card.lastUpdated = $("updated").value.trim(); }
        var ctx = {};
        if ($("by").value.trim()) { ctx.createdBy = $("by").value.trim(); }
        if ($("uses").value.trim()) { ctx.potentialUses = $("uses").value.trim(); }
        if ($("misuses").value.trim()) { ctx.potentialMisuses = $("misuses").value.trim(); }
        if (Object.keys(ctx).length) { card.context = ctx; }
        var meta = { name: id, card: card };
        if (labelField) { meta.defaultLabelColumn = labelField; }
        if (idField) { meta.defaultIdColumn = idField; }
        meta.fields = fields.map(function (fl) {
          var o = { id: fl.id, type: fl.type };
          if (fl.description) { o.description = fl.description; }
          return o;
        });
        var manifest = { id: id, name: name, path: "datasets/" + id + ".csv", metadataPath: "datasets/" + id + ".json" };
        if ($("image").checked) { manifest.imagePath = "datasets/" + id + ".jpg"; }
        manifest.rowCount = data.rows.length;
        var csvId = nextId("dj-csvout"), jsonId = nextId("dj-json"), entryId = nextId("dj-entry");
        html += '<h2 class="aist-h">Send these to the engineer</h2>' +
          '<ol class="aist-send">' +
          '<li><p><strong>' + esc(id) + '.csv</strong>, the records as pasted.</p><div class="aist-code-head">' + downloadButton(csvId, id + ".csv", "text/csv") + "</div>" +
          '<pre hidden><code id="' + csvId + '">' + esc($("csv").value.replace(/\r\n/g, "\n")) + "</code></pre></li>" +
          '<li><p><strong>' + esc(id) + '.json</strong>, the description of the dataset.</p><div class="aist-code-head">' + copyButton(jsonId) + downloadButton(jsonId, id + ".json", "application/json") + "</div>" +
          '<pre><code id="' + jsonId + '">' + esc(JSON.stringify(meta, null, 2)) + "</code></pre></li>" +
          '<li><p><strong>The dataset list entry</strong>, which adds it to the Dataset list. Paste it into your message to the engineer.</p><div class="aist-code-head">' + copyButton(entryId) + "</div>" +
          '<pre><code id="' + entryId + '">' + esc(JSON.stringify(manifest, null, 2)) + "</code></pre></li>" +
          "</ol>" +
          ($("image").checked ? "<p>Also send the tile picture as <code>" + esc(id) + ".jpg</code>.</p>" : "");
      }
      var out = $("out");
      out.innerHTML = html;
      announce(summary + (aboutEmpty ? " About this data is empty." : ""));
      var h = out.querySelector("h2");
      h.focus({ preventScroll: true });
      h.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
    }

    $("file").addEventListener("change", function () {
      var file = $("file").files && $("file").files[0];
      if (!file) { return; }
      file.text().then(function (t) {
        $("csv").value = t;
        if (!$("id").value.trim()) { $("id").value = idFromFileName(file.name); }
        read();
      });
    });
    // Field links in the checks (under Read the CSV and in the results) jump to the field's row or box.
    // Handled here, before the theme's own link handling.
    root.addEventListener("click", function (event) {
      var jump = event.target.closest("[data-aist-jump]");
      if (!jump) { return; }
      event.preventDefault();
      event.stopPropagation();
      var row = document.getElementById(jump.getAttribute("data-aist-jump"));
      if (!row) { return; }
      row.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
      var control = row.matches("input, select, textarea") ? row : row.querySelector("input, select");
      if (control) { control.focus({ preventScroll: true }); }
    });
    /* Entries stay in this browser (localStorage) until Clear everything, so a reload or a
       closed tab doesn't lose them. Storage can be blocked; the form works the same without it. */
    var DRAFT_KEY = "aist-json-maker-draft-v1";
    var TEXT_KEYS = ["csv", "id", "name", "desc", "source", "updated", "by", "uses", "misuses"];
    var saveTimer = null, undoSnap = null;
    function snapshot() {
      var s = { choices: captureChoices(), image: $("image").checked };
      TEXT_KEYS.forEach(function (k) { s[k] = $(k).value; });
      return s;
    }
    function isBlank(s) {
      return !s.image && TEXT_KEYS.every(function (k) { return !String(s[k] || "").trim(); });
    }
    function saveDraft() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        var s = snapshot();
        try {
          if (isBlank(s)) { localStorage.removeItem(DRAFT_KEY); return; }
          try { localStorage.setItem(DRAFT_KEY, JSON.stringify(s)); }
          catch (tooBig) { s.csv = ""; localStorage.setItem(DRAFT_KEY, JSON.stringify(s)); }
        } catch (blocked) { /* no storage: nothing to keep */ }
      }, 300);
    }
    // Puts saved entries back; a saved CSV is read again so its fields and choices return too.
    function restore(s) {
      TEXT_KEYS.forEach(function (k) { $(k).value = s[k] || ""; });
      $("image").checked = !!s.image;
      if (String(s.csv || "").trim()) {
        pendingChoices = s.choices || null;
        return read();
      }
      syncReadButton();
      return false;
    }
    function clearAll() {
      var s = snapshot();
      if (isBlank(s)) { $("csv").focus(); return; }
      undoSnap = s;
      TEXT_KEYS.forEach(function (k) { $(k).value = ""; });
      $("image").checked = false;
      $("file").value = "";
      data = null; info = {}; rowIds = {}; readText = null;
      $("fields").innerHTML = "";
      $("out").innerHTML = "";
      $("rest").hidden = true;
      $("restHint").hidden = false;
      syncReadButton();
      try { localStorage.removeItem(DRAFT_KEY); } catch (blocked) { /* nothing stored */ }
      readMessage("Cleared everything.", false);
      $("readChecks").innerHTML = '<button type="button" class="aist-btn secondary" data-aist-undo>Undo</button>';
    }
    root.addEventListener("click", function (event) {
      if (!event.target.closest("[data-aist-undo]") || !undoSnap) { return; }
      var s = undoSnap;
      undoSnap = null;
      $("readChecks").innerHTML = "";
      if (!restore(s)) { readMessage("Your entries are back.", false); }
      saveDraft();
    });
    // Typing after a clear means the clear was meant: the Undo button goes away.
    root.addEventListener("input", function () {
      if (undoSnap) { undoSnap = null; $("readChecks").innerHTML = ""; readMessage("", false); }
      saveDraft();
    });
    root.addEventListener("change", saveDraft);

    $("csv").addEventListener("input", syncReadButton);
    $("read").addEventListener("click", read);
    $("clear").addEventListener("click", clearAll);
    $("go").addEventListener("click", make);

    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (blocked) { saved = null; }
    if (saved && !isBlank(saved)) {
      if (restore(saved)) {
        readMessage("Your last entries are back. " + $("readMsg").textContent, $("readMsg").classList.contains("aist-field-error"));
      } else {
        readMessage("Your last entries are back. Read the CSV to see the rest of the form.", false);
      }
    }
    // Enter in a text box doesn't make the files halfway through the form.
    root.querySelector("form").addEventListener("submit", function (event) { event.preventDefault(); });
  }

  /* ---------- Start ---------- */

  function init() {
    if (!window.AilabCsv) { return; }
    var root = document.querySelector('[data-aist-tool="dataset-json-maker"]');
    if (root && !root.hasAttribute("data-ready")) {
      root.setAttribute("data-ready", "");
      initJson(root);
    }
  }
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
