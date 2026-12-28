// The script inside the Google Sheet that receives event registrations from inkpixelstudios.com
// (src/lib/registrations/store.ts sends them). It isn't run by the website: paste it into the sheet.
//
// Setup, once (about 5 minutes):
// 1. Upload scripts/event-registrations-template.xlsx (the Ink Pixel design) to Google Drive, open it,
//    and choose File → Save as Google Sheets: scripts only work in that new copy. In it, open
//    Extensions → Apps Script, delete what's there, paste this whole file, and save.
//    (An empty Google Sheet works too: a plain Registrations tab is made in it.)
// 2. Choose "setup" in the menu at the top and press Run. Allow access when Google asks (your own
//    script: Advanced → Go to … (unsafe) → Allow). The Execution log then shows a line
//    EVENT_SHEET_SECRET=…: copy it.
// 3. Deploy → New deployment → type "Web app". Execute as: Me. Who has access: Anyone. Deploy, and
//    copy the Web app URL (it ends in /exec).
// 4. On the server (cPanel → Setup Node.js App → Environment variables) add EVENT_SHEET_URL (that
//    address) and EVENT_SHEET_SECRET, then restart the app.
//
// "Anyone" only means the website can reach the script without signing in: without the secret it
// refuses, and it can only add rows, never show them. The sheet itself stays private to you.
// Keep columns A to G in this order and the header row in place. You can sort, filter, and colour,
// use Status and Notes, and add your own columns after them: the script only writes A to G of new rows.

var TAB = "Registrations";
var HEADERS = ["Reg. no.", "Date & time", "Name", "Phone", "Email", "Family members", "Came from"];

function setup() {
  var properties = PropertiesService.getScriptProperties();
  var secret = properties.getProperty("SECRET");
  if (!secret) {
    secret = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
    properties.setProperty("SECRET", secret);
  }
  SpreadsheetApp.getActiveSpreadsheet().setSpreadsheetTimeZone("Asia/Karachi");
  getTab();
  Logger.log("EVENT_SHEET_SECRET=" + secret);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!secret) return reply({ ok: false, error: "run setup first" });
    if (body.secret !== secret) return reply({ ok: false, error: "wrong secret" });

    // One request at a time, so two never write to the same row.
    lock.waitLock(20000);
    var tab = getTab();
    var first = headerRow(tab) + 1;
    var refs = tab.getRange(first, 1, Math.max(1, tab.getMaxRows() - first + 1), 1).getValues();
    var known = {};
    var next = first;
    refs.forEach(function (row, index) {
      if (!row[0]) return;
      known[row[0]] = true;
      next = first + index + 1;
    });
    var rows = body.rows
      .filter(function (row) {
        return !known[row.ref];
      })
      .map(function (row) {
        return [asText(row.ref), new Date(row.time), asText(row.name), asText(row.phone), asText(row.email), row.people, asText(row.source)];
      });
    if (rows.length) {
      var missing = next + rows.length - 1 - tab.getMaxRows();
      if (missing > 0) tab.insertRowsAfter(tab.getMaxRows(), missing + 100);
      tab.getRange(next, 1, rows.length, HEADERS.length).setValues(rows);
      tab.getRange(next, 2, rows.length, 1).setNumberFormat("d mmm yyyy, h:mm am/pm");
      SpreadsheetApp.flush();
    }
    return reply({ ok: true, added: rows.length });
  } catch (error) {
    return reply({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

// The apostrophe (not shown in the sheet) keeps a value as text: phone numbers keep their first 0,
// and nothing a visitor types can run as a formula.
function asText(value) {
  return value ? "'" + value : "";
}

// The row with the column titles: 5 in the Ink Pixel template (under its banner), 1 in a plain tab.
function headerRow(tab) {
  var top = tab.getRange(1, 1, Math.min(20, tab.getMaxRows()), 1).getValues();
  for (var i = 0; i < top.length; i++) if (top[i][0] === HEADERS[0]) return i + 1;
  throw new Error('The "' + HEADERS[0] + '" column title is missing from the ' + TAB + " tab");
}

function getTab() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var tab = book.getSheetByName(TAB);
  if (!tab) {
    tab = book.insertSheet(TAB, 0);
    tab.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold").setBackground("#151936").setFontColor("#ffffff");
    tab.setFrozenRows(1);
    [110, 170, 200, 140, 220, 130, 200].forEach(function (width, index) {
      tab.setColumnWidth(index + 1, width);
    });
  }
  return tab;
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
