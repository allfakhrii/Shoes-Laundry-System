import { useMemo, useState } from 'react';
import { ClockIcon, InboxIcon, RefreshIcon, SearchIcon } from '../components/Icons';
import { INITIAL_QC_QUEUE } from '../data/mockData';

export function QcQueuePage({ onNotify }) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('semua'); // 'semua' | 'baru' | 'ulang'
  const [simulateEmpty, setSimulateEmpty] = useState(false);

  const filteredQueue = useMemo(() => {
    if (simulateEmpty) return [];
    const q = search.trim().toLowerCase();
    return INITIAL_QC_QUEUE.filter((item) => {
      if (filterMode === 'ulang' && !item.pemeriksaan_ulang) return false;
      if (filterMode === 'baru' && item.pemeriksaan_ulang) return false;
      if (!q) return true;
      return (
        item.id_pesanan.toLowerCase().includes(q) ||
        item.merek.toLowerCase().includes(q) ||
        item.pelanggan.toLowerCase().includes(q)
      );
    });
  }, [simulateEmpty, search, filterMode]);

  const waitingCount = simulateEmpty ? 0 : INITIAL_QC_QUEUE.length;
  const ulangCount = simulateEmpty
    ? 0
    : INITIAL_QC_QUEUE.filter((item) => item.pemeriksaan_ulang).length;

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">Antrean QC</h2>
          <p className="page-subheading">Pesanan yang menunggu pemeriksaan kualitas</p>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${simulateEmpty ? 'btn-secondary' : 'btn-outline'}`}
          onClick={() => setSimulateEmpty((prev) => !prev)}
        >
          {simulateEmpty ? 'Tampilkan Antrean' : 'Simulasikan Kosong'}
        </button>
      </div>

      <div className="kpi-grid-2">
        <div className="kpi-card is-powder">
          <div className="kpi-icon-circle">
            <ClockIcon />
          </div>
          <div>
            <div className="kpi-label">Menunggu QC</div>
            <div className="kpi-value">{String(waitingCount).padStart(2, '0')}</div>
          </div>
        </div>

        <div className="kpi-card is-bone">
          <div className="kpi-icon-circle">
            <RefreshIcon />
          </div>
          <div>
            <div className="kpi-label">Pemeriksaan Ulang</div>
            <div className="kpi-value">{String(ulangCount).padStart(2, '0')}</div>
          </div>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="input-with-icon" style={{ flex: 1, minWidth: '240px' }}>
          <span className="input-icon-left">
            <SearchIcon />
          </span>
          <input
            type="search"
            className="input has-left-icon"
            placeholder="Cari ID Pesanan, Pelanggan, Sepatu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ width: '200px' }}>
          <select
            className="select"
            aria-label="Filter Status"
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value)}
          >
            <option value="semua">Filter Status: Semua</option>
            <option value="baru">Menunggu QC</option>
            <option value="ulang">Pemeriksaan Ulang</option>
          </select>
        </div>
      </div>

      {filteredQueue.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <InboxIcon />
          </div>
          <h3>Antrean QC kosong</h3>
          <p className="page-subheading">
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
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID Pesanan</th>
                <th>Pelanggan</th>
                <th>Sepatu</th>
                <th>Layanan</th>
                <th>Estimasi</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredQueue.map((item) => (
                <tr key={item.id_pesanan}>
                  <td style={{ fontWeight: 700, color: 'var(--color-royal-blue)', whiteSpace: 'nowrap' }}>
                    {item.id_pesanan}
                  </td>
                  <td>{item.pelanggan}</td>
                  <td style={{ fontWeight: 500 }}>{item.merek}</td>
                  <td>{item.layanan.join(', ')}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{item.estimasi_selesai}</td>
                  <td>
                    {item.pemeriksaan_ulang ? (
                      <span className="badge badge-revisi">Pemeriksaan ulang</span>
                    ) : (
                      <span className="badge badge-qc">Menunggu QC</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        onNotify(`Membuka pemeriksaan Before-After untuk ${item.id_pesanan}`)
                      }
                    >
                      Periksa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
