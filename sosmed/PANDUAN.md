# R&D Sosmed — Panduan

Aplikasi: https://marsoedi.github.io/rdpainthouse/sosmed/

Pusat kerja tim Sosmed R&D Premium Wash & R&D Paint House. Isinya: Bank Ide, tugas tiap anggota, jadwal mingguan, papan skor, dan dashboard kinerja untuk owner.

Selama `config.js` masih kosong, aplikasi berjalan dalam **mode demo**: data hanya tersimpan di HP/laptop yang dipakai. Supaya seluruh tim memakai data yang sama, sambungkan ke Google Sheets (sekali saja, sekitar 10 menit).

## A. Sambungkan ke Google Sheets (owner, sekali saja)

1. Buka Google Sheets dengan akun Google owner, buat spreadsheet baru. Beri nama misalnya **R&D Sosmed – Database**.
2. Di spreadsheet itu, klik menu **Ekstensi → Apps Script**.
3. Hapus semua isi `Code.gs`, lalu tempel **seluruh** isi file ini:
   https://raw.githubusercontent.com/Marsoedi/rdpainthouse/main/sosmed/apps-script/Code.gs
   Klik ikon simpan.
4. Di toolbar atas, pilih fungsi **setup**, lalu klik **Run**.
   Google akan minta izin: **Review permissions → pilih akun → Advanced → Go to … (unsafe) → Allow**. Ini normal untuk script buatan sendiri.
   Setelah selesai, di spreadsheet muncul tab: Anggota, Bank Ide, Konten, Pengaturan, Log Aktivitas.
5. Klik **Deploy → New deployment**. Klik ikon gerigi, pilih **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   Klik **Deploy**, lalu salin **Web app URL** (diakhiri `/exec`).
6. Buka file `sosmed/config.js` di GitHub, klik ikon pensil, tempel URL di antara tanda kutip:
   `window.RD_SOSMED_API = "https://script.google.com/macros/s/…/exec";`
   Klik **Commit changes**. Tunggu 1–2 menit sampai GitHub Pages diperbarui.
7. Buka aplikasinya. Layar pertama meminta **buat akun owner** (nama + PIN). Setelah masuk, buka menu **Tim** untuk menambah anggota dan PIN masing-masing.
8. Bagikan link aplikasi dan PIN ke tiap anggota lewat chat pribadi, bukan di grup.

Catatan:
- Spreadsheet jangan dibagikan ke tim. Tim cukup memakai aplikasi.
- Data mode demo tidak ikut pindah ke Google Sheets.
- Kalau `Code.gs` diperbarui: **Deploy → Manage deployments → ikon pensil → Version: New version → Deploy**. URL tetap sama.

## B. Peran

| Peran | Bisa apa |
| --- | --- |
| Owner | Semua: dashboard, tugaskan ide, beri nilai, kelola anggota & PIN, ubah target dan tema harian |
| Supervisor | Dashboard, lihat semua konten, tugaskan ide, setujui usulan, beri nilai |
| Tim | Ambil ide, update status & performa konten sendiri, usulkan ide, lihat jadwal & papan skor |

## C. Alur kerja tim

1. **Bank Ide** → pilih ide → **Ambil ide ini** → pilih target tanggal tayang.
2. Di **Tugas Saya**, tekan **Lanjut** sesuai progres: Diambil → Syuting → Editing → Siap Posting.
3. Setelah video tayang, tekan **Tandai tayang**, isi link IG dan/atau TikTok, lalu Simpan.
4. **24 jam setelah tayang**, buka kontennya dan isi performa (views, like, komen, share). Update lagi di **hari ke-7**.
5. Punya ide sendiri? **Bank Ide → Usulkan ide**. Owner/supervisor menyetujui sebelum ide bisa diambil.

## D. Yang dipantau di Dashboard

- Video tayang vs target tim (minggu ini / bulan ini / semua)
- Total views, rata-rata views per video, engagement rate (like + komen + share ÷ views)
- Persentase tepat waktu (tanggal tayang ≤ deadline) dan konten yang sedang terlambat
- Kinerja per anggota: jumlah tayang vs target pribadi, terlambat, views, nilai kualitas dari owner, aktivitas terakhir
- Perlu perhatian: konten lewat deadline, performa belum diisi, usulan ide menunggu, anggota tanpa tugas minggu ini
- Video terbaik dan log aktivitas
- Export CSV di menu **Konten**

## E. Untuk pengembang

- `core.js`: logika bersama (dipakai web app untuk mode demo dan oleh Apps Script)
- `apps-script/server.gs.js`: bagian khusus Google Sheets
- `apps-script/Code.gs`: hasil gabungan untuk ditempel ke Apps Script. Setelah mengubah `core.js` atau `server.gs.js`, jalankan `node sosmed/tools/build-gs.js`
