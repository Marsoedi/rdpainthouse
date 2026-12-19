/* ===== Bagian server Google Apps Script ===== */
// Kosongkan kalau script dibuat dari menu Ekstensi > Apps Script di dalam Google Sheet.
var SHEET_ID = '';

var SHEET_NAMES = { users: 'Anggota', ide: 'Bank Ide', konten: 'Konten', setelan: 'Pengaturan', log: 'Log Aktivitas' };

function ss_() { return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(); }

function sheet_(key) {
  var ss = ss_(), name = SHEET_NAMES[key], sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  var cols = SOS.TABLES[key];
  var head = sh.getRange(1, 1, 1, cols.length);
  if (String(head.getValues()[0][0]) !== cols[0]) {
    head.setValues([cols]).setFontWeight('bold').setBackground('#0d1b3e').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

/* Jalankan sekali dari editor (pilih fungsi setup lalu Run) untuk membuat semua tab. */
function setup() {
  Object.keys(SOS.TABLES).forEach(function (k) { sheet_(k).getRange('A:Z').setNumberFormat('@'); });
  var def = ss_().getSheetByName('Sheet1') || ss_().getSheetByName('Lembar1');
  if (def && def.getLastRow() === 0 && ss_().getSheets().length > 1) ss_().deleteSheet(def);
  return 'Siap. Lanjut Deploy > New deployment > Web app.';
}

function cell_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return v === null || v === undefined ? '' : String(v);
}

function load_() {
  var db = {};
  Object.keys(SOS.TABLES).forEach(function (k) {
    var cols = SOS.TABLES[k], sh = sheet_(k), last = sh.getLastRow();
    var rows = last > 1 ? sh.getRange(2, 1, last - 1, cols.length).getValues() : [];
    db[k] = rows.filter(function (r) { return r.join('') !== ''; }).map(function (r) {
      var o = {}; cols.forEach(function (c, i) { o[c] = cell_(r[i]); }); return o;
    });
  });
  return db;
}

function save_(k, rows) {
  var cols = SOS.TABLES[k], sh = sheet_(k), last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, cols.length).clearContent();
  if (!rows.length) return;
  var range = sh.getRange(2, 1, rows.length, cols.length);
  range.setNumberFormat('@');
  range.setValues(rows.map(function (o) { return cols.map(function (c) { return cell_(o[c]); }); }));
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var req = JSON.parse(e.postData.contents || '{}');
    var db = load_();
    var out = SOS.handle(req, db, new Date().toISOString());
    out.dirty.forEach(function (k) { save_(k, db[k]); });
    return json_(out.res);
  } catch (err) {
    return json_({ ok: false, error: 'Server sibuk atau error: ' + (err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet() { return json_({ ok: true, app: 'R&D Sosmed', pesan: 'Backend aktif.' }); }
