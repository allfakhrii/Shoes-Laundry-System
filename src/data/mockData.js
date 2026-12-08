export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const INITIAL_SERVICES = [
  { id: 'SRV-01', name: 'Deep Clean', price: 45000, durationDays: 2 },
  { id: 'SRV-02', name: 'Fast Clean', price: 25000, durationDays: 1 },
  { id: 'SRV-03', name: 'Repaint Midsole', price: 75000, durationDays: 3 },
  { id: 'SRV-04', name: 'Unyellowing', price: 60000, durationDays: 2 },
  { id: 'SRV-05', name: 'Reglue Sol Lepas', price: 55000, durationDays: 3 },
];

export const INITIAL_QC_QUEUE = [
  {
    id_pesanan: 'ORD-20261208-0139',
    pelanggan: 'Dewi Lestari',
    merek: 'Adidas Samba OG',
    layanan: ['Deep Clean', 'Unyellowing'],
    estimasi_selesai: '10 Des 2026',
    status: 'inspeksi_qc',
    pemeriksaan_ulang: true,
    catatan_revisi_sebelumnya: 'Sisi midsole kanan masih tampak menguning tipis.',
  },
  {
    id_pesanan: 'ORD-20261208-0141',
    pelanggan: 'Budi Santoso',
    merek: 'New Balance 550',
    layanan: ['Repaint Midsole', 'Deep Clean'],
    estimasi_selesai: '11 Des 2026',
    status: 'inspeksi_qc',
    pemeriksaan_ulang: false,
    catatan_revisi_sebelumnya: '',
  },
  {
    id_pesanan: 'ORD-20261208-0144',
    pelanggan: 'Nadia Putri',
    merek: 'Nike Air Force 1',
    layanan: ['Deep Clean'],
    estimasi_selesai: '09 Des 2026',
    status: 'inspeksi_qc',
    pemeriksaan_ulang: true,
    catatan_revisi_sebelumnya: 'Bagian tali sepatu perlu pembilasan ulang.',
  },
  {
    id_pesanan: 'ORD-20261208-0145',
    pelanggan: 'Dimas Pratama',
    merek: 'Converse Chuck 70',
    layanan: ['Fast Clean', 'Reglue Sol Lepas'],
    estimasi_selesai: '11 Des 2026',
    status: 'inspeksi_qc',
    pemeriksaan_ulang: false,
    catatan_revisi_sebelumnya: '',
  },
];

export const SAMPLE_ORDER_SUCCESS = {
  id_pesanan: 'ORD-20261208-0142',
  tanggal_masuk: '08 Des 2026, 14:20',
  estimasi_selesai: '10 Des 2026',
  pelanggan: {
    nama: 'Raka Pratama',
    whatsapp: '0812-3456-7890',
  },
  sepatu: {
    merek: 'Nike Air Force 1 Triple White',
    catatan_kondisi: 'Midsole sedikit menguning, noda lumpur di toebox kiri',
  },
  layanan: [
    { nama: 'Deep Clean', harga: 45000 },
    { nama: 'Unyellowing', harga: 60000 },
  ],
  total_tagihan: 105000,
  dp_dibayar: 50000,
  sisa_tagihan: 55000,
  kasir: 'Sinta Maharani',
};

export const INITIAL_ACTIVITY_LOGS = [
  {
    id: 1,
    waktu: '2026-12-08 15:40',
    tanggal: '2026-12-08',
    pengguna: 'Sinta Maharani',
    peran: 'Kasir',
    aksi: 'tambah_data',
    tabel_terkait: 'pesanan',
    id_data: 'ORD-20261208-0142',
  },
  {
    id: 2,
    waktu: '2026-12-08 15:18',
    tanggal: '2026-12-08',
    pengguna: 'Rizky Ramadhan',
    peran: 'Teknisi',
    aksi: 'ubah_data',
    tabel_terkait: 'riwayat_status',
    id_data: 'ORD-20261208-0141',
  },
  {
    id: 3,
    waktu: '2026-12-08 14:55',
    tanggal: '2026-12-08',
    pengguna: 'Aulia Putri',
    peran: 'QC',
    aksi: 'ubah_data',
    tabel_terkait: 'pemeriksaan_qc',
    id_data: 'ORD-20261208-0139',
  },
  {
    id: 4,
    waktu: '2026-12-08 14:12',
    tanggal: '2026-12-08',
    pengguna: 'Hendra Wijaya',
    peran: 'Admin',
    aksi: 'ubah_data',
    tabel_terkait: 'layanan',
    id_data: 'SRV-03',
  },
  {
    id: 5,
    waktu: '2026-12-08 13:05',
    tanggal: '2026-12-08',
    pengguna: 'Hendra Wijaya',
    peran: 'Admin',
    aksi: 'hapus_data',
    tabel_terkait: 'bahan_baku',
    id_data: 'BHN-08',
  },
  {
    id: 6,
    waktu: '2026-12-08 09:02',
    tanggal: '2026-12-08',
    pengguna: 'Sinta Maharani',
    peran: 'Kasir',
    aksi: 'login',
    tabel_terkait: 'pengguna',
    id_data: 'USR-02',
  },
  {
    id: 7,
    waktu: '2026-12-07 18:30',
    tanggal: '2026-12-07',
    pengguna: 'Bagas Saputra',
    peran: 'Manajer',
    aksi: 'logout',
    tabel_terkait: 'pengguna',
    id_data: 'USR-04',
  },
  {
    id: 8,
    waktu: '2026-12-07 16:44',
    tanggal: '2026-12-07',
    pengguna: 'Hendra Wijaya',
    peran: 'Admin',
    aksi: 'tambah_data',
    tabel_terkait: 'layanan',
    id_data: 'SRV-05',
  },
  {
    id: 9,
    waktu: '2026-12-07 11:20',
    tanggal: '2026-12-07',
    pengguna: 'Rizky Ramadhan',
    peran: 'Teknisi',
    aksi: 'login',
    tabel_terkait: 'pengguna',
    id_data: 'USR-03',
  },
];

