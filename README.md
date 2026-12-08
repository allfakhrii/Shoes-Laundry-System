# Shoes Laundry System

Aplikasi web operasional untuk mengelola pesanan laundry sepatu dari penerimaan hingga serah terima (5 peran: Kasir, Teknisi, QC, Manajer, Admin) dengan dukungan **Mode Terang & Mode Gelap**.

## Tech Stack

- React 19 + Vite

## Menjalankan Project

```bash
npm install
npm run dev
```

## Cakupan 24 Layar (7 Modul)

- **Akses**: Login, Kelola Pengguna, Log Aktivitas, Menu Profil & Logout
- **Intake**: Daftar Pesanan, Pesanan Baru (4 langkah stepper), Pesanan Berhasil (Cetak Nota & Barcode Tag), Detail Pesanan
- **Workshop**: Kanban 5 kolom, Detail Kartu, Dialog Pindah Tahap (otomatis potong stok sesuai resep), Unggah Progres
- **QC**: Antrean QC, Perbandingan Before-After (Setujui / Revisi)
- **Kasir**: Serah Terima & Pelunasan, Rekap Kas Harian
- **Inventaris**: Daftar Stok Bahan, Tambah Stok Masuk & Riwayat, Kelola Bahan Baku & Resep, Kelola Layanan
- **Dashboard**: Dashboard Manajer
