import { useMemo, useState } from 'react';
import { InboxIcon } from '../components/Icons';
import { INITIAL_ACTIVITY_LOGS } from '../data/mockData';

const ACTION_OPTIONS = [
  'Semua',
  'login',
  'logout',
  'tambah_data',
  'ubah_data',
  'hapus_data',
];

const ACTION_BADGE_MAP = {
  login: 'badge-antrean',
  logout: 'badge-diserahkan',
  tambah_data: 'badge-selesai',
  ubah_data: 'badge-cuci',
  hapus_data: 'badge-danger',
};

const PAGE_SIZE = 5;

export function ActivityLogPage({ logs = INITIAL_ACTIVITY_LOGS }) {
  const [userFilter, setUserFilter] = useState('Semua');
  const [actionFilter, setActionFilter] = useState('Semua');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [simulateEmpty, setSimulateEmpty] = useState(false);

  const userOptions = useMemo(() => {
    const names = Array.from(new Set(logs.map((item) => item.pengguna)));
    return ['Semua', ...names];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    if (simulateEmpty) return [];
    return logs.filter((row) => {
      if (userFilter !== 'Semua' && row.pengguna !== userFilter) return false;
      if (actionFilter !== 'Semua' && row.aksi !== actionFilter) return false;
      if (startDate && row.tanggal < startDate) return false;
      if (endDate && row.tanggal > endDate) return false;
      return true;
    });
  }, [logs, simulateEmpty, userFilter, actionFilter, startDate, endDate]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLogs = filteredLogs.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function resetFilters() {
    setUserFilter('Semua');
    setActionFilter('Semua');
    setStartDate('');
    setEndDate('');
    setSimulateEmpty(false);
    setCurrentPage(1);
  }

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">Log Aktivitas</h2>
          <p className="page-subheading">
            Riwayat login, logout, dan perubahan data oleh seluruh pengguna sistem
          </p>
        </div>

        <button
          type="button"
          className={`btn btn-sm ${simulateEmpty ? 'btn-secondary' : 'btn-outline'}`}
          onClick={() => {
            setSimulateEmpty((prev) => !prev);
            setCurrentPage(1);
          }}
        >
          {simulateEmpty ? 'Tampilkan Data' : 'Simulasikan Kosong'}
        </button>
      </div>

      <div
        style={{
          backgroundColor: 'var(--color-bone-soft)',
          borderRadius: 'var(--radius-md)',
          padding: '14px 16px',
          border: '1px solid rgba(22, 38, 96, 0.06)',
        }}
      >
        <div className="filter-bar">
          <div className="form-group">
            <label className="form-label" htmlFor="filter-user">
              Pengguna
            </label>
            <select
              id="filter-user"
              className="select"
              value={userFilter}
              onChange={(e) => {
                setUserFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              {userOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-action">
              Aksi
            </label>
            <select
              id="filter-action"
              className="select"
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              {ACTION_OPTIONS.map((aksi) => (
                <option key={aksi} value={aksi}>
                  {aksi}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-start">
              Dari Tanggal
            </label>
            <input
              id="filter-start"
              type="date"
              className="input"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-end">
              Sampai Tanggal
            </label>
            <input
              id="filter-end"
              type="date"
              className="input"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <button type="button" className="btn btn-outline" onClick={resetFilters}>
            Reset Filter
          </button>
        </div>
      </div>

      {paginatedLogs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <InboxIcon />
          </div>
          <h3>Data log aktivitas kosong</h3>
          <p className="page-subheading">
            Belum ada catatan aktivitas yang sesuai dengan filter yang dipilih.
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            Reset Filter
          </button>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Pengguna</th>
                  <th>Peran</th>
                  <th>Aksi</th>
                  <th>Tabel Terkait</th>
                  <th>ID Data</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.map((row) => (
                  <tr key={row.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{row.waktu}</td>
                    <td style={{ fontWeight: 600 }}>{row.pengguna}</td>
                    <td>
                      <span className="badge badge-bone">{row.peran}</span>
                    </td>
                    <td>
                      <span className={`badge ${ACTION_BADGE_MAP[row.aksi] ?? 'badge-diserahkan'}`}>
                        {row.aksi}
                      </span>
                    </td>
                    <td>
                      <code>{row.tabel_terkait}</code>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--color-royal-blue)' }}>{row.id_data}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              Menampilkan {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredLogs.length)} dari {filteredLogs.length} aktivitas
            </span>
            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  className={`btn btn-sm ${pageNum === safePage ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Berikutnya
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
