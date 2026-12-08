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

- **Log Aktivitas** — Riwayat aktivitas pengguna dengan filter dan pagination (Admin)
- **Pesanan Berhasil** — Ringkasan pesanan, cetak nota, dan cetak barcode tag `id_pesanan` (Kasir)
- **Antrean QC** — Daftar pesanan berstatus `inspeksi_qc` dan penanda pemeriksaan ulang (QC)
- **Kelola Layanan** — Daftar layanan, tambah/ubah layanan beserta validasi harga dan duplikasi (Admin)
- **Menu Profil & Logout** — Menu pojok kanan atas dan dialog konfirmasi keluar (Semua peran)
