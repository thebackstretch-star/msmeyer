/*
 * Today's calendar entry
 * ----------------------
 * Turns a calendar card into a small "Today" box that shows only today's
 * entry from the class's published Google Sheet. The button below it opens
 * the full calendar.
 *
 * It reads the same sheet the full calendar shows (every tab, one month per
 * tab), so editing the sheet is all it takes to change what appears here. It switches to the next day's
 * entry on its own at midnight, in the visitor's own time zone.
 *
 * Each tab is expected to look like a month grid: a title row that names the
 * month (e.g. "December Schedule"), a row of weekday names, then for each
 * week a row of day numbers followed by the rows of entries for those days.
 *
 * Markup (the iframe is the sheet's "Publish to web" embed):
 *   <section class="card calendar" data-today-calendar>
 *     <h2>Calendar</h2>
 *     <iframe ...full calendar...></iframe>
 *   </section>
 */
(function () {
  "use strict";

  var MONTHS = ["january", "february", "march", "april", "may", "june", "july",
    "august", "september", "october", "november", "december"];
  var REFRESH_AFTER_MS = 30 * 60 * 1000; // re-read the sheet if older than this

  // ---------- CSV ----------
  function parseCSV(text) {
    var rows = [], row = [], cell = "", inQuotes = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; } else { inQuotes = false; }
        } else { cell += c; }
      } else if (c === '"') { inQuotes = true; }
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else { cell += c; }
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function dateKey(y, m, d) { return y + "-" + (m + 1) + "-" + d; }

  // A "day numbers" row has several day cells.
  function isDayRow(row) {
    var n = 0;
    for (var i = 0; i < row.length; i++) if (dayCell(row[i])) n++;
    return n >= 3;
  }

  // Find the month the sheet is about, from its title (e.g. "December Schedule").
  function findMonth(rows) {
    for (var r = 0; r < rows.length; r++) {
      if (isDayRow(rows[r])) break;
      for (var c = 0; c < rows[r].length; c++) {
        var cell = rows[r][c].toLowerCase();
        for (var m = 0; m < 12; m++) {
          if (new RegExp("\\b" + MONTHS[m] + "\\b").test(cell)) {
            var year = (cell.match(/\b(20\d\d)\b/) || [])[1];
            return { month: m, year: year ? +year : null };
          }
        }
      }
    }
    return null;
  }

  // A day cell is a plain day number ("9"), or an exact date ("@2026-12-9")
  // when the sheet stores real dates.
  function dayCell(cell) {
    var t = (cell || "").trim(), m;
    if ((m = /^@(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))) return { y: +m[1], m: +m[2] - 1, d: +m[3] };
    if (/^\d{1,2}$/.test(t) && +t >= 1 && +t <= 31) return { d: +t };
    return null;
  }

  // Turn one month grid into its entries:
  //   own:   days of the sheet's own month { "2026-12-9": ["Kahoot", ...] }
  //   spill: days from the month before/after shown in the first/last week
  function buildEntries(rows, today) {
    var found = findMonth(rows);
    var out = { own: {}, spill: {} };
    if (!found) return out;

    var month = found.month, year = found.year;
    if (year === null) {
      // Pick the year that puts this month closest to today
      // (so a December sheet read on January 2 means last December).
      year = today.getFullYear();
      var diff = month - today.getMonth();
      if (diff > 6) year--; else if (diff < -6) year++;
    }
    out.month = year + "-" + (month + 1);

    // Which month a day number belongs to: a grid that opens with a high
    // number (like 29) starts in last month; after that, each "1" moves on
    // to the next month.
    var offset = 0, seenAnyDay = false;
    var columns = null; // [{ col, key, own }] for the current week

    rows.forEach(function (row) {
      if (isDayRow(row)) {
        columns = [];
        row.forEach(function (cell, col) {
          var c = dayCell(cell);
          if (!c) return;
          var dt;
          if (c.y !== undefined) dt = new Date(c.y, c.m, c.d);
          else {
            if (!seenAnyDay) offset = c.d > 7 ? -1 : 0;
            else if (c.d === 1) offset++;
            seenAnyDay = true;
            dt = new Date(year, month + offset, c.d);
          }
          var own = dt.getMonth() === new Date(year, month, 1).getMonth();
          columns.push({ col: col, own: own,
            key: dateKey(dt.getFullYear(), dt.getMonth(), dt.getDate()) });
        });
        return;
      }
      if (!columns) return;
      columns.forEach(function (c) {
        var text = (row[c.col] || "").trim();
        if (!text) return;
        var bucket = c.own ? out.own : out.spill;
        (bucket[c.key] = bucket[c.key] || []).push(text);
      });
    });
    return out;
  }

  // Combine every month tab. A day's own month tab wins over another
  // tab's spill-over copy of the same day.
  function mergeSheets(sheets, today) {
    var own = {}, spill = {}, months = {}, k;
    sheets.forEach(function (rows) {
      var e = buildEntries(rows, today);
      if (e.month) months[e.month] = true;
      for (k in e.own) own[k] = (own[k] || []).concat(e.own[k]);
      for (k in e.spill) if (!spill[k]) spill[k] = e.spill[k];
    });
    for (k in spill) if (!own[k]) own[k] = spill[k];
    // Remember which months the sheet covers, to tell "nothing planned"
    // apart from "that month isn't in the sheet".
    Object.defineProperty(own, "months", { value: months });
    return own;
  }

  // Use the first tab for its months, and other tabs for the rest.
  function combine(main, extra) {
    if (!main) return extra;
    if (!extra) return main;
    var out = {}, months = {}, k;
    function monthOf(key) { return key.split("-").slice(0, 2).join("-"); }
    for (k in extra) if (!main.months[monthOf(k)]) out[k] = extra[k];
    for (k in main) out[k] = main[k];
    for (k in extra.months) months[k] = true;
    for (k in main.months) months[k] = true;
    Object.defineProperty(out, "months", { value: months });
    return out;
  }

  // ---------- Reading every tab of the sheet (.xlsx download) ----------
  // The CSV download only holds the first tab, so we read the whole
  // workbook. An .xlsx file is a zip of XML files.
  function unzip(buf) {
    var v = new DataView(buf), files = {}, i;
    for (i = buf.byteLength - 22; i >= 0; i--) if (v.getUint32(i, true) === 0x06054b50) break;
    if (i < 0) throw new Error("not a zip");
    var count = v.getUint16(i + 10, true), p = v.getUint32(i + 16, true);
    var dec = new TextDecoder();
    for (var n = 0; n < count; n++) {
      var method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true);
      var nameLen = v.getUint16(p + 28, true), extraLen = v.getUint16(p + 30, true);
      var commentLen = v.getUint16(p + 32, true), local = v.getUint32(p + 42, true);
      var name = dec.decode(new Uint8Array(buf, p + 46, nameLen));
      var start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
      files[name] = { method: method, data: new Uint8Array(buf, start, size) };
      p += 46 + nameLen + extraLen + commentLen;
    }
    return files;
  }

  function readFile(files, name) {
    var f = files[name];
    if (!f) return Promise.resolve(null);
    if (f.method === 0) return Promise.resolve(new TextDecoder().decode(f.data));
    var stream = new Blob([f.data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Response(stream).text();
  }

  function xml(text) { return new DOMParser().parseFromString(text, "application/xml"); }
  function byTag(node, tag) { return Array.prototype.slice.call(node.getElementsByTagNameNS("*", tag)); }
  function textOf(node) { return byTag(node, "t").map(function (t) { return t.textContent; }).join(""); }

  function colIndex(ref) {
    var letters = /^[A-Z]+/.exec(ref)[0], n = 0;
    for (var i = 0; i < letters.length; i++) n = n * 26 + letters.charCodeAt(i) - 64;
    return n - 1;
  }

  function sheetRows(doc, strings) {
    var rows = [];
    byTag(doc, "row").forEach(function (r) {
      var row = [];
      byTag(r, "c").forEach(function (c) {
        var type = c.getAttribute("t"), vEl = byTag(c, "v")[0], val = "";
        if (type === "s") val = vEl ? strings[+vEl.textContent] || "" : "";
        else if (type === "inlineStr") val = textOf(c);
        else if (vEl) {
          val = vEl.textContent;
          var num = +val;
          if (type !== "str" && type !== "b" && num > 30000 && num < 80000) {
            // A real date stored in the cell and shown as just the day:
            // keep only the day, as the sheet displays it (its year and
            // month may be left over from a template).
            val = String(new Date(Date.UTC(1899, 11, 30) + Math.floor(num) * 86400000).getUTCDate());
          }
        }
        row[colIndex(c.getAttribute("r"))] = val;
      });
      for (var i = 0; i < row.length; i++) if (row[i] === undefined) row[i] = "";
      rows[+r.getAttribute("r") - 1] = row;
    });
    for (var i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = [];
    return rows;
  }

  function readWorkbook(buf) {
    var files = unzip(buf);
    return Promise.all([
      readFile(files, "xl/workbook.xml"),
      readFile(files, "xl/_rels/workbook.xml.rels"),
      readFile(files, "xl/sharedStrings.xml")
    ]).then(function (r) {
      var rels = {};
      byTag(xml(r[1]), "Relationship").forEach(function (el) {
        var t = el.getAttribute("Target").replace(/^\//, "");
        rels[el.getAttribute("Id")] = t.indexOf("xl/") === 0 ? t : "xl/" + t;
      });
      var strings = r[2] ? byTag(xml(r[2]), "si").map(textOf) : [];
      var paths = byTag(xml(r[0]), "sheet").map(function (el) {
        return rels[el.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") ||
                    el.getAttribute("r:id")];
      });
      return Promise.all(paths.map(function (p) { return readFile(files, p); })).then(function (docs) {
        return docs.filter(Boolean).map(function (d) { return sheetRows(xml(d), strings); });
      });
    });
  }

  // ---------- Dates ----------
  function startOfToday() {
    var n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }

  function msUntilMidnight() {
    var n = new Date();
    var next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 1);
    return next - n;
  }

  // ---------- Widget ----------
  function setup(section) {
    var iframe = section.querySelector("iframe");
    var pubUrl = (iframe && iframe.getAttribute("src")) || "";
    var heading = section.querySelector("h2");
    if (!iframe || !/\/pubhtml/.test(pubUrl)) return;
    var base = pubUrl.replace(/\/pubhtml.*$/, "/pub?output=");

    // Keep the full calendar ready but hidden, and don't load it until needed.
    var fullSrc = iframe.getAttribute("src");
    iframe.removeAttribute("src");
    var full = document.createElement("div");
    full.className = "calendar-full";
    full.hidden = true;
    iframe.parentNode.insertBefore(full, iframe);
    full.appendChild(iframe);

    var today = document.createElement("div");
    today.className = "today-entry";
    today.innerHTML =
      '<p class="today-date"></p>' +
      '<ul class="today-items"></ul>';
    section.insertBefore(today, full);

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "calendar-toggle";
    // Arrows on either side of the button step to the day before / after.
    var nav = document.createElement("div");
    nav.className = "today-nav";
    function arrow(label, symbol, step) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "today-arrow";
      b.setAttribute("aria-label", label);
      b.textContent = symbol;
      b.addEventListener("click", function () { dayOffset += step; render(); });
      return b;
    }
    var prevBtn = arrow("Previous day", "\u2039", -1), nextBtn = arrow("Next day", "\u203A", 1);
    nav.appendChild(prevBtn);
    nav.appendChild(toggle);
    nav.appendChild(nextBtn);
    section.appendChild(nav);

    var dateEl = today.querySelector(".today-date");
    var listEl = today.querySelector(".today-items");

    var entries = null, loadedAt = 0, shownDay = null, timer = null, loadFailed = false;
    var dayOffset = 0; // 0 = today, -1 = yesterday, 1 = tomorrow, ...

    function render() {
      var t = startOfToday();
      shownDay = t.getTime();
      var d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + dayOffset);
      var isToday = dayOffset === 0;
      if (heading && !section.classList.contains("is-open")) heading.textContent = isToday ? "Today" : "Calendar";
      dateEl.textContent = d.toLocaleDateString(undefined,
        { weekday: "long", month: "long", day: "numeric" });
      listEl.innerHTML = "";
      var items = entries && entries[dateKey(d.getFullYear(), d.getMonth(), d.getDate())];
      var msg = null;
      var dayWord = isToday ? "today" : "this day";
      if (!entries) msg = loadFailed ? "Couldn't load the calendar. Use the button below to see the full calendar." : "Loading…";
      else if (!items || !items.length) {
        var wd = d.getDay();
        if (wd === 0 || wd === 6) msg = isToday ? "No class today. Enjoy the weekend!" : "No class on weekends.";
        else if (!entries.months[d.getFullYear() + "-" + (d.getMonth() + 1)]) msg = "This month isn't on the calendar yet. Use the button below to see the full calendar.";
        else msg = "Nothing on the calendar for " + dayWord + ".";
      }
      if (msg) {
        var li = document.createElement("li");
        li.className = "placeholder";
        li.textContent = msg;
        listEl.appendChild(li);
      } else {
        items.forEach(function (t) {
          var li = document.createElement("li");
          li.textContent = t;
          listEl.appendChild(li);
        });
      }
    }

    function load() {
      loadedAt = Date.now();
      function get(type, how) {
        return fetch(base + type, { cache: "no-store" })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r[how](); });
      }
      var today = startOfToday();
      // The first tab (as the sheet shows it) is the main source. Other
      // tabs come from the whole-workbook download when the browser is
      // allowed to read it; they only fill in months the first tab lacks.
      var first = get("csv", "text").then(function (t) { return mergeSheets([parseCSV(t)], today); });
      var others = (window.DecompressionStream
        ? get("xlsx", "arrayBuffer").then(readWorkbook).then(function (sh) { return mergeSheets(sh, today); })
        : Promise.reject(new Error("no unzip")))
        .catch(function () { return null; });
      return Promise.all([first.catch(function () { return null; }), others])
        .then(function (r) {
          var main = r[0], extra = r[1];
          if (!main && !extra) throw new Error("no calendar");
          entries = combine(main, extra);
          loadFailed = false;
        })
        .catch(function () { if (!entries) loadFailed = true; })
        .then(render);
    }

    // Switch to the new day at midnight, even if the page is left open.
    function scheduleMidnight() {
      clearTimeout(timer);
      timer = setTimeout(function () { dayOffset = 0; load(); scheduleMidnight(); }, msUntilMidnight());
    }

    // Timers can pause while a laptop sleeps or a phone locks, so also
    // check the date whenever the page comes back into view.
    function recheck() {
      if (document.hidden) return;
      if (startOfToday().getTime() !== shownDay) dayOffset = 0; // a new day: back to today
      if (startOfToday().getTime() !== shownDay || Date.now() - loadedAt > REFRESH_AFTER_MS) {
        load();
      }
      scheduleMidnight();
    }
    document.addEventListener("visibilitychange", recheck);
    window.addEventListener("focus", recheck);
    window.addEventListener("pageshow", recheck);

    // ---------- Open / close the full calendar ----------
    function setOpen(open) {
      if (open && !iframe.getAttribute("src")) iframe.setAttribute("src", fullSrc);
      full.hidden = !open;
      today.hidden = open;
      section.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Show today only" : "Show full calendar";
      prevBtn.hidden = nextBtn.hidden = open;
      if (open) { if (heading) heading.textContent = "Calendar"; }
      else { dayOffset = 0; render(); }
    }

    toggle.addEventListener("click", function () { setOpen(full.hidden); });

    setOpen(false);
    load();
    scheduleMidnight();
  }

  function init() {
    var nodes = document.querySelectorAll("[data-today-calendar]");
    for (var i = 0; i < nodes.length; i++) setup(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // Exposed for testing.
  window.TodayCalendar = { parseCSV: parseCSV, buildEntries: buildEntries,
    mergeSheets: mergeSheets, readWorkbook: readWorkbook };
})();
