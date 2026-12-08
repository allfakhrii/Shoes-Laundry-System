import { ORDER_STATUS_MAP, StatusBadge } from '../components/StatusBadge';

const COLOR_TOKENS = [
  {
    name: 'Royal Blue',
    hex: '#162660',
    role: 'Sidebar, heading utama, tombol CTA primer',
    textColor: '#ffffff',
  },
  {
    name: 'Powder Blue',
    hex: '#D0E6FD',
    role: 'Menu aktif, filter aktif, badge info ringan',
    textColor: '#162660',
  },
  {
    name: 'Bone',
    hex: '#F1E4D1',
    role: 'Latar hangat & sorotan panel/peringatan lembut',
    textColor: '#162660',
  },
  {
    name: 'Bone Canvas',
    hex: '#FAF6F0',
    role: 'Latar belakang halaman utama agar kartu menonjol',
    textColor: '#162660',
  },
  {
    name: 'Pure White',
    hex: '#FFFFFF',
    role: 'Kartu, tabel data, input form, dan dialog',
    textColor: '#162660',
  },
];

export function DesignSystemPage({ onNotify }) {
  function handleCopyHex(hex) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    onNotify(`Kode warna ${hex} disalin.`);
  }

  return (
    <>
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Palet Warna Utama</h2>
            <p className="card-subtitle">
              Klik kartu warna untuk menyalin kode hex ke clipboard.
            </p>
          </div>
          <span className="badge badge-bone">Acuan Komponen Tim</span>
        </div>

        <div className="grid-3">
          {COLOR_TOKENS.map((item) => (
            <button
              key={item.hex}
              type="button"
              onClick={() => handleCopyHex(item.hex)}
              style={{
                textAlign: 'left',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: 0,
                overflow: 'hidden',
                background: '#ffffff',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  backgroundColor: item.hex,
                  color: item.textColor,
                  padding: '22px 16px',
                  fontWeight: 700,
                  fontSize: '15px',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                {item.name} · {item.hex}
              </div>
              <div style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                {item.role}
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">6 Badge Status Pesanan & Penanda</h2>
              <p className="card-subtitle">
                Dipakai seragam di semua layar sesuai urutan alur pesanan.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            {Object.keys(ORDER_STATUS_MAP).map((statusKey) => (
              <StatusBadge key={statusKey} status={statusKey} />
            ))}
          </div>

          <div className="card-bone">
            <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '8px', color: 'var(--color-royal-blue)' }}>
              Badge Tambahan:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <span className="badge badge-revisi">Pemeriksaan ulang</span>
              <span className="badge badge-revisi">REVISI</span>
              <span className="badge badge-selesai">Lunas</span>
              <span className="badge badge-qc">Menipis</span>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Tombol & Tipografi</h2>
              <p className="card-subtitle">
                Heading menggunakan Plus Jakarta Sans; body & tabel menggunakan Inter.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
            <button type="button" className="btn btn-primary">
              Tombol Primer
            </button>
            <button type="button" className="btn btn-secondary">
              Tombol Sekunder
            </button>
            <button type="button" className="btn btn-outline">
              Tombol Outline
            </button>
            <button type="button" className="btn btn-danger">
              Tombol Hapus / Keluar
            </button>
            <button type="button" className="btn btn-primary" disabled>
              Nonaktif
            </button>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="ds-input-demo">
              Contoh Input & Pesan Validasi
            </label>
            <input
              id="ds-input-demo"
              className="input has-error"
              defaultValue="Deep Clean"
              readOnly
            />
            <span className="error-text">Nama layanan sudah ada</span>
          </div>
        </section>
      </div>
    </>
  );
}