// ============================================================
// Data Tambahan (Fitur F-11, F-19, F-20, F-23, F-26 - Fakhri)
// ============================================================

export function createShoePhotoDataUrl({ merek, tahap, sudut, accent = '#162660' }) {
  const stageMeta = {
    intake: { bg: '#f7efe2', tagBg: '#f1e4d1', tagText: '#92400e', label: 'INTAKE', spots: true },
    progres: { bg: '#e6f1fe', tagBg: '#d0e6fd', tagText: '#162660', label: 'PROGRES', spots: false },
    hasil_akhir: { bg: '#ecfdf5', tagBg: '#dcfce7', tagText: '#166534', label: 'HASIL AKHIR', spots: false },
  };
  const meta = stageMeta[tahap] ?? stageMeta.intake;
  const safeMerek = String(merek).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const safeSudut = String(sudut).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const dirtMarks = meta.spots
    ? `<circle cx="155" cy="128" r="10" fill="#c2a378" opacity="0.55" />
       <circle cx="215" cy="136" r="14" fill="#b48a5a" opacity="0.45" />
       <ellipse cx="185" cy="148" rx="46" ry="6" fill="#d4b483" opacity="0.6" />`
    : tahap === 'hasil_akhir'
      ? `<path d="M248 64l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#16a34a" opacity="0.7" />
         <path d="M96 74l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#16a34a" opacity="0.55" />`
      : `<circle cx="145" cy="108" r="7" fill="#ffffff" opacity="0.75" />
         <circle cx="164" cy="96" r="5" fill="#ffffff" opacity="0.7" />
         <circle cx="212" cy="112" r="8" fill="#ffffff" opacity="0.65" />`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="220" viewBox="0 0 360 220">
    <rect width="360" height="220" rx="14" fill="${meta.bg}" />
    <ellipse cx="180" cy="166" rx="108" ry="14" fill="#162660" opacity="0.08" />
    <g transform="translate(68, 66)">
      <path d="M18 76h184v14a10 10 0 0 1-10 10H28a10 10 0 0 1-10-10V76z" fill="#ffffff" stroke="${accent}" stroke-width="3.5"/>
      <path d="M24 76V30l38-18 36 32h48a46 46 0 0 1 46 32H24z" fill="${accent}" opacity="0.88"/>
      <path d="M62 12l24 22m-14-4 18 14m-24-4 18 14" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M24 68h168" stroke="#d0e6fd" stroke-width="4"/>
    </g>
    ${dirtMarks}
    <rect x="14" y="14" width="102" height="24" rx="12" fill="${meta.tagBg}" />
    <text x="65" y="30" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" font-weight="700" fill="${meta.tagText}">${meta.label}</text>
    <rect x="246" y="14" width="100" height="24" rx="12" fill="#ffffff" opacity="0.9" />
    <text x="296" y="30" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" font-weight="600" fill="#162660">${safeSudut}</text>
    <text x="180" y="202" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="600" fill="#334155">${safeMerek}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function makeIntakePhotos(merek, waktu, accent) {
  return ['Depan', 'Belakang', 'Samping', 'Atas'].map((sudut, idx) => ({
    id: `MED-IN-${idx + 1}`,
    jenis: 'foto',
    tahap: 'intake',
    sudut,
    waktu,
    pengunggah: 'Sinta Maharani (Kasir)',
    url: createShoePhotoDataUrl({ merek, tahap: 'intake', sudut, accent }),
  }));
}

export const INITIAL_ORDERS = [
  {
    id_pesanan: 'ORD-20261208-0136',
    tanggal_masuk: '06 Des 2026, 10:15',
    estimasi_selesai: '08 Des 2026',
    status: 'selesai',
    pelanggan: {
      nama: 'Fajar Mahendra',
      whatsapp: '0813-8821-4402',
    },
    sepatu: {
      merek: 'Nike Air Jordan 1 Low',
      catatan_kondisi: 'Noda tanah di outsole, midsole kusam, upper kulit berdebu.',
    },
    kasir: 'Sinta Maharani',
    layanan: [
      { id: 'SRV-01', nama: 'Deep Clean', harga: 45000 },
      { id: 'SRV-03', nama: 'Repaint Midsole', harga: 75000 },
    ],
    total_tagihan: 120000,
    pembayaran: [
      {
        id: 'PAY-0136-1',
        jenis: 'dp',
        jumlah: 50000,
        waktu: '06 Des 2026, 10:18',
        kasir: 'Sinta Maharani',
      },
    ],
    qc: {
      hasil: 'disetujui',
      pemeriksa: 'Aulia Putri',
      waktu: '08 Des 2026, 11:45',
      catatan: 'Midsole rata dan bersih, seluruh sudut lolos pemeriksaan QC.',
    },
    riwayat_status: [
      {
        id: 'RS-1',
        status_lama: null,
        status_baru: 'antrean_masuk',
        waktu: '06 Des 2026, 10:15',
        pengguna: 'Sinta Maharani',
        peran: 'Kasir',
        kendala_material: '',
      },
      {
        id: 'RS-2',
        status_lama: 'antrean_masuk',
        status_baru: 'proses_cuci',
        waktu: '06 Des 2026, 11:00',
        pengguna: 'Rizky Ramadhan',
        peran: 'Teknisi',
        kendala_material: '',
      },
      {
        id: 'RS-3',
        status_lama: 'proses_cuci',
        status_baru: 'repaint_reglue',
        waktu: '07 Des 2026, 09:20',
        pengguna: 'Rizky Ramadhan',
        peran: 'Teknisi',
        kendala_material: 'Lapisan cat awal butuh pengeringan ekstra karena kelembapan tinggi.',
      },
      {
        id: 'RS-4',
        status_lama: 'repaint_reglue',
        status_baru: 'inspeksi_qc',
        waktu: '08 Des 2026, 09:40',
        pengguna: 'Rizky Ramadhan',
        peran: 'Teknisi',
        kendala_material: '',
      },
      {
        id: 'RS-5',
        status_lama: 'inspeksi_qc',
        status_baru: 'selesai',
        waktu: '08 Des 2026, 11:45',
        pengguna: 'Aulia Putri',
        peran: 'QC',
        kendala_material: '',
      },
    ],
    media: [
      ...makeIntakePhotos('Nike Air Jordan 1 Low', '06 Des 2026, 10:16', '#162660'),
      {
        id: 'MED-PR-1',
        jenis: 'foto',
        tahap: 'progres',
        sudut: 'Pencucian',
        waktu: '06 Des 2026, 13:10',
        pengunggah: 'Rizky Ramadhan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Nike Air Jordan 1 Low', tahap: 'progres', sudut: 'Pencucian', accent: '#1d4ed8' }),
      },
      {
        id: 'MED-PR-2',
        jenis: 'video',
        tahap: 'progres',
        sudut: 'Repaint Midsole',
        waktu: '07 Des 2026, 14:25',
        pengunggah: 'Rizky Ramadhan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Nike Air Jordan 1 Low', tahap: 'progres', sudut: 'Video Repaint', accent: '#5b21b6' }),
      },
      {
        id: 'MED-HA-1',
        jenis: 'foto',
        tahap: 'hasil_akhir',
        sudut: 'Depan',
        waktu: '08 Des 2026, 09:35',
        pengunggah: 'Rizky Ramadhan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Nike Air Jordan 1 Low', tahap: 'hasil_akhir', sudut: 'Depan', accent: '#166534' }),
      },
      {
        id: 'MED-HA-2',
        jenis: 'foto',
        tahap: 'hasil_akhir',
        sudut: 'Samping',
        waktu: '08 Des 2026, 09:36',
        pengunggah: 'Rizky Ramadhan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Nike Air Jordan 1 Low', tahap: 'hasil_akhir', sudut: 'Samping', accent: '#166534' }),
      },
    ],
  },
  {
    id_pesanan: 'ORD-20261208-0137',
    tanggal_masuk: '06 Des 2026, 14:10',
    estimasi_selesai: '08 Des 2026',
    status: 'selesai',
    pelanggan: {
      nama: 'Clara Puspita',
      whatsapp: '0856-9120-3341',
    },
    sepatu: {
      merek: 'Adidas Stan Smith',
      catatan_kondisi: 'Noda kecokelatan di heel tab dan midsole sedikit kusam.',
    },
    kasir: 'Sinta Maharani',
    layanan: [
      { id: 'SRV-01', nama: 'Deep Clean', harga: 45000 },
      { id: 'SRV-04', nama: 'Unyellowing', harga: 60000 },
    ],
    total_tagihan: 105000,
    pembayaran: [
      {
        id: 'PAY-0137-1',
        jenis: 'dp',
        jumlah: 55000,
        waktu: '06 Des 2026, 14:12',
        kasir: 'Sinta Maharani',
      },
      {
        id: 'PAY-0137-2',
        jenis: 'pelunasan',
        jumlah: 50000,
        waktu: '08 Des 2026, 13:15',
        kasir: 'Sinta Maharani',
      },
    ],
    qc: {
      hasil: 'disetujui',
      pemeriksa: 'Aulia Putri',
      waktu: '08 Des 2026, 12:30',
      catatan: 'Hasil unyellowing merata dan siap diserahkan ke pelanggan.',
    },
    riwayat_status: [
      {
        id: 'RS-37-1',
        status_lama: null,
        status_baru: 'antrean_masuk',
        waktu: '06 Des 2026, 14:10',
        pengguna: 'Sinta Maharani',
        peran: 'Kasir',
        kendala_material: '',
      },
      {
        id: 'RS-37-2',
        status_lama: 'antrean_masuk',
        status_baru: 'proses_cuci',
        waktu: '06 Des 2026, 15:20',
        pengguna: 'Daffa Kurniawan',
        peran: 'Teknisi',
        kendala_material: '',
      },
      {
        id: 'RS-37-3',
        status_lama: 'proses_cuci',
        status_baru: 'inspeksi_qc',
        waktu: '08 Des 2026, 10:15',
        pengguna: 'Daffa Kurniawan',
        peran: 'Teknisi',
        kendala_material: '',
      },
      {
        id: 'RS-37-4',
        status_lama: 'inspeksi_qc',
        status_baru: 'selesai',
        waktu: '08 Des 2026, 12:30',
        pengguna: 'Aulia Putri',
        peran: 'QC',
        kendala_material: '',
      },
    ],
    media: [
      ...makeIntakePhotos('Adidas Stan Smith', '06 Des 2026, 14:11', '#162660'),
      {
        id: 'MED-37-PR-1',
        jenis: 'foto',
        tahap: 'progres',
        sudut: 'Unyellowing UV',
        waktu: '07 Des 2026, 11:00',
        pengunggah: 'Daffa Kurniawan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Adidas Stan Smith', tahap: 'progres', sudut: 'Unyellowing UV', accent: '#1d4ed8' }),
      },
      {
        id: 'MED-37-HA-1',
        jenis: 'foto',
        tahap: 'hasil_akhir',
        sudut: 'Depan',
        waktu: '08 Des 2026, 10:10',
        pengunggah: 'Daffa Kurniawan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Adidas Stan Smith', tahap: 'hasil_akhir', sudut: 'Depan', accent: '#166534' }),
      },
      {
        id: 'MED-37-HA-2',
        jenis: 'foto',
        tahap: 'hasil_akhir',
        sudut: 'Atas',
        waktu: '08 Des 2026, 10:12',
        pengunggah: 'Daffa Kurniawan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Adidas Stan Smith', tahap: 'hasil_akhir', sudut: 'Atas', accent: '#166534' }),
      },
    ],
  },
  {
    id_pesanan: 'ORD-20261208-0139',
    tanggal_masuk: '07 Des 2026, 09:30',
    estimasi_selesai: '10 Des 2026',
    status: 'inspeksi_qc',
    pelanggan: {
      nama: 'Dewi Lestari',
      whatsapp: '0812-7740-9811',
    },
    sepatu: {
      merek: 'Adidas Samba OG',
      catatan_kondisi: 'Suede bagian depan berdebu, midsole menguning tipis.',
    },
    kasir: 'Sinta Maharani',
    layanan: [
      { id: 'SRV-01', nama: 'Deep Clean', harga: 45000 },
      { id: 'SRV-04', nama: 'Unyellowing', harga: 60000 },
    ],
    total_tagihan: 105000,
    pembayaran: [
      {
        id: 'PAY-0139-1',
        jenis: 'dp',
        jumlah: 55000,
        waktu: '07 Des 2026, 09:32',
        kasir: 'Sinta Maharani',
      },
    ],
    qc: {
      hasil: 'revisi',
      pemeriksa: 'Aulia Putri',
      waktu: '08 Des 2026, 14:55',
      catatan: 'Sisi midsole kanan masih tampak menguning tipis, perlu pengulangan unyellowing.',
    },
    riwayat_status: [
      {
        id: 'RS-39-1',
        status_lama: null,
        status_baru: 'antrean_masuk',
        waktu: '07 Des 2026, 09:30',
        pengguna: 'Sinta Maharani',
        peran: 'Kasir',
        kendala_material: '',
      },
      {
        id: 'RS-39-2',
        status_lama: 'antrean_masuk',
        status_baru: 'proses_cuci',
        waktu: '07 Des 2026, 10:15',
        pengguna: 'Rizky Ramadhan',
        peran: 'Teknisi',
        kendala_material: 'Suede sensitif, dibersihkan dengan soft brush dan cairan khusus.',
      },
      {
        id: 'RS-39-3',
        status_lama: 'proses_cuci',
        status_baru: 'inspeksi_qc',
        waktu: '08 Des 2026, 13:10',
        pengguna: 'Rizky Ramadhan',
        peran: 'Teknisi',
        kendala_material: '',
      },
      {
        id: 'RS-39-4',
        status_lama: 'inspeksi_qc',
        status_baru: 'proses_cuci',
        waktu: '08 Des 2026, 14:55',
        pengguna: 'Aulia Putri',
        peran: 'QC',
        kendala_material: 'Revisi QC: Sisi midsole kanan masih tampak menguning tipis.',
      },
      {
        id: 'RS-39-5',
        status_lama: 'proses_cuci',
        status_baru: 'inspeksi_qc',
        waktu: '08 Des 2026, 16:40',
        pengguna: 'Rizky Ramadhan',
        peran: 'Teknisi',
        kendala_material: '',
      },
    ],
    media: [
      ...makeIntakePhotos('Adidas Samba OG', '07 Des 2026, 09:31', '#162660'),
      {
        id: 'MED-39-PR-1',
        jenis: 'foto',
        tahap: 'progres',
        sudut: 'Suede Brushing',
        waktu: '07 Des 2026, 14:00',
        pengunggah: 'Rizky Ramadhan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Adidas Samba OG', tahap: 'progres', sudut: 'Suede Brushing', accent: '#1d4ed8' }),
      },
    ],
  },
  {
    id_pesanan: 'ORD-20261208-0141',
    tanggal_masuk: '08 Des 2026, 09:50',
    estimasi_selesai: '11 Des 2026',
    status: 'repaint_reglue',
    pelanggan: {
      nama: 'Budi Santoso',
      whatsapp: '0811-2234-9012',
    },
    sepatu: {
      merek: 'New Balance 550',
      catatan_kondisi: 'Cat midsole terkelupas di sisi luar, tali sepatu kotor berat.',
    },
    kasir: 'Sinta Maharani',
    layanan: [
      { id: 'SRV-03', nama: 'Repaint Midsole', harga: 75000 },
      { id: 'SRV-01', nama: 'Deep Clean', harga: 45000 },
    ],
    total_tagihan: 120000,
    pembayaran: [
      {
        id: 'PAY-0141-1',
        jenis: 'dp',
        jumlah: 60000,
        waktu: '08 Des 2026, 09:52',
        kasir: 'Sinta Maharani',
      },
    ],
    qc: null,
    riwayat_status: [
      {
        id: 'RS-41-1',
        status_lama: null,
        status_baru: 'antrean_masuk',
        waktu: '08 Des 2026, 09:50',
        pengguna: 'Sinta Maharani',
        peran: 'Kasir',
        kendala_material: '',
      },
      {
        id: 'RS-41-2',
        status_lama: 'antrean_masuk',
        status_baru: 'proses_cuci',
        waktu: '08 Des 2026, 11:10',
        pengguna: 'Fajar Nugroho',
        peran: 'Teknisi',
        kendala_material: '',
      },
      {
        id: 'RS-41-3',
        status_lama: 'proses_cuci',
        status_baru: 'repaint_reglue',
        waktu: '08 Des 2026, 15:18',
        pengguna: 'Fajar Nugroho',
        peran: 'Teknisi',
        kendala_material: 'Stok Cat Midsole Putih tinggal sedikit, butuh pengisian ulang.',
      },
    ],
    media: [
      ...makeIntakePhotos('New Balance 550', '08 Des 2026, 09:51', '#162660'),
      {
        id: 'MED-41-PR-1',
        jenis: 'foto',
        tahap: 'progres',
        sudut: 'Pembersihan Awal',
        waktu: '08 Des 2026, 12:30',
        pengunggah: 'Fajar Nugroho (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'New Balance 550', tahap: 'progres', sudut: 'Pembersihan', accent: '#1d4ed8' }),
      },
    ],
  },
  {
    id_pesanan: 'ORD-20261208-0142',
    tanggal_masuk: '08 Des 2026, 14:20',
    estimasi_selesai: '10 Des 2026',
    status: 'antrean_masuk',
    pelanggan: {
      nama: 'Raka Pratama',
      whatsapp: '0812-3456-7890',
    },
    sepatu: {
      merek: 'Nike Air Force 1 Triple White',
      catatan_kondisi: 'Midsole sedikit menguning, noda lumpur di toebox kiri.',
    },
    kasir: 'Sinta Maharani',
    layanan: [
      { id: 'SRV-01', nama: 'Deep Clean', harga: 45000 },
      { id: 'SRV-04', nama: 'Unyellowing', harga: 60000 },
    ],
    total_tagihan: 105000,
    pembayaran: [
      {
        id: 'PAY-0142-1',
        jenis: 'dp',
        jumlah: 50000,
        waktu: '08 Des 2026, 14:22',
        kasir: 'Sinta Maharani',
      },
    ],
    qc: null,
    riwayat_status: [
      {
        id: 'RS-42-1',
        status_lama: null,
        status_baru: 'antrean_masuk',
        waktu: '08 Des 2026, 14:20',
        pengguna: 'Sinta Maharani',
        peran: 'Kasir',
        kendala_material: '',
      },
    ],
    media: [...makeIntakePhotos('Nike Air Force 1 Triple White', '08 Des 2026, 14:21', '#162660')],
  },
  {
    id_pesanan: 'ORD-20261208-0143',
    tanggal_masuk: '08 Des 2026, 15:05',
    estimasi_selesai: '10 Des 2026',
    status: 'proses_cuci',
    pelanggan: {
      nama: 'Salsa Azzahra',
      whatsapp: '0878-5512-6601',
    },
    sepatu: {
      merek: 'Vans Old Skool Black White',
      catatan_kondisi: 'Kanvas kotor debu jalanan dan foxing tape ada bekas gesekan.',
    },
    kasir: 'Sinta Maharani',
    layanan: [
      { id: 'SRV-02', nama: 'Fast Clean', harga: 25000 },
      { id: 'SRV-05', nama: 'Reglue Sol Lepas', harga: 55000 },
    ],
    total_tagihan: 80000,
    pembayaran: [
      {
        id: 'PAY-0143-1',
        jenis: 'dp',
        jumlah: 40000,
        waktu: '08 Des 2026, 15:07',
        kasir: 'Sinta Maharani',
      },
    ],
    qc: null,
    riwayat_status: [
      {
        id: 'RS-43-1',
        status_lama: null,
        status_baru: 'antrean_masuk',
        waktu: '08 Des 2026, 15:05',
        pengguna: 'Sinta Maharani',
        peran: 'Kasir',
        kendala_material: '',
      },
      {
        id: 'RS-43-2',
        status_lama: 'antrean_masuk',
        status_baru: 'proses_cuci',
        waktu: '08 Des 2026, 15:45',
        pengguna: 'Daffa Kurniawan',
        peran: 'Teknisi',
        kendala_material: '',
      },
    ],
    media: [...makeIntakePhotos('Vans Old Skool Black White', '08 Des 2026, 15:06', '#162660')],
  },
  {
    id_pesanan: 'ORD-20261207-0131',
    tanggal_masuk: '05 Des 2026, 11:00',
    estimasi_selesai: '07 Des 2026',
    status: 'diserahkan',
    pelanggan: {
      nama: 'Andi Wijaya',
      whatsapp: '0819-4402-1190',
    },
    sepatu: {
      merek: 'Puma Suede Classic',
      catatan_kondisi: 'Sol samping sedikit terbuka dan bahan suede kusam.',
    },
    kasir: 'Sinta Maharani',
    layanan: [
      { id: 'SRV-01', nama: 'Deep Clean', harga: 45000 },
      { id: 'SRV-05', nama: 'Reglue Sol Lepas', harga: 55000 },
    ],
    total_tagihan: 100000,
    pembayaran: [
      {
        id: 'PAY-0131-1',
        jenis: 'dp',
        jumlah: 50000,
        waktu: '05 Des 2026, 11:02',
        kasir: 'Sinta Maharani',
      },
      {
        id: 'PAY-0131-2',
        jenis: 'pelunasan',
        jumlah: 50000,
        waktu: '07 Des 2026, 16:40',
        kasir: 'Sinta Maharani',
      },
    ],
    qc: {
      hasil: 'disetujui',
      pemeriksa: 'Aulia Putri',
      waktu: '07 Des 2026, 14:15',
      catatan: 'Lem sol kuat dan rapi, warna suede kembali cerah.',
    },
    riwayat_status: [
      {
        id: 'RS-31-1',
        status_lama: null,
        status_baru: 'antrean_masuk',
        waktu: '05 Des 2026, 11:00',
        pengguna: 'Sinta Maharani',
        peran: 'Kasir',
        kendala_material: '',
      },
      {
        id: 'RS-31-2',
        status_lama: 'antrean_masuk',
        status_baru: 'proses_cuci',
        waktu: '05 Des 2026, 13:20',
        pengguna: 'Rizky Ramadhan',
        peran: 'Teknisi',
        kendala_material: '',
      },
      {
        id: 'RS-31-3',
        status_lama: 'proses_cuci',
        status_baru: 'repaint_reglue',
        waktu: '06 Des 2026, 10:05',
        pengguna: 'Rizky Ramadhan',
        peran: 'Teknisi',
        kendala_material: '',
      },
      {
        id: 'RS-31-4',
        status_lama: 'repaint_reglue',
        status_baru: 'inspeksi_qc',
        waktu: '07 Des 2026, 11:50',
        pengguna: 'Rizky Ramadhan',
        peran: 'Teknisi',
        kendala_material: '',
      },
      {
        id: 'RS-31-5',
        status_lama: 'inspeksi_qc',
        status_baru: 'selesai',
        waktu: '07 Des 2026, 14:15',
        pengguna: 'Aulia Putri',
        peran: 'QC',
        kendala_material: '',
      },
      {
        id: 'RS-31-6',
        status_lama: 'selesai',
        status_baru: 'diserahkan',
        waktu: '07 Des 2026, 16:45',
        pengguna: 'Sinta Maharani',
        peran: 'Kasir',
        kendala_material: '',
      },
    ],
    media: [
      ...makeIntakePhotos('Puma Suede Classic', '05 Des 2026, 11:01', '#162660'),
      {
        id: 'MED-31-HA-1',
        jenis: 'foto',
        tahap: 'hasil_akhir',
        sudut: 'Depan',
        waktu: '07 Des 2026, 11:45',
        pengunggah: 'Rizky Ramadhan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Puma Suede Classic', tahap: 'hasil_akhir', sudut: 'Depan', accent: '#166534' }),
      },
      {
        id: 'MED-31-HA-2',
        jenis: 'foto',
        tahap: 'hasil_akhir',
        sudut: 'Samping',
        waktu: '07 Des 2026, 11:46',
        pengunggah: 'Rizky Ramadhan (Teknisi)',
        url: createShoePhotoDataUrl({ merek: 'Puma Suede Classic', tahap: 'hasil_akhir', sudut: 'Samping', accent: '#166534' }),
      },
    ],
  },
];

