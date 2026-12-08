# Shoes Laundry System

Aplikasi web operasional untuk mengelola pesanan laundry sepatu dari penerimaan hingga serah terima (5 peran: Kasir, Teknisi, QC, Manajer, Admin).

## Tech Stack

- React 19 + Vite
- CSS Design System (`src/styles/design-system.css`)

## Palet Warna Design System

- **Royal Blue** `#162660` — Sidebar utama, heading, tombol CTA primer
- **Powder Blue** `#D0E6FD` — Menu aktif, filter aktif, aksen info
- **Bone** `#F1E4D1` — Latar hangat & sorotan panel
- **White** `#FFFFFF` — Permukaan kartu, tabel, input, dan dialog

## Menjalankan Project

```bash
npm install
npm run dev
```

## Halaman yang Tersedia

- **Design System** — Token warna, tipografi, tombol, 6 badge status pesanan, input, dan dialog
- **Log Aktivitas** — Riwayat aktivitas pengguna dengan filter dan pagination (Admin)
- **Pesanan Berhasil** — Ringkasan pesanan, cetak nota, dan cetak barcode tag `id_pesanan` (Kasir)
- **Antrean QC** — Daftar pesanan berstatus `inspeksi_qc` dan penanda pemeriksaan ulang (QC)
- **Kelola Layanan** — Daftar layanan, tambah/ubah layanan beserta validasi harga dan duplikasi (Admin)
- **Menu Profil & Logout** — Menu pojok kanan atas dan dialog konfirmasi keluar (Semua peran)
