import { useMemo, useState } from 'react';
import { ClipboardCheckIcon, InboxIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { INITIAL_QC_QUEUE } from '../data/mockData';

export function QcQueuePage({ onNotify }) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('semua'); // 'semua' | 'ulang'
  const [simulateEmpty, setSimulateEmpty] = useState(false);

  const filteredQueue = useMemo(() => {
    if (simulateEmpty) return [];
    const q = search.trim().toLowerCase();
    return INITIAL_QC_QUEUE.filter((item) => {
      if (filterMode === 'ulang' && !item.pemeriksaan_ulang) return false;
      if (!q) return true;
      return (
        item.id_pesanan.toLowerCase().includes(q) ||
        item.merek.toLowerCase().includes(q) ||
        item.pelanggan.toLowerCase().includes(q)
      );
    });
  }, [simulateEmpty, search, filterMode]);

  const ulangCount = INITIAL_QC_QUEUE.filter((item) => item.pemeriksaan_ulang).length;

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Antrean Inspeksi QC</h2>
          <p className="card-subtitle">
            Daftar pesanan berstatus <code>inspeksi_qc</code> yang menunggu pemeriksaan kualitas.
          </p>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${simulateEmpty ? 'btn-secondary' : 'btn-outline'}`}
          onClick={() => setSimulateEmpty((prev) => !prev)}
        >
          {simulateEmpty ? 'Tampilkan Antrean' : 'Simulasikan Antrean Kosong'}
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '18px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`chip ${filterMode === 'semua' ? 'is-active' : ''}`}
            onClick={() => setFilterMode('semua')}
          >
            Semua ({INITIAL_QC_QUEUE.length})
          </button>
          <button
            type="button"
            className={`chip ${filterMode === 'ulang' ? 'is-active' : ''}`}
            onClick={() => setFilterMode('ulang')}
          >
            Pemeriksaan Ulang ({ulangCount})
          </button>
        </div>

        <div style={{ width: '280px', maxWidth: '100%' }}>
          <input
            type="search"
            className="input"
            placeholder="Cari ID pesanan, merek, pelanggan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filteredQueue.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <InboxIcon />
          </div>
          <h3>Antrean QC kosong</h3>
          <p className="card-subtitle">
            Belum ada pesanan berstatus <code>inspeksi_qc</code> yang perlu diperiksa saat ini.
          </p>
          {(simulateEmpty || search || filterMode !== 'semua') && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSimulateEmpty(false);
                setSearch('');
                setFilterMode('semua');
              }}
            >
              Reset Tampilan
            </button>
          )}
        </div>
      ) : (
        <div className="grid-2">
          {filteredQueue.map((item) => (
            <article
              key={item.id_pesanan}
              style={{
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                backgroundColor: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                    {item.id_pesanan}
                  </div>
                  <h3 style={{ fontSize: '16px', marginTop: '2px' }}>{item.merek}</h3>
                  <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                    Pelanggan: {item.pelanggan}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                  <StatusBadge status={item.status} />
                  {item.pemeriksaan_ulang && (
                    <span className="badge badge-revisi">Pemeriksaan ulang</span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {item.layanan.map((srv) => (
                  <span key={srv} className="badge badge-bone">
                    {srv}
                  </span>
                ))}
              </div>

              {item.pemeriksaan_ulang && item.catatan_revisi_sebelumnya && (
                <div
                  style={{
                    backgroundColor: 'var(--color-danger-bg)',
                    color: 'var(--color-danger-text)',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '12px',
                  }}
                >
                  <strong>Catatan revisi sebelumnya:</strong> {item.catatan_revisi_sebelumnya}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--color-border)',
                  marginTop: 'auto',
                }}
              >
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  Estimasi selesai: <strong>{item.estimasi_selesai}</strong>
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    onNotify(`Membuka layar Perbandingan Before-After untuk ${item.id_pesanan}`)
                  }
                >
                  <ClipboardCheckIcon size={16} />
                  Periksa
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
