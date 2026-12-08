import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  InboxIcon,
  PackagePlusIcon,
  SaveIcon,
  SearchIcon,
} from '../components/Icons';

function getDefaultDateTimeLocal() {
  return '2026-12-08T18:15';
}

function formatDateTimeDisplay(datetimeLocal) {
  if (!datetimeLocal) return '2026-12-08 18:15';
  return datetimeLocal.replace('T', ' ');
}

export function StockInHistoryPage({
  materials,
  movements,
  preselectedMaterialId,
  onAddStockIn,
  onOpenOrderDetail,
}) {
  const [activeTab, setActiveTab] = useState('form'); // 'form' | 'history'
  const [selectedMaterialId, setSelectedMaterialId] = useState(
    preselectedMaterialId || materials[0]?.id || ''
  );
  const [quantity, setQuantity] = useState('');
  const [waktu, setWaktu] = useState(getDefaultDateTimeLocal);
  const [errors, setErrors] = useState({});

  // Filter untuk Tab Riwayat
  const [typeFilter, setTypeFilter] = useState('semua'); // 'semua' | 'masuk' | 'keluar'
  const [materialFilter, setMaterialFilter] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (preselectedMaterialId) {
      setSelectedMaterialId(preselectedMaterialId);
      setActiveTab('form');
    }
  }, [preselectedMaterialId]);

  const selectedMaterial = useMemo(
    () => materials.find((m) => m.id === selectedMaterialId) ?? materials[0],
    [materials, selectedMaterialId]
  );

  const numericQty = Number(quantity);
  const previewNextStock =
    selectedMaterial && !Number.isNaN(numericQty) && numericQty > 0
      ? selectedMaterial.stok + numericQty
      : selectedMaterial?.stok ?? 0;

  const filteredMovements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return movements.filter((row) => {
      if (typeFilter !== 'semua' && row.jenis !== typeFilter) return false;
      if (materialFilter !== 'semua' && row.id_bahan !== materialFilter) return false;
      if (!q) return true;
      return (
        row.nama_bahan.toLowerCase().includes(q) ||
        (row.id_pesanan && row.id_pesanan.toLowerCase().includes(q))
      );
    });
  }, [movements, typeFilter, materialFilter, searchQuery]);

  const totalMasukCount = useMemo(
    () => movements.filter((m) => m.jenis === 'masuk').length,
    [movements]
  );
  const totalKeluarCount = useMemo(
    () => movements.filter((m) => m.jenis === 'keluar').length,
    [movements]
  );

  function validateForm() {
    const nextErrors = {};
    if (!selectedMaterialId) {
      nextErrors.material = 'Pilih bahan baku terlebih dahulu.';
    }

    const qty = Number(quantity);
    if (quantity === '' || Number.isNaN(qty) || qty <= 0) {
      nextErrors.quantity = 'Jumlah harus lebih dari 0';
    }

    if (!waktu) {
      nextErrors.waktu = 'Waktu pencatatan wajib diisi.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validateForm()) return;

    onAddStockIn({
      id_bahan: selectedMaterialId,
      jumlah: Number(quantity),
      waktu: formatDateTimeDisplay(waktu),
    });

    setQuantity('');
    setErrors({});
  }

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">Tambah Stok Masuk &amp; Riwayat</h2>
          <p className="page-subheading">
            Catat penambahan stok bahan baku dan pantau riwayat pergerakan stok masuk maupun keluar
          </p>
        </div>

        <div className="tab-group" role="tablist" aria-label="Mode Stok">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'form'}
            className={`tab-btn ${activeTab === 'form' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('form')}
          >
            <PackagePlusIcon size={15} />
            Tambah Stok Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'history'}
            className={`tab-btn ${activeTab === 'history' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            Riwayat Pergerakan ({movements.length})
          </button>
        </div>
      </div>

      {activeTab === 'form' ? (
        <div className="two-col-weighted">
          {/* Form Input Stok Masuk */}
          <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 className="section-card-title">Form Tambah Stok Masuk</h3>
              <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                Menyimpan form akan menambah baris <code>pergerakan_stok</code> dan memperbarui{' '}
                <code>bahan_baku.stok</code> sekaligus.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div className="form-group">
                <label className="form-label" htmlFor="stock-material">
                  Bahan Baku
                </label>
                <select
                  id="stock-material"
                  className="select"
                  value={selectedMaterialId}
                  onChange={(e) => {
                    setSelectedMaterialId(e.target.value);
                    setErrors((prev) => ({ ...prev, material: undefined }));
                  }}
                >
                  {materials.map((mat) => {
                    const isLow = mat.stok <= mat.batas_minimum;
                    return (
                      <option key={mat.id} value={mat.id}>
                        {mat.nama} — Stok: {mat.stok} {mat.satuan}
                        {isLow ? ' (Menipis)' : ''}
                      </option>
                    );
                  })}
                </select>
                {errors.material && <span className="error-text">{errors.material}</span>}
              </div>

              <div className="two-col-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="stock-quantity">
                    Jumlah Masuk ({selectedMaterial?.satuan ?? 'unit'})
                  </label>
                  <input
                    id="stock-quantity"
                    type="number"
                    className={`input ${errors.quantity ? 'has-error' : ''}`}
                    placeholder="Contoh: 10"
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                      if (errors.quantity) {
                        setErrors((prev) => ({ ...prev, quantity: undefined }));
                      }
                    }}
                  />
                  {errors.quantity && <span className="error-text">{errors.quantity}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="stock-time">
                    Waktu Pencatatan
                  </label>
                  <input
                    id="stock-time"
                    type="datetime-local"
                    className={`input ${errors.waktu ? 'has-error' : ''}`}
                    value={waktu}
                    onChange={(e) => {
                      setWaktu(e.target.value);
                      if (errors.waktu) {
                        setErrors((prev) => ({ ...prev, waktu: undefined }));
                      }
                    }}
                  />
                  {errors.waktu && <span className="error-text">{errors.waktu}</span>}
                </div>
              </div>

              {selectedMaterial && (
                <div
                  style={{
                    backgroundColor: 'var(--color-powder-blue-soft)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '12px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    fontSize: '13px',
                  }}
                >
                  <div className="receipt-row">
                    <span>Stok Saat Ini</span>
                    <strong>
                      {selectedMaterial.stok} {selectedMaterial.satuan} (Min.{' '}
                      {selectedMaterial.batas_minimum})
                    </strong>
                  </div>
                  <div className="receipt-row">
                    <span>Estimasi Stok Setelah Masuk</span>
                    <strong style={{ color: 'var(--color-success-text)' }}>
                      {previewNextStock} {selectedMaterial.satuan}
                    </strong>
                  </div>
                </div>
              )}

              <div className="action-group" style={{ justifyContent: 'flex-end', marginTop: '4px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setActiveTab('history')}
                >
                  Lihat Riwayat
                </button>
                <button type="submit" className="btn btn-primary">
                  <SaveIcon />
                  Simpan Stok Masuk
                </button>
              </div>
            </form>
          </div>

          {/* Panel Ringkas Kondisi Bahan Baku Saat Ini */}
          <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="section-card-header" style={{ marginBottom: 0 }}>
              <h3 className="section-card-title">Status Bahan Terpilih &amp; Menipis</h3>
              <span className="badge badge-danger">
                {materials.filter((m) => m.stok <= m.batas_minimum).length} Menipis
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {materials.map((mat) => {
                const isLow = mat.stok <= mat.batas_minimum;
                const isSelected = mat.id === selectedMaterial?.id;
                const pct = Math.min(100, Math.round((mat.stok / Math.max(1, mat.batas_minimum * 2)) * 100));
                return (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => setSelectedMaterialId(mat.id)}
                    style={{
                      border: `1px solid ${isSelected ? 'var(--color-royal-blue)' : 'var(--color-border)'}`,
                      backgroundColor: isSelected ? 'var(--color-powder-blue-soft)' : 'var(--color-surface)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '10px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '13px', color: 'var(--color-royal-blue)' }}>
                        {mat.nama}
                      </strong>
                      {isLow ? (
                        <span className="badge badge-danger" style={{ fontSize: '11px', padding: '2px 8px' }}>
                          Menipis
                        </span>
                      ) : (
                        <span className="badge badge-selesai" style={{ fontSize: '11px', padding: '2px 8px' }}>
                          Aman
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                      <span>
                        Stok: <strong>{mat.stok}</strong> {mat.satuan}
                      </span>
                      <span>Batas min: {mat.batas_minimum} {mat.satuan}</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${isLow ? 'is-danger' : 'is-success'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Tab Riwayat Pergerakan Stok */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="kpi-grid-2">
            <div className="kpi-card is-success">
              <div className="kpi-icon-circle" style={{ color: 'var(--color-success-text)' }}>
                <ArrowDownLeftIcon size={22} />
              </div>
              <div>
                <div className="kpi-label">Total Transaksi Stok Masuk</div>
                <div className="kpi-value">{String(totalMasukCount).padStart(2, '0')}</div>
              </div>
            </div>

            <div className="kpi-card is-bone">
              <div className="kpi-icon-circle" style={{ color: 'var(--color-warning-text)' }}>
                <ArrowUpRightIcon size={22} />
              </div>
              <div>
                <div className="kpi-label">Total Transaksi Stok Keluar</div>
                <div className="kpi-value">{String(totalKeluarCount).padStart(2, '0')}</div>
              </div>
            </div>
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
                <label className="form-label" htmlFor="history-search">
                  Cari Bahan / ID Pesanan
                </label>
                <div className="input-with-icon">
                  <span className="input-icon-left">
                    <SearchIcon />
                  </span>
                  <input
                    id="history-search"
                    type="search"
                    className="input has-left-icon"
                    placeholder="Contoh: Cat Midsole atau ORD-..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="history-type">
                  Jenis Pergerakan
                </label>
                <select
                  id="history-type"
                  className="select"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="semua">Semua (Masuk &amp; Keluar)</option>
                  <option value="masuk">Masuk</option>
                  <option value="keluar">Keluar</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="history-material">
                  Bahan Baku
                </label>
                <select
                  id="history-material"
                  className="select"
                  value={materialFilter}
                  onChange={(e) => setMaterialFilter(e.target.value)}
                >
                  <option value="semua">Semua Bahan</option>
                  {materials.map((mat) => (
                    <option key={mat.id} value={mat.id}>
                      {mat.nama}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setTypeFilter('semua');
                  setMaterialFilter('semua');
                  setSearchQuery('');
                }}
              >
                Reset Filter
              </button>
            </div>
          </div>

          {filteredMovements.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <InboxIcon />
              </div>
              <h3>Riwayat pergerakan stok kosong</h3>
              <p className="page-subheading">
                Tidak ditemukan riwayat pergerakan stok sesuai filter yang dipilih.
              </p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Bahan</th>
                    <th>Jenis</th>
                    <th>Jumlah</th>
                    <th>Pesanan Terkait</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovements.map((row) => {
                    const isIn = row.jenis === 'masuk';
                    return (
                      <tr key={row.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>{row.waktu}</td>
                        <td style={{ fontWeight: 600 }}>{row.nama_bahan}</td>
                        <td>
                          <span className={`badge ${isIn ? 'badge-selesai' : 'badge-revisi'}`}>
                            {isIn ? <ArrowDownLeftIcon size={13} /> : <ArrowUpRightIcon size={13} />}
                            {isIn ? 'Masuk' : 'Keluar'}
                          </span>
                        </td>
                        <td>
                          <strong
                            style={{
                              color: isIn ? 'var(--color-success-text)' : 'var(--color-danger-text)',
                            }}
                          >
                            {isIn ? '+' : '-'}
                            {row.jumlah} {row.satuan}
                          </strong>
                        </td>
                        <td>
                          {row.id_pesanan ? (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ padding: '4px 10px', fontSize: '12px' }}
                              onClick={() => onOpenOrderDetail(row.id_pesanan)}
                            >
                              {row.id_pesanan}
                            </button>
                          ) : (
                            <span style={{ color: 'var(--color-text-muted)' }}>— (Restok Manual)</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
