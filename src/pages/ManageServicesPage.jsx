import { useState } from 'react';
import { INITIAL_SERVICES, formatRupiah } from '../data/mockData';

const EMPTY_FORM = {
  name: '',
  price: '',
  durationDays: '',
};

export function ManageServicesPage({ onNotify }) {
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  function startEdit(service) {
    setEditingId(service.id);
    setForm({
      name: service.name,
      price: String(service.price),
      durationDays: String(service.durationDays),
    });
    setErrors({});
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  function validateForm() {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    const numericPrice = Number(form.price);
    const numericDuration = Number(form.durationDays);

    if (!trimmedName) {
      nextErrors.name = 'Nama layanan wajib diisi';
    } else {
      const duplicate = services.some(
        (srv) =>
          srv.name.toLowerCase() === trimmedName.toLowerCase() &&
          srv.id !== editingId
      );
      if (duplicate) {
        nextErrors.name = 'Nama layanan sudah ada';
      }
    }

    if (form.price === '' || Number.isNaN(numericPrice) || numericPrice < 0) {
      nextErrors.price = 'Harga tidak boleh negatif';
    }

    if (
      form.durationDays === '' ||
      Number.isNaN(numericDuration) ||
      numericDuration <= 0
    ) {
      nextErrors.durationDays = 'Estimasi durasi harus lebih dari 0 hari';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      durationDays: Number(form.durationDays),
    };

    if (editingId) {
      setServices((prev) =>
        prev.map((srv) => (srv.id === editingId ? { ...srv, ...payload } : srv))
      );
      onNotify(`Layanan "${payload.name}" berhasil diperbarui.`);
    } else {
      const nextNum = String(services.length + 1).padStart(2, '0');
      setServices((prev) => [...prev, { id: `SRV-${nextNum}`, ...payload }]);
      onNotify(`Layanan "${payload.name}" berhasil ditambahkan.`);
    }

    resetForm();
  }

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Daftar Layanan</h2>
            <p className="card-subtitle">
              Kelola daftar layanan, tarif standar, dan estimasi durasi pengerjaan.
            </p>
          </div>
          <span className="badge badge-antrean">{services.length} Layanan</span>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nama Layanan</th>
                <th>Harga</th>
                <th>Estimasi Durasi</th>
                <th style={{ textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {services.map((srv) => (
                <tr key={srv.id}>
                  <td style={{ fontWeight: 600 }}>{srv.name}</td>
                  <td>{formatRupiah(srv.price)}</td>
                  <td>{srv.durationDays} hari</td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => startEdit(srv)}
                    >
                      Ubah
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card-bone" style={{ marginTop: '16px', fontSize: '12px' }}>
          <strong>Catatan aturan sistem:</strong> Perubahan harga layanan tidak ikut mengubah
          harga pada rincian pesanan lama yang sudah dibuat saat transaksi.
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              {editingId ? 'Ubah Layanan' : 'Tambah Layanan Baru'}
            </h2>
            <p className="card-subtitle">
              Nama layanan harus unik, harga tidak boleh negatif, dan durasi lebih dari 0 hari.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="service-name">
              Nama Layanan
            </label>
            <input
              id="service-name"
              type="text"
              className={`input ${errors.name ? 'has-error' : ''}`}
              placeholder="Contoh: Suede Care"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="service-price">
              Harga (Rp)
            </label>
            <input
              id="service-price"
              type="number"
              className={`input ${errors.price ? 'has-error' : ''}`}
              placeholder="Contoh: 50000"
              value={form.price}
              onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
            />
            {errors.price && <span className="error-text">{errors.price}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="service-duration">
              Estimasi Durasi (hari)
            </label>
            <input
              id="service-duration"
              type="number"
              className={`input ${errors.durationDays ? 'has-error' : ''}`}
              placeholder="Contoh: 2"
              value={form.durationDays}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, durationDays: e.target.value }))
              }
            />
            {errors.durationDays && (
              <span className="error-text">{errors.durationDays}</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            {editingId && (
              <button type="button" className="btn btn-outline" onClick={resetForm}>
                Batal Ubah
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Simpan Perubahan' : 'Tambah Layanan'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
