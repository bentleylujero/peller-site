/* ==========================================================================
   PELLER — ORDER SHEET (Google Apps Script)
   --------------------------------------------------------------------------
   This is the site's order store. It runs inside a Google Sheet in Peller's
   Google account, not on the website:
     - the site's "Submit order" sends each custom-fit order here, and it is
       added as a row on the "Orders" tab;
     - admin.html asks it for the list of orders and changes an order's
       status. Both need the admin key.

   SETUP (once, about five minutes; the README has the same steps):
     1. Create a new Google Sheet, e.g. "Peller orders".
     2. Extensions -> Apps Script. Delete what is there, paste this whole
        file in, and save.
     3. Project Settings (gear icon) -> Script properties -> Add script
        property. Name: ADMIN_KEY. Value: a long password only the owner
        knows (16+ characters). admin.html asks for it.
     4. Deploy -> New deployment -> type "Web app".
          Execute as:      Me
          Who has access:  Anyone
        Click Deploy, allow access, and copy the "Web app URL".
     5. Paste that URL into content.js as  shop.ordersUrl  and publish the site.
   After changing this code later: Deploy -> Manage deployments -> edit ->
   Version: New version, so the same URL keeps working.

   "Anyone" can send an order (shoppers aren't signed in), but only someone
   with the admin key can read orders or change them.
   ========================================================================== */

const SHEET_NAME = "Orders";
const HEADERS = ["Order", "Placed", "Status", "Jacket", "Price", "Fit", "Unit",
                 "Measurements", "Notes", "Name", "Email"];
const STATUSES = ["New", "In progress", "Done", "Cancelled"];

// The site sends everything as a POST with a JSON body: { action, ... }
function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, error: "Bad request" });
  }
  if (!data || typeof data !== "object") return reply({ ok: false, error: "Bad request" });

  if (data.action === "add") return addOrder(data.order || {});

  if (data.action === "list" || data.action === "status") {
    if (!isAdmin(data.key)) return reply({ ok: false, error: "Wrong admin key" });
    if (data.action === "list") return reply({ ok: true, orders: listOrders() });
    return setStatus(data.number, data.status);
  }
  return reply({ ok: false, error: "Unknown action" });
}

// Opening the web-app link in a browser just says it is running
function doGet() {
  return reply({ ok: true, message: "Peller order sheet is running." });
}

function reply(object) {
  return ContentService.createTextOutput(JSON.stringify(object))
    .setMimeType(ContentService.MimeType.JSON);
}

function isAdmin(key) {
  const real = PropertiesService.getScriptProperties().getProperty("ADMIN_KEY");
  return !!real && typeof key === "string" && key === real;
}

// The Orders tab, created with its header row the first time
function ordersSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Shopper text, trimmed to a sensible length. A leading = + - @ would make
// the sheet treat it as a formula, so it is stored as plain text instead.
function clean(value, max) {
  const text = String(value == null ? "" : value).trim().slice(0, max);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function addOrder(order) {
  const number = String(order.number || "");
  if (!/^PLR-[A-Z0-9]{5}$/.test(number)) return reply({ ok: false, error: "Bad order number" });
  if (!order.jacket || !order.name) return reply({ ok: false, error: "Missing jacket or name" });

  // One line per measurement: "Chest: 40"
  const measurements = (Array.isArray(order.measurements) ? order.measurements : [])
    .slice(0, 20)
    .map(function (m) {
      const label = String((m && m.label) || "").replace(/[:\n]/g, " ").trim().slice(0, 40);
      const value = String((m && m.value) || "").replace(/[^0-9.]/g, "").slice(0, 8);
      return label && value ? label + ": " + value : "";
    })
    .filter(String)
    .join("\n");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);   // two orders at once each get their own row
  try {
    ordersSheet().appendRow([
      number,
      new Date(),
      "New",
      clean(order.jacket, 80),
      typeof order.price === "number" && isFinite(order.price) ? order.price : "",
      clean(order.fit, 20),
      order.unit === "cm" ? "cm" : "in",
      clean(measurements, 1000),
      clean(order.notes, 500),
      clean(order.name, 100),
      clean(order.email, 200)
    ]);
  } finally {
    lock.releaseLock();
  }
  return reply({ ok: true, number: number });
}

// Every order, newest first, in the same shape the site sends
function listOrders() {
  const rows = ordersSheet().getDataRange().getValues().slice(1);
  return rows.filter(function (row) { return row[0]; }).map(function (row) {
    return {
      number: String(row[0]),
      placedAt: row[1] instanceof Date ? row[1].toISOString() : String(row[1]),
      status: STATUSES.indexOf(String(row[2])) === -1 ? "New" : String(row[2]),
      jacket: String(row[3]),
      price: row[4] === "" ? null : Number(row[4]),
      fit: String(row[5]),
      unit: String(row[6]) === "cm" ? "cm" : "in",
      measurements: String(row[7]).split("\n").filter(String).map(function (line) {
        const at = line.lastIndexOf(": ");
        return at === -1 ? { label: line, value: "" } : { label: line.slice(0, at), value: line.slice(at + 2) };
      }),
      notes: String(row[8]),
      name: String(row[9]),
      email: String(row[10])
    };
  }).reverse();
}

function setStatus(number, status) {
  if (STATUSES.indexOf(status) === -1) return reply({ ok: false, error: "Unknown status" });
  const sheet = ordersSheet();
  const numbers = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
  for (let i = 1; i < numbers.length; i++) {
    if (String(numbers[i][0]) === String(number)) {
      sheet.getRange(i + 1, 3).setValue(status);
      return reply({ ok: true });
    }
  }
  return reply({ ok: false, error: "Order not found" });
}