export const INITIAL_MATERIALS = [
  { id: 'BHN-01', nama: 'Sabun Cleaner Premium', stok: 3, satuan: 'botol', batas_minimum: 5 },
  { id: 'BHN-02', nama: 'Sikat Soft Brush', stok: 14, satuan: 'pcs', batas_minimum: 5 },
  { id: 'BHN-03', nama: 'Cairan Unyellowing', stok: 2, satuan: 'botol', batas_minimum: 4 },
  { id: 'BHN-04', nama: 'Cat Midsole Putih', stok: 1, satuan: 'kaleng', batas_minimum: 3 },
  { id: 'BHN-05', nama: 'Lem Sepatu Kuat (Reglue)', stok: 6, satuan: 'tube', batas_minimum: 4 },
  { id: 'BHN-06', nama: 'Parfum & Anti-Bakteri', stok: 11, satuan: 'botol', batas_minimum: 5 },
  { id: 'BHN-07', nama: 'Kain Microfiber', stok: 24, satuan: 'lembar', batas_minimum: 10 },
];

export const INITIAL_STOCK_MOVEMENTS = [
  {
    id: 'STK-108',
    waktu: '2026-12-08 15:18',
    id_bahan: 'BHN-04',
    nama_bahan: 'Cat Midsole Putih',
    satuan: 'kaleng',
    jenis: 'keluar',
    jumlah: 1,
    id_pesanan: 'ORD-20261208-0141',
  },
  {
    id: 'STK-107',
    waktu: '2026-12-08 15:06',
    id_bahan: 'BHN-01',
    nama_bahan: 'Sabun Cleaner Premium',
    satuan: 'botol',
    jenis: 'keluar',
    jumlah: 1,
    id_pesanan: 'ORD-20261208-0143',
  },
  {
    id: 'STK-106',
    waktu: '2026-12-08 11:12',
    id_bahan: 'BHN-03',
    nama_bahan: 'Cairan Unyellowing',
    satuan: 'botol',
    jenis: 'keluar',
    jumlah: 1,
    id_pesanan: 'ORD-20261208-0139',
  },
  {
    id: 'STK-105',
    waktu: '2026-12-08 08:30',
    id_bahan: 'BHN-06',
    nama_bahan: 'Parfum & Anti-Bakteri',
    satuan: 'botol',
    jenis: 'masuk',
    jumlah: 6,
    id_pesanan: null,
  },
  {
    id: 'STK-104',
    waktu: '2026-12-07 16:15',
    id_bahan: 'BHN-07',
    nama_bahan: 'Kain Microfiber',
    satuan: 'lembar',
    jenis: 'masuk',
    jumlah: 15,
    id_pesanan: null,
  },
  {
    id: 'STK-103',
    waktu: '2026-12-07 10:20',
    id_bahan: 'BHN-05',
    nama_bahan: 'Lem Sepatu Kuat (Reglue)',
    satuan: 'tube',
    jenis: 'keluar',
    jumlah: 1,
    id_pesanan: 'ORD-20261207-0131',
  },
  {
    id: 'STK-102',
    waktu: '2026-12-06 09:40',
    id_bahan: 'BHN-01',
    nama_bahan: 'Sabun Cleaner Premium',
    satuan: 'botol',
    jenis: 'masuk',
    jumlah: 5,
    id_pesanan: null,
  },
  {
    id: 'STK-101',
    waktu: '2026-12-06 11:02',
    id_bahan: 'BHN-04',
    nama_bahan: 'Cat Midsole Putih',
    satuan: 'kaleng',
    jenis: 'keluar',
    jumlah: 1,
    id_pesanan: 'ORD-20261208-0136',
  },
];

