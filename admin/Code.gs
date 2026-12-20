// Pinktips admin API, a standalone Apps Script project (script.google.com) on the stock sheet.
// Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
// The password is NOT here: Project Settings > Script properties > ADMIN_PASSWORD.

const SHEET_ID = "11_20pqwnLG5mVZGKGYvPq8C6FIa9RMfnBkROtVedLKY"; // "Pinktips - Stock"
const SHEET = "Stock";
const SIZES = ["XS", "S", "M", "L"]; // columns G to J. Empty = size available, 0 = size sold out (rupture), a number = stock of that size
const COLS = 6 + SIZES.length; // Nom, Variante, Prix, Photo, Stock, Rupture, XS, S, M, L

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// first run: write the XS S M L headers if those four cells are still empty
function ensureSizeHeaders(sh) {
  const h = sh.getRange(1, 7, 1, SIZES.length);
  if (h.getValues()[0].every((c) => String(c).trim() === "")) h.setValues([SIZES]);
}

function rows(sh) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, COLS).getValues()
    .map((v, i) => ({ row: i + 2, name: String(v[0]).trim(), variant: String(v[1]).trim(), price: Number(v[2]) || 0,
                      photo: String(v[3]).trim(), stock: Number(v[4]) || 0, rupture: v[5] === true,
                      sizes: Object.fromEntries(SIZES.map((s, k) => [s, String(v[6 + k]).trim() === "" ? null : Number(v[6 + k]) || 0])) }))
    .filter((p) => p.name);
}

function firstEmptyRow(sh) {
  const names = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues();
  const i = names.findIndex((r) => !String(r[0]).trim());
  return i === -1 ? names.length + 2 : i + 2;
}

// a text cell starting with = + - @ would run as a sheet formula: drop those leading characters
const txt = (v) => String(v || "").replace(/^[=+\-@\s]+/, "");

function put(sh, row, p) {
  sh.getRange(row, 1, 1, 5).setValues([[txt(p.name), txt(p.variant), Number(p.price) || 0, txt(p.photo), Math.max(0, Number(p.stock) || 0)]]);
  sh.getRange(row, 6).insertCheckboxes().setValue(p.rupture === true);
  // sizes are only written when the page sent them: null/missing -> empty cell, 0 -> sold out, n -> stock of that size
  if (p.sizes) sh.getRange(row, 7, 1, SIZES.length).setValues([SIZES.map((s) => (p.sizes[s] === null || p.sizes[s] === undefined ? "" : Math.max(0, Number(p.sizes[s]) || 0)))]);
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (_) { return out({ ok: false, error: "bad request" }); }
  const pw = PropertiesService.getScriptProperties().getProperty("ADMIN_PASSWORD");
  if (!pw || req.password !== pw) { Utilities.sleep(1500); return out({ ok: false, error: "password" }); }

  if (req.action === "upload") {
    if (typeof req.data !== "string" || req.data.length > 4000000) return out({ ok: false, error: "size" });
    const blob = Utilities.newBlob(Utilities.base64Decode(req.data), "image/jpeg", "pinktips-" + Date.now() + ".jpg");
    const it = DriveApp.getFoldersByName("Pinktips photos");
    const file = (it.hasNext() ? it.next() : DriveApp.createFolder("Pinktips photos")).createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return out({ ok: true, url: "https://lh3.googleusercontent.com/d/" + file.getId() });
  }

  const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    ensureSizeHeaders(sh);
    if (req.action === "update" || req.action === "delete") {
      // refuse if the sheet changed under us (row moved), so we never edit the wrong product
      if (!(req.row >= 2)) return out({ ok: false, error: "changed", rows: rows(sh) });
      const now = String(sh.getRange(req.row, 1).getValue()).trim();
      if (now !== req.expect) return out({ ok: false, error: "changed", rows: rows(sh) });
      if (req.action === "update") put(sh, req.row, req.product);
      else sh.deleteRow(req.row);
    } else if (req.action === "add") {
      if (!req.product || !String(req.product.name || "").trim()) return out({ ok: false, error: "name" });
      put(sh, firstEmptyRow(sh), req.product);
    }
    return out({ ok: true, rows: rows(sh) });
  } finally {
    lock.releaseLock();
  }
}
