# R&D Paint House

Kalkulator harga repaint motor R&D Paint House, Kupang.

Kalkulator margin cat Doyeng Paint (mitra): `margin/` → https://marsoedi.github.io/rdpainthouse/margin/

Price list cat untuk sales (tanpa HPP): `harga/` → https://marsoedi.github.io/rdpainthouse/harga/
Harga jual disimpan di `harga/harga.json`. Perbarui lewat tombol "Salin harga jual untuk price list sales" di kalkulator margin.

Aplikasi penjualan cat untuk sales (katalog, pesanan, kirim penawaran ke WA customer): `jual/` → https://marsoedi.github.io/rdpainthouse/jual/
Harga jual 100/250/500 ml tertanam di `jual/index.html` (dari file MARGIN_CAT_DOYENG.xlsx, 26 Nov 2026).

Kalkulator repaint mobil untuk sales (pilih merek/model → kategori otomatis → panel → kirim penawaran WA, menu Admin/Owner): `mobil/` → https://marsoedi.github.io/rdpainthouse/mobil/
Database 387 model mobil (33 merek) dari Master_Klasifikasi_Mobil_RD_Paint_House_2026.xlsx (27 Nov 2026) tertanam di `mobil/index.html`; perubahan oleh Owner disimpan di HP masing-masing.

Kalkulator mixing cat Belkote, AXT & Core Paint untuk teknisi (19 produk, rasio volume A:B:T, garis tuang gelas ukur, reducer sesuai suhu, timer flash-off & pot life; Core Paint Fast RU 2:1 memakai thinner tetap 15 ml per campuran sesuai setelan bengkel): `mixing/` → https://marsoedi.github.io/rdpainthouse/mixing/
Foto kemasan per produk (WebP + URL sumber) disimpan di `mixing/assets/products/`, dihubungkan lewat ID produk di `products.json`; produk tanpa foto tampil sebagai placeholder.
Panduan pemakaian untuk teknisi cat: `mixing/panduan/` → https://marsoedi.github.io/rdpainthouse/mixing/panduan/

Pusat konten tim Sosmed R&D (Bank Ide, tugas, jadwal, papan skor, dashboard kinerja untuk owner; data bersama lewat Google Sheets + Apps Script): `sosmed/` → https://marsoedi.github.io/rdpainthouse/sosmed/
Panduan setup Google Sheets & cara pakai: `sosmed/PANDUAN.md`. Selama `sosmed/config.js` kosong, aplikasi berjalan dalam mode demo.