export const DASHBOARD_REVENUE_SERIES = {
  harian: [
    { label: '02 Des', omzet: 420000, transaksi: 7 },
    { label: '03 Des', omzet: 560000, transaksi: 9 },
    { label: '04 Des', omzet: 495000, transaksi: 8 },
    { label: '05 Des', omzet: 685000, transaksi: 11 },
    { label: '06 Des', omzet: 740000, transaksi: 12 },
    { label: '07 Des', omzet: 615000, transaksi: 10 },
    { label: '08 Des', omzet: 525000, transaksi: 8 },
  ],
  mingguan: [
    { label: 'Minggu 1', omzet: 2850000, transaksi: 44 },
    { label: 'Minggu 2', omzet: 3290000, transaksi: 51 },
    { label: 'Minggu 3', omzet: 3640000, transaksi: 56 },
    { label: 'Minggu 4', omzet: 4040000, transaksi: 65 },
  ],
};

export const TECHNICIAN_PERFORMANCE = [
  {
    id: 'USR-03',
    nama: 'Rizky Ramadhan',
    spesialisasi: 'Deep Clean & Repaint',
    rata_durasi_jam: 18.4,
    pesanan_selesai: 26,
  },
  {
    id: 'USR-06',
    nama: 'Daffa Kurniawan',
    spesialisasi: 'Unyellowing & Fast Clean',
    rata_durasi_jam: 14.2,
    pesanan_selesai: 22,
  },
  {
    id: 'USR-07',
    nama: 'Fajar Nugroho',
    spesialisasi: 'Reglue & Repaint Midsole',
    rata_durasi_jam: 21.6,
    pesanan_selesai: 17,
  },
];

