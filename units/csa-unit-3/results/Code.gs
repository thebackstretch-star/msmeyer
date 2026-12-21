/**
 * U3 Results receiver (Google Apps Script).
 * Paste this into the U3 Results 27 sheet: Extensions > Apps Script.
 * Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * Copy the web app URL into units/csa-unit-3/results/results.js on the class site.
 */
var ACTIVITIES = [
  "Checkpoint Practice 1",
  "Checkpoint Practice 2",
  "Quiz 1",
  "Quiz 2",
  "PA 1 Shape Factory",
  "PA 2 Number Magician"
];

function doGet() {
  return ContentService.createTextOutput("U3 results receiver is running.");
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var activity = String(d.activity || "");
    if (ACTIVITIES.indexOf(activity) < 0) return reply({ ok: false, error: "Unknown activity" });
    var name = clean(d.name, 80).replace(/\s+/g, " ").trim() || "(no name)";
    var score = Number(d.score) || 0, max = Number(d.max) || 0;
    var when = new Date();
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    var all = ss.getSheetByName("All results");
    var r = all.getLastRow() + 1;
    all.getRange(r, 1, 1, 5).setValues([[when, name, activity, score, max]]);
    all.getRange(r, 6).setFormula("=IF(E" + r + "=0,\"\",D" + r + "/E" + r + ")");

    var tab = ss.getSheetByName(activity);
    var t = tab.getLastRow() + 1;
    tab.getRange(t, 1, 1, 4).setValues([[when, name, score, max]]);
    tab.getRange(t, 5).setFormula("=IF(D" + t + "=0,\"\",C" + t + "/D" + t + ")");
    tab.getRange(t, 6, 1, 2).setValues([[clean(d.breakdown, 5000), clean(d.details, 45000)]]);

    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* Plain text only: a leading = + - @ would make Sheets treat it as a formula. */
function clean(v, n) {
  var s = String(v == null ? "" : v).slice(0, n);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
