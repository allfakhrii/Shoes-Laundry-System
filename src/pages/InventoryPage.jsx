import { useMemo, useState } from 'react';
import { InboxIcon, PackagePlusIcon, SearchIcon } from '../components/Icons';
import { INITIAL_MATERIALS } from '../data/mockData';

const isLowStock = (mat) => mat.stok <= mat.batas_minimum;

export function InventoryPage({
  materials = INITIAL_MATERIALS,
  onGoToStockIn,
}) {
  const [search, setSearch] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);

  const lowCount = useMemo(() => materials.filter(isLowStock).length, [materials]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((mat) => {
      if (onlyLow && !isLowStock(mat)) return false;
      if (!q) return true;
      return mat.nama.toLowerCase().includes(q);
    });
  }, [materials, search, onlyLow]);

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">Inventaris</h2>
          <p className="page-subheading">
            Daftar stok bahan, indikator ketersediaan, dan penanda stok menipis
          </p>
        </div>

        {onGoToStockIn && (
          <button type="button" className="btn btn-primary" onClick={() => onGoToStockIn('')}>
            <PackagePlusIcon size={16} />
            Tambah Stok Masuk
          </button>
        )}
      </div>

      <div className="toolbar-row">
        <button
          type="button"
          className={`btn ${onlyLow ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setOnlyLow((prev) => !prev)}
        >
          {onlyLow ? 'Tampilkan Semua' : `Filter Stok Menipis (${lowCount})`}
        </button>

        <div className="input-with-icon" style={{ width: '280px', maxWidth: '100%' }}>
          <span className="input-icon-left">
            <SearchIcon />
          </span>
          <input
            type="search"
            className="input has-left-icon"
            placeholder="Cari bahan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <InboxIcon />
          </div>
          <h3>{onlyLow && !search ? 'Tidak ada bahan menipis' : 'Bahan tidak ditemukan'}</h3>
          <p className="page-subheading">
            {onlyLow && !search
              ? 'Semua stok bahan saat ini berada di atas batas minimum.'
              : 'Tidak ada nama bahan yang sesuai dengan kata kunci pencarian.'}
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setOnlyLow(false);
              setSearch('');
            }}
          >
            Tampilkan Semua Bahan
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nama Bahan</th>
                <th>Stok</th>
                <th>Satuan</th>
                <th>Batas Minimum</th>
                <th style={{ minWidth: '150px' }}>Indikator Stok</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((mat) => {
                const low = isLowStock(mat);
                const maxScale = Math.max(mat.batas_minimum * 2, mat.stok, 1);
                const pct = Math.min(100, Math.round((mat.stok / maxScale) * 100));
                return (
                  <tr key={mat.id}>
                    <td style={{ fontWeight: 600 }}>{mat.nama}</td>
                    <td style={{ fontWeight: 700, color: low ? 'var(--color-danger-text)' : 'var(--color-royal-blue)' }}>
                      {mat.stok}
                    </td>
                    <td>{mat.satuan}</td>
                    <td>{mat.batas_minimum}</td>
                    <td>
                      <div className="progress-track" title={`${mat.stok} / batas min ${mat.batas_minimum}`}>
                        <div
                          className={`progress-fill ${low ? 'is-danger' : 'is-success'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${low ? 'badge-danger' : 'badge-selesai'}`}>
                        {low ? 'Menipis' : 'Aman'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