// ============================================================
// Data Pengguna & Resep Awal (Akses & Inventaris)
// ============================================================

export const INITIAL_USERS = [
  {
    id: 'USR-01',
    nama: 'Hendra Wijaya',
    username: 'hendra',
    password: '123',
    peran: 'admin',
    aktif: true,
  },
  {
    id: 'USR-02',
    nama: 'Sinta Maharani',
    username: 'sinta',
    password: '123',
    peran: 'kasir',
    aktif: true,
  },
  {
    id: 'USR-03',
    nama: 'Rizky Ramadhan',
    username: 'rizky',
    password: '123',
    peran: 'teknisi',
    aktif: true,
  },
  {
    id: 'USR-04',
    nama: 'Bagas Saputra',
    username: 'bagas',
    password: '123',
    peran: 'manajer',
    aktif: true,
  },
  {
    id: 'USR-05',
    nama: 'Aulia Putri',
    username: 'aulia',
    password: '123',
    peran: 'qc',
    aktif: true,
  },
  {
    id: 'USR-06',
    nama: 'Rama Pratama',
    username: 'rama',
    password: '123',
    peran: 'kasir',
    aktif: false,
  },
];

export const INITIAL_RECIPES = {
  'SRV-01': [
    { id_bahan: 'BHN-01', jumlah: 1 },
    { id_bahan: 'BHN-02', jumlah: 1 },
    { id_bahan: 'BHN-07', jumlah: 1 },
  ],
  'SRV-02': [
    { id_bahan: 'BHN-01', jumlah: 1 },
    { id_bahan: 'BHN-07', jumlah: 1 },
  ],
  'SRV-03': [
    { id_bahan: 'BHN-04', jumlah: 1 },
    { id_bahan: 'BHN-07', jumlah: 1 },
  ],
  'SRV-04': [
    { id_bahan: 'BHN-03', jumlah: 1 },
    { id_bahan: 'BHN-07', jumlah: 1 },
  ],
  'SRV-05': [{ id_bahan: 'BHN-05', jumlah: 1 }],
};

export const INITIAL_CUSTOMERS = [
  { id: 'PLG-01', nama: 'Fajar Mahendra', whatsapp: '0813-8821-4402' },
  { id: 'PLG-02', nama: 'Nadia Putri', whatsapp: '0856-9102-3318' },
  { id: 'PLG-03', nama: 'Dewi Lestari', whatsapp: '0812-7740-9811' },
  { id: 'PLG-04', nama: 'Budi Santoso', whatsapp: '0811-2234-9012' },
  { id: 'PLG-05', nama: 'Raka Pratama', whatsapp: '0812-3456-7890' },
  { id: 'PLG-06', nama: 'Salsa Azzahra', whatsapp: '0878-5512-6601' },
  { id: 'PLG-07', nama: 'Andi Wijaya', whatsapp: '0819-4402-1190' },
];
