# Foto kemasan produk (kalkulator mixing)

Foto tampil di kartu produk aktif `mixing/`, dihubungkan lewat ID produk di `products.json`.

Cara menambah foto:
1. Konversi ke WebP, sisi terpanjang maks. 800 px, kualitas sekitar 80. Nama file = ID produk, misalnya `b8200g.webp`.
2. Simpan di folder ini.
3. Di `products.json`, isi `file`, `sumber` (URL asal foto), lalu set `terverifikasi` ke `true` setelah merek, kode, dan varian di label dicocokkan.

Produk tanpa `file`, atau yang filenya gagal dimuat, otomatis tampil sebagai placeholder bernama produk.
