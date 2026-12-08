import { useMemo, useState } from 'react';
import { SearchIcon } from '../components/Icons';
import { INITIAL_MATERIALS } from '../data/mockData';

const DEFAULT_MIN_STOCK = 10;
const getMinStock = (mat) => mat.stok_minimum ?? DEFAULT_MIN_STOCK;

const isLowStock = (mat) => mat.stok <= getMinStock(mat);

export function InventoryPage({ materials = INITIAL_MATERIALS }) {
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
            Daftar stok bahan dan penanda stok yang menipis
          </p>
        </div>
      </div>

      <div className="toolbar-row">
        <button
          type="button"
          className={`btn ${onlyLow ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setOnlyLow((prev) => !prev)}
        >
          {onlyLow ? 'Tampilkan Semua' : `Stok Menipis (${lowCount})`}
        </button>

        <div className="input-with-icon" style={{ width: '260px', maxWidth: '100%' }}>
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

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Nama Bahan</th>
              <th>Stok</th>
              <th>Satuan</th>
              <th>Batas Minimum</th>
              <th>Status</th>
            </tr>
          </thead>

                    <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center' }}>
                  Tidak ada bahan yang cocok.
                </td>
              </tr>
            ) : (
              filtered.map((mat) => {
                const low = isLowStock(mat);
                return (
                  <tr key={mat.id}>
                    <td>{mat.nama}</td>
                    <td>{mat.stok}</td>
                    <td>{mat.satuan}</td>
                    <td>{getMinStock(mat)}</td>
                    <td>
                      <span className={`badge ${low ? 'badge-danger' : 'badge-success'}`}>
                        {low ? 'Stok Menipis' : 'Aman'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}