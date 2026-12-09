/*
 * Today's calendar entry
 * ----------------------
 * Turns a calendar card into a small "Today" box that shows only today's
 * entry from the class's published Google Sheet. Double-click (or double-tap
 * on a phone) the box, or press its button, to open the full calendar.
 *
 * It reads the same sheet the full calendar shows, so editing the sheet is
 * all it takes to change what appears here. It switches to the next day's
 * entry on its own at midnight, in the visitor's own time zone.
 *
 * The sheet is expected to look like a month grid: a title row that names the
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

  // A "day numbers" row has several cells that are plain numbers 1-31.
  function isDayRow(row) {
    var n = 0;
    for (var i = 0; i < row.length; i++) {
      if (/^\s*\d{1,2}\s*$/.test(row[i]) && +row[i] >= 1 && +row[i] <= 31) n++;
    }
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

  // Turn the month grid into { "2026-12-9": ["Kahoot", "CSP Midterm Review"], ... }
  function buildEntries(rows, today) {
    var found = findMonth(rows);
    var entries = {};
    if (!found) return entries;

    var month = found.month, year = found.year;
    if (year === null) {
      // Pick the year that puts this month closest to today
      // (so a December sheet read on January 2 means last December).
      year = today.getFullYear();
      var diff = month - today.getMonth();
      if (diff > 6) year--; else if (diff < -6) year++;
    }

    // Which month a day number belongs to: numbers before the first "1"
    // are last month, after the second "1" are next month.
    var offset = -1, seenAnyDay = false;
    var columns = null; // [{ col, key }] for the current week

    rows.forEach(function (row) {
      if (isDayRow(row)) {
        columns = [];
        row.forEach(function (cell, col) {
          if (!/^\s*\d{1,2}\s*$/.test(cell)) return;
          var d = +cell;
          if (d === 1 && (seenAnyDay || offset === -1)) offset++;
          seenAnyDay = true;
          var dt = new Date(year, month + offset, d);
          columns.push({ col: col, key: dateKey(dt.getFullYear(), dt.getMonth(), d) });
        });
        return;
      }
      if (!columns) return;
      columns.forEach(function (c) {
        var text = (row[c.col] || "").trim();
        if (text) (entries[c.key] = entries[c.key] || []).push(text);
      });
    });
    return entries;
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
    var csvUrl = pubUrl.replace(/\/pubhtml.*$/, "/pub?output=csv");

    // Keep the full calendar ready but hidden, and don't load it until needed.
    var fullSrc = iframe.getAttribute("src");
    iframe.removeAttribute("src");
    var full = document.createElement("div");
    full.className = "calendar-full";
    full.hidden = true;
    iframe.parentNode.insertBefore(full, iframe);
    full.appendChild(iframe);

    var touch = window.matchMedia && window.matchMedia("(hover: none)").matches;

    var today = document.createElement("div");
    today.className = "today-entry";
    today.setAttribute("role", "button");
    today.setAttribute("tabindex", "0");
    today.setAttribute("aria-expanded", "false");
    today.title = (touch ? "Double-tap" : "Double-click") + " to see the full calendar";
    today.innerHTML =
      '<p class="today-date"></p>' +
      '<ul class="today-items"></ul>' +
      '<p class="today-hint">' + (touch ? "Double-tap" : "Double-click") +
      " for the full calendar</p>";
    section.insertBefore(today, full);

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "calendar-toggle";
    section.appendChild(toggle);

    var dateEl = today.querySelector(".today-date");
    var listEl = today.querySelector(".today-items");

    var entries = null, loadedAt = 0, shownDay = null, timer = null, loadFailed = false;

    function render() {
      var d = startOfToday();
      shownDay = d.getTime();
      dateEl.textContent = d.toLocaleDateString(undefined,
        { weekday: "long", month: "long", day: "numeric" });
      listEl.innerHTML = "";
      var items = entries && entries[dateKey(d.getFullYear(), d.getMonth(), d.getDate())];
      var msg = null;
      if (!entries) msg = loadFailed ? "Couldn't load today's plan. Use the button below to see the full calendar." : "Loading…";
      else if (!items || !items.length) {
        var wd = d.getDay();
        msg = (wd === 0 || wd === 6) ? "No class today. Enjoy the weekend!" : "Nothing on the calendar for today.";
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
      return fetch(csvUrl, { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (text) {
          entries = buildEntries(parseCSV(text), startOfToday());
          loadFailed = false;
        })
        .catch(function () { if (!entries) loadFailed = true; })
        .then(render);
    }

    // Switch to the new day at midnight, even if the page is left open.
    function scheduleMidnight() {
      clearTimeout(timer);
      timer = setTimeout(function () { load(); scheduleMidnight(); }, msUntilMidnight());
    }

    // Timers can pause while a laptop sleeps or a phone locks, so also
    // check the date whenever the page comes back into view.
    function recheck() {
      if (document.hidden) return;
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
      today.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Show today only" : "Show full calendar";
      if (heading) heading.textContent = open ? "Calendar" : "Today";
    }

    today.addEventListener("dblclick", function (e) { e.preventDefault(); setOpen(true); });
    today.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(true); }
    });
    // Phones don't always send a double-click, so watch for two quick taps.
    var lastTap = 0;
    today.addEventListener("touchend", function (e) {
      var now = Date.now();
      if (now - lastTap < 400) { e.preventDefault(); lastTap = 0; setOpen(true); }
      else lastTap = now;
    });
    toggle.addEventListener("click", function () { setOpen(full.hidden); });

    setOpen(false);
    render();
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
  window.TodayCalendar = { parseCSV: parseCSV, buildEntries: buildEntries };
})();
