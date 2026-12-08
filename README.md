# Shoes Laundry System by PT KIN CLONG

Aplikasi web operasional untuk mengelola pesanan laundry sepatu dari penerimaan hingga serah terima (5 peran: Kasir, Teknisi, QC, Manajer, Admin).

## Tech Stack

- React 19 + Vite

## Menjalankan Project

```bash
npm install
npm run dev
```

## Halaman yang Tersedia

- **Dashboard Manajer** — KPI omzet harian/mingguan, pesanan aktif, grafik omzet harian & mingguan, layanan terlaris, rata-rata durasi per teknisi, jumlah pesanan per status, dan panel stok menipis (Manajer)
- **Pesanan Berhasil** — Ringkasan pesanan, cetak nota, dan cetak barcode tag `id_pesanan` (Kasir)
- **Detail Pesanan** — Data pelanggan & sepatu, timeline status, galeri foto per tahap (`intake`, `progres`, `hasil_akhir`), serta rincian layanan & pembayaran (Semua peran)
- **Serah Terima & Pelunasan** — Cari/scan barcode tag, checklist syarat QC disetujui & lunas, input pelunasan dengan validasi, dialog konfirmasi, dan layar berhasil (Kasir)
- **Antrean QC** — Daftar pesanan berstatus `inspeksi_qc` dan penanda pemeriksaan ulang (QC)
- **Tambah Stok Masuk & Riwayat** — Form tambah stok masuk (memperbarui stok & riwayat sekaligus) dan tab riwayat pergerakan stok masuk/keluar (Manajer, Admin)
- **Kelola Layanan** — Daftar layanan, tambah/ubah layanan beserta validasi harga dan duplikasi (Admin)
- **Log Aktivitas** — Riwayat aktivitas pengguna dengan filter dan pagination (Admin)
- **Menu Profil & Logout** — Menu pojok kanan atas dan dialog konfirmasi keluar (Semua peran)
