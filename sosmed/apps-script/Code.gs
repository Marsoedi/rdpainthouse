/* R&D Sosmed — backend Google Apps Script.
   Salin SELURUH isi file ini ke Code.gs di editor Apps Script.
   File ini dibuat otomatis; ubah core.js atau apps-script/server.gs.js lalu jalankan tools/build-gs.js. */

/* R&D Sosmed — logika inti.
   File ini dipakai di dua tempat:
   1) web app (sosmed/index.html) untuk mode demo, dan
   2) backend Google Apps Script (sosmed/apps-script/Code.gs, dibuat otomatis oleh tools/build-gs.js).
   Kalau file ini diubah, jalankan: node sosmed/tools/build-gs.js  lalu tempel ulang Code.gs ke Apps Script. */
var SOS = (function () {
  var TABLES = {
    users: ['id', 'nama', 'peran', 'pin', 'aktif', 'dibuat'],
    ide: ['id', 'brand', 'pilar', 'judul', 'hook', 'alur', 'cta', 'status', 'pengusul', 'dibuat'],
    konten: ['id', 'ideId', 'judul', 'brand', 'pilar', 'pic', 'status', 'deadline', 'diambil', 'diposting',
      'linkIG', 'linkTT', 'igViews', 'igLikes', 'igKomen', 'igShare', 'ttViews', 'ttLikes', 'ttKomen', 'ttShare',
      'perfUpdate', 'catatan', 'nilai', 'catatanOwner', 'diubah'],
    setelan: ['key', 'value'],
    log: ['waktu', 'user', 'aksi', 'detail']
  };

  var STATUS = ['Diambil', 'Syuting', 'Editing', 'Siap Posting', 'Terposting'];
  var PERAN = ['owner', 'supervisor', 'tim'];
  var ANGKA = ['igViews', 'igLikes', 'igKomen', 'igShare', 'ttViews', 'ttLikes', 'ttKomen', 'ttShare', 'nilai'];

  var DEFAULT_SETELAN = {
    targetOrang: '3',
    targetTim: '6',
    jadwal: JSON.stringify(['Edukasi', 'Before-After', 'Paint House', 'Satisfying', 'Tim & Outlet', 'Interaksi', 'Libur / Repost'])
  };

  var PW = 'R&D Premium Wash', PH = 'R&D Paint House', MS = 'Musiman';
  var SEED = [
    [PW, 'Before-After', 'Mobil datang vs mobil pulang', 'Potongan mobil kotor penuh debu, teks "Waktu datang..." lalu cut ke mobil mengilap "...waktu pulang".', 'Ikut sound tren transisi, cukup 2 shot. Bisa dibuat tiap hari.', 'Giliran mobil lu kapan?'],
    [PW, 'Edukasi', 'Tes efek daun talas (paket Ceramic)', 'Siram air ke kap mobil, air langsung menggelinding. Teks "Air sonde mau nempel".', 'Bandingkan panel biasa vs panel sampo ceramic, slow motion tetesan air.', 'Paket Ceramic, cukup sebut di kasir.'],
    [PW, 'Interaksi', 'Series "Bedanya apa?" (5 paket cuci)', '"Reguler, Ceramic, Premium, Diamond, Ultimate. Pilih yang mana?"', 'Satu video per paket. Tampilkan proses pembeda: wax, treatment velg & kolong, treatment mesin.', 'Bingung pilih? Chat WA, kami bantu.'],
    [PW, 'Before-After', 'Seberapa kotor interior mobil lu?', 'Close-up vakum menyedot pasir dari karpet, teks "Ini dari satu mobil saja".', 'Tunjukkan kotoran yang terkumpul, lalu interior bersih. Suara vakum asli, tanpa musik.', 'Interior bersih di R&D Premium Wash.'],
    [PW, 'Satisfying', 'ASMR treatment velg dan kolong', 'Busa tebal disemprot ke velg kusam.', 'Close-up sikat, bilas, velg bersih, semir ban. Tanpa narasi.', 'Paket Diamond: velg & kolong ikut dirawat.'],
    [PW, 'Before-After', 'Deep clean motor: timelapse 30 detik', 'Motor kusam dan berkerak, teks "Bisa balik kayak baru?"', 'Timelapse proses, akhiri dengan putaran 360 derajat motor yang sudah bersih.', 'Deep clean motor di R&D.'],
    [PW, 'Tim & Outlet', 'POV: cuci mobil rasa nongkrong di kafe', 'POV customer masuk ruang tunggu ber-AC, ambil kopi.', 'Shot ruang tunggu, smoking area ber-AC, lalu lihat mobil dikerjakan dari kaca.', 'Tunggu santai, mobil kami yang urus.'],
    [PW, 'Edukasi', 'Mitos vs fakta ceramic coating', '"Coating bikin mobil anti gores? Belum tentu."', '3 mitos singkat dijawab staf detailing di depan mobil. Teks besar tiap poin.', 'Mau tanya soal coating? Chat WA.'],
    [PW, 'Edukasi', '3 kebiasaan yang bikin cat mobil cepat kusam di Kupang', '"Cuci mobil pakai sabun cuci piring? Stop dulu."', 'Panas terik, debu, lap sembarangan. Selipkan produk retail (microfiber 40x40, Meguiar\'s) sebagai solusi.', 'Produk perawatan tersedia di kasir R&D.'],
    [PW, 'Tim & Outlet', 'Kenalan dengan tim detailing', '"Ini orang-orang yang pegang mobil lu."', 'Tiap anggota tim sebut nama dan bagian kerjanya dalam 3 detik.', 'Sampai ketemu di R&D.'],
    [PW, 'Interaksi', 'Reveal reaksi customer', 'Customer tutup mata, lalu dibuka di depan mobilnya.', 'Rekam reaksi asli. Wajib izin customer dulu.', 'Mau lihat mobil lu begini juga?'],
    [PH, 'Paint House', 'Series "Dari Kusam ke Sultan"', 'Motor pudar dan baret, teks "Motor 8 tahun, mau dibikin baru".', 'Bongkar body, amplas, semprot cat & clear, pasang ulang, reveal di bawah lampu. Pecah jadi 3 video.', 'Repaint motor di R&D Paint House.'],
    [PH, 'Edukasi', 'Dana Pelajar vs Premium, bedanya di mana?', 'Dua panel berdampingan, "Sama-sama dicat, tapi kilapnya beda".', 'Clear Belkote 4200 (Dana Pelajar/Ekonomis) vs 2100 HS (Premium), garansi 3 vs 6 bulan. Tunjukkan pantulan lampu.', 'Pilih sesuai budget, dua-duanya pakai SOP pabrik.'],
    [PH, 'Satisfying', 'ASMR semprot clear di booth', 'Semprotan pertama, permukaan langsung basah mengilap.', 'Slow motion, suara kompresor dan semprotan asli. 10-15 detik.', 'R&D Paint House, Kupang.'],
    [PH, 'Interaksi', 'Tebak harga repaint', '"Repaint full body NMAX, kira-kira berapa?"', 'Tunggu 3 detik (teks "tulis tebakanmu di komentar"), lalu tampilkan harga dari price list terbaru. Cek harga dulu sebelum posting.', 'Tanya harga motor lu lewat WA.'],
    [PH, 'Before-After', 'Velg candy atau chrome dalam 24 jam', 'Velg kusam dilepas, teks "Besok sudah ganti warna".', 'Remover, cat candy, hasil akhir dipasang di motor.', 'Cat velg di R&D Paint House.'],
    [PH, 'Satisfying', 'Racik warna: satisfying mixing', 'Tuang cat dan hardener ke gelas takar, warna berubah saat diaduk.', 'Close-up takaran, aduk, tes semprot di panel. Teks "Takaran pas, hasil awet".', 'R&D Paint House, Kupang.'],
    [PH, 'Edukasi', 'Touch up baret sendiri pakai cat Doyeng 100ml', '"Baret kecil sonde perlu repaint full."', 'Tutorial singkat DIY, tunjukkan kemasan 100/250/500ml.', 'Cat Doyeng tersedia di R&D Paint House, Kupang.'],
    [PH, 'Tim & Outlet', 'Tim repaint dari Jawa, SOP pabrik', '"Kenapa repaint di sini lebih lama?"', 'Leader repaint jelaskan tahapan (amplas, epoxy, cat, clear, poles) yang tidak dilewati.', 'Ada harga, ada kualitas.'],
    [PH, 'Paint House', 'Teaser akun @rdpainthouse', 'Siluet motor ditutup kain, teks "Segera hadir di Kupang".', 'Potongan proses tanpa memperlihatkan hasil. Posting di @rdpremiumwash sebelum akun Paint House aktif.', 'Follow @rdpainthouse.'],
    [MS, 'Musiman', 'Mobil siap ke gereja malam Natal', 'Mobil keluarga dicuci, teks "Hati sudah siap, mobil juga harus siap".', 'Proses cuci singkat, tutup dengan mobil bersih di depan outlet.', 'Datang lebih awal sebelum 24 Desember supaya tidak antre.'],
    [MS, 'Musiman', 'Ucapan Natal dari tim R&D', 'Seluruh tim berdiri di depan outlet.', 'Ucapan singkat bergantian, maksimal 20 detik, satu kali take.', 'Selamat Natal dari keluarga R&D.'],
    [MS, 'Musiman', 'Info jam buka libur Natal dan Tahun Baru', '"R&D buka atau tutup waktu Natal?"', 'Teks tanggal dan jam yang jelas, latar video tim bekerja. Konfirmasi jadwal ke owner dulu.', 'Simpan video ini supaya tidak lupa.'],
    [MS, 'Musiman', 'Tahun baru, warna baru (Paint House)', 'Motor lama berganti warna, teks "Resolusi 2027: motor sonde kusam lagi".', 'Before-after repaint, potongan cepat.', 'Booking repaint untuk Januari lewat WA.'],
    [MS, 'Musiman', 'Rekap 2026 dalam 30 detik', 'Kompilasi before-after terbaik sepanjang tahun.', 'Potongan cepat ikut beat lagu, tutup dengan "Terima kasih Kupang, sampai jumpa di 2027".', 'Sampai jumpa di 2027.']
  ];

  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function str(v) { return v === null || v === undefined ? '' : String(v).trim(); }
  function num(v) { var n = Number(String(v === undefined ? '' : v).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; }
  function int(v) { var d = String(v === undefined || v === null ? '' : v).replace(/\D/g, ''); return d ? parseInt(d, 10) : 0; }
  function find(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function isoDate(d) { return /^\d{4}-\d{2}-\d{2}$/.test(str(d)) ? str(d) : ''; }

  function setelanObj(db) {
    var o = {}, k;
    for (k in DEFAULT_SETELAN) o[k] = DEFAULT_SETELAN[k];
    db.setelan.forEach(function (r) { if (r.key) o[r.key] = str(r.value); });
    return o;
  }
  function setSetelan(db, key, value) {
    for (var i = 0; i < db.setelan.length; i++) if (db.setelan[i].key === key) { db.setelan[i].value = value; return; }
    db.setelan.push({ key: key, value: value });
  }

  function seedIde(db, now) {
    SEED.forEach(function (s, i) {
      db.ide.push({ id: 'I' + (i + 1 < 10 ? '0' : '') + (i + 1), brand: s[0], pilar: s[1], judul: s[2], hook: s[3], alur: s[4], cta: s[5], status: 'Tersedia', pengusul: '', dibuat: now });
    });
  }

  function publicUser(u) { return { id: u.id, nama: u.nama, peran: u.peran, aktif: str(u.aktif) !== 'tidak' }; }

  function snapshot(db, me) {
    return {
      me: publicUser(me),
      users: db.users.map(publicUser),
      ide: db.ide,
      konten: db.konten,
      setelan: setelanObj(db),
      log: db.log.slice(-80)
    };
  }

  function auth(db, req) {
    var a = req.auth || {};
    var u = find(db.users, str(a.userId));
    if (!u || str(u.aktif) === 'tidak' || str(u.pin) !== str(a.pin)) throw new Error('Nama atau PIN salah. Silakan masuk lagi.');
    return u;
  }
  function isBoss(u) { return u.peran === 'owner' || u.peran === 'supervisor'; }
  function needOwner(u) { if (u.peran !== 'owner') throw new Error('Hanya owner yang bisa melakukan ini.'); }
  function needBoss(u) { if (!isBoss(u)) throw new Error('Hanya owner atau supervisor yang bisa melakukan ini.'); }

  function log(db, now, u, aksi, detail) {
    db.log.push({ waktu: now, user: u ? u.nama : '', aksi: aksi, detail: detail || '' });
    if (db.log.length > 1500) db.log.splice(0, db.log.length - 1500);
  }

  /* req: { action, auth:{userId,pin}, today:'YYYY-MM-DD', ...data }
     hasil: { res:{ok,data|error}, dirty:[nama tabel yang berubah] } */
  function handle(req, db, nowIso) {
    var now = nowIso || new Date().toISOString();
    var dirty = {};
    function mark() { for (var i = 0; i < arguments.length; i++) dirty[arguments[i]] = 1; }
    try {
      var data = run(str(req.action));
      return { res: { ok: true, data: data }, dirty: Object.keys(dirty) };
    } catch (e) {
      return { res: { ok: false, error: e && e.message ? e.message : String(e) }, dirty: [] };
    }

    function run(action) {
      var u, k, i;
      var today = isoDate(req.today) || now.slice(0, 10);
      switch (action) {
        case 'status':
          return {
            perluSetup: db.users.length === 0,
            users: db.users.filter(function (x) { return str(x.aktif) !== 'tidak'; }).map(publicUser)
          };

        case 'setup':
          if (db.users.length) throw new Error('Akun owner sudah dibuat. Silakan masuk.');
          if (!str(req.nama) || !str(req.pin)) throw new Error('Isi nama dan PIN.');
          u = { id: uid('U'), nama: str(req.nama), peran: 'owner', pin: str(req.pin), aktif: 'ya', dibuat: now };
          db.users.push(u);
          if (!db.ide.length) seedIde(db, now);
          for (k in DEFAULT_SETELAN) if (!db.setelan.some(function (r) { return r.key === k; })) setSetelan(db, k, DEFAULT_SETELAN[k]);
          log(db, now, u, 'Setup', 'Akun owner dibuat');
          mark('users', 'ide', 'setelan', 'log');
          return snapshot(db, u);

        case 'login':
        case 'snapshot':
          u = auth(db, req);
          if (action === 'login') { log(db, now, u, 'Masuk', ''); mark('log'); }
          return snapshot(db, u);

        case 'ambilIde': {
          u = auth(db, req);
          var ide = find(db.ide, str(req.ideId));
          if (!ide || ide.status === 'Arsip') throw new Error('Ide tidak ditemukan.');
          if (ide.status === 'Usulan' && !isBoss(u)) throw new Error('Ide ini masih menunggu persetujuan.');
          var pic = u.id;
          if (str(req.pic) && str(req.pic) !== u.id) { needBoss(u); if (!find(db.users, str(req.pic))) throw new Error('Anggota tidak ditemukan.'); pic = str(req.pic); }
          var kn = {
            id: uid('K'), ideId: ide.id, judul: ide.judul, brand: ide.brand, pilar: ide.pilar, pic: pic, status: 'Diambil',
            deadline: isoDate(req.deadline) || today, diambil: today, diposting: '', linkIG: '', linkTT: '',
            igViews: '', igLikes: '', igKomen: '', igShare: '', ttViews: '', ttLikes: '', ttKomen: '', ttShare: '',
            perfUpdate: '', catatan: '', nilai: '', catatanOwner: '', diubah: now
          };
          db.konten.push(kn);
          log(db, now, u, 'Ambil ide', ide.judul + (pic !== u.id ? ' → ' + find(db.users, pic).nama : ''));
          mark('konten', 'log');
          return snapshot(db, u);
        }

        case 'simpanKonten': {
          u = auth(db, req);
          var inp = req.konten || {};
          var asli = find(db.konten, str(inp.id));
          if (!asli) throw new Error('Konten tidak ditemukan.');
          var row = JSON.parse(JSON.stringify(asli));
          if (row.pic !== u.id && !isBoss(u)) throw new Error('Ini bukan konten kamu.');
          var before = row.status;
          var bisa = ['judul', 'status', 'deadline', 'linkIG', 'linkTT', 'catatan'].concat(ANGKA.slice(0, 8));
          if (isBoss(u)) bisa = bisa.concat(['pic', 'nilai', 'catatanOwner', 'diposting', 'brand', 'pilar']);
          var perfBerubah = false;
          bisa.forEach(function (f) {
            if (!(f in inp)) return;
            var v = str(inp[f]);
            if (f === 'status' && STATUS.indexOf(v) < 0) throw new Error('Status tidak dikenal.');
            if (f === 'deadline' || f === 'diposting') v = isoDate(v);
            if (f === 'pic' && !find(db.users, v)) throw new Error('Anggota tidak ditemukan.');
            if (f === 'nilai' && v !== '') { var n = Math.round(num(v)); if (n < 1 || n > 5) throw new Error('Nilai harus 1 sampai 5.'); v = String(n); }
            if (ANGKA.indexOf(f) >= 0 && f !== 'nilai' && v !== '') v = String(int(v));
            if (ANGKA.indexOf(f) >= 0 && f !== 'nilai' && str(row[f]) !== v) perfBerubah = true;
            row[f] = v;
          });
          if (row.status === 'Terposting') {
            if (!str(row.linkIG) && !str(row.linkTT)) throw new Error('Isi link video IG atau TikTok dulu sebelum menandai Terposting.');
            if (!row.diposting) row.diposting = today;
          } else if (before === 'Terposting' && !isBoss(u)) {
            throw new Error('Konten yang sudah terposting hanya bisa dikembalikan oleh owner atau supervisor.');
          } else if (row.status !== 'Terposting') {
            row.diposting = '';
          }
          if (perfBerubah) row.perfUpdate = today;
          row.diubah = now;
          for (var key in row) asli[key] = row[key];
          var det = row.judul + (before !== row.status ? ': ' + before + ' → ' + row.status : '') + (perfBerubah ? ' (performa diperbarui)' : '');
          log(db, now, u, before !== row.status ? 'Ubah status' : 'Simpan konten', det);
          mark('konten', 'log');
          return snapshot(db, u);
        }

        case 'hapusKonten': {
          u = auth(db, req);
          var kh = find(db.konten, str(req.id));
          if (!kh) throw new Error('Konten tidak ditemukan.');
          if (!isBoss(u) && (kh.pic !== u.id || kh.status === 'Terposting')) throw new Error('Konten ini tidak bisa kamu hapus.');
          db.konten.splice(db.konten.indexOf(kh), 1);
          log(db, now, u, 'Lepas konten', kh.judul);
          mark('konten', 'log');
          return snapshot(db, u);
        }

        case 'simpanIde': {
          u = auth(db, req);
          var x = req.ide || {};
          if (!str(x.judul)) throw new Error('Judul ide wajib diisi.');
          var ex = str(x.id) ? find(db.ide, str(x.id)) : null;
          if (ex) {
            needBoss(u);
            ['brand', 'pilar', 'judul', 'hook', 'alur', 'cta', 'status'].forEach(function (f) { if (f in x) ex[f] = str(x[f]); });
            log(db, now, u, 'Ubah ide', ex.judul + ' (' + ex.status + ')');
          } else {
            var baru = { id: uid('I'), brand: str(x.brand) || PW, pilar: str(x.pilar) || 'Edukasi', judul: str(x.judul), hook: str(x.hook), alur: str(x.alur), cta: str(x.cta), status: isBoss(u) ? 'Tersedia' : 'Usulan', pengusul: u.nama, dibuat: now };
            db.ide.push(baru);
            log(db, now, u, isBoss(u) ? 'Tambah ide' : 'Usulkan ide', baru.judul);
          }
          mark('ide', 'log');
          return snapshot(db, u);
        }

        case 'simpanUser': {
          u = auth(db, req); needOwner(u);
          var p = req.user || {};
          if (!str(p.nama)) throw new Error('Nama wajib diisi.');
          if (p.peran && PERAN.indexOf(str(p.peran)) < 0) throw new Error('Peran tidak dikenal.');
          var ux = str(p.id) ? find(db.users, str(p.id)) : null;
          if (ux) {
            if (ux.id === u.id && (str(p.peran) !== 'owner' || p.aktif === false)) throw new Error('Kamu tidak bisa menurunkan atau menonaktifkan akunmu sendiri.');
            ux.nama = str(p.nama); ux.peran = str(p.peran) || ux.peran; ux.aktif = p.aktif === false ? 'tidak' : 'ya';
            if (str(p.pin)) ux.pin = str(p.pin);
            log(db, now, u, 'Ubah anggota', ux.nama);
          } else {
            if (!str(p.pin)) throw new Error('PIN wajib diisi untuk anggota baru.');
            db.users.push({ id: uid('U'), nama: str(p.nama), peran: str(p.peran) || 'tim', pin: str(p.pin), aktif: 'ya', dibuat: now });
            log(db, now, u, 'Tambah anggota', str(p.nama));
          }
          mark('users', 'log');
          return snapshot(db, u);
        }

        case 'simpanSetelan': {
          u = auth(db, req); needOwner(u);
          var s = req.setelan || {};
          if ('targetOrang' in s) setSetelan(db, 'targetOrang', String(Math.max(0, Math.round(num(s.targetOrang)))));
          if ('targetTim' in s) setSetelan(db, 'targetTim', String(Math.max(0, Math.round(num(s.targetTim)))));
          if ('jadwal' in s) {
            var j = s.jadwal; if (!j || j.length !== 7) throw new Error('Jadwal harus 7 hari.');
            setSetelan(db, 'jadwal', JSON.stringify(j.map(str)));
          }
          log(db, now, u, 'Ubah pengaturan', '');
          mark('setelan', 'log');
          return snapshot(db, u);
        }

        default:
          throw new Error('Perintah tidak dikenal: ' + action);
      }
    }
  }

  function emptyDb() { var d = {}; for (var k in TABLES) d[k] = []; return d; }

  return { TABLES: TABLES, STATUS: STATUS, handle: handle, emptyDb: emptyDb, num: num };
})();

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
