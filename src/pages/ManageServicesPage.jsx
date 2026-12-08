import { useMemo, useState } from 'react';
import { CloseIcon, EditIcon, SaveIcon, SearchIcon } from '../components/Icons';
import { INITIAL_SERVICES, formatRupiah } from '../data/mockData';

const EMPTY_FORM = {
  name: '',
  price: '',
  durationDays: '',
};

export function ManageServicesPage({
  services = INITIAL_SERVICES,
  onAddService,
  onUpdateService,
  onNotify,
}) {
  const [localServices, setLocalServices] = useState(services);
  const activeServices = onAddService ? services : localServices;

  const [search, setSearch] = useState('');
  const [panelOpen, setPanelOpen] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeServices;
    return activeServices.filter((srv) => srv.name.toLowerCase().includes(q));
  }, [activeServices, search]);

  function openCreateForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setPanelOpen(true);
  }

  function startEdit(service) {
    setEditingId(service.id);
    setForm({
      name: service.name,
      price: String(service.price),
      durationDays: String(service.durationDays),
    });
    setErrors({});
    setPanelOpen(true);
  }

  function validateForm() {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    const numericPrice = Number(form.price);
    const numericDuration = Number(form.durationDays);

    if (!trimmedName) {
      nextErrors.name = 'Nama layanan wajib diisi';
    } else {
      const duplicate = activeServices.some(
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
      if (onUpdateService) {
        onUpdateService(editingId, payload);
      } else {
        setLocalServices((prev) =>
          prev.map((srv) => (srv.id === editingId ? { ...srv, ...payload } : srv))
        );
      }
      if (onNotify) onNotify(`Layanan "${payload.name}" berhasil diperbarui.`);
    } else {
      if (onAddService) {
        onAddService(payload);
      } else {
        const nextNum = String(activeServices.length + 1).padStart(2, '0');
        setLocalServices((prev) => [...prev, { id: `SRV-${nextNum}`, ...payload }]);
      }
      if (onNotify) onNotify(`Layanan "${payload.name}" berhasil ditambahkan.`);
    }

    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">Kelola Layanan</h2>
          <p className="page-subheading">Atur layanan, harga, dan estimasi pengerjaan</p>
        </div>
      </div>

      <div className="toolbar-row">
        <button type="button" className="btn btn-primary" onClick={openCreateForm}>
          + Tambah Layanan
        </button>

        <div className="input-with-icon" style={{ width: '260px', maxWidth: '100%' }}>
          <span className="input-icon-left">
            <SearchIcon />
          </span>
          <input
            type="search"
            className="input has-left-icon"
            placeholder="Cari layanan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className={`services-layout ${panelOpen ? '' : 'is-single'}`}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nama Layanan</th>
                <th>Harga</th>
                <th>Estimasi Durasi</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredServices.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '28px', color: 'var(--color-text-muted)' }}>
                    Layanan tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredServices.map((srv) => (
                  <tr key={srv.id}>
                    <td style={{ fontWeight: 600 }}>{srv.name}</td>
                    <td>{formatRupiah(srv.price)}</td>
                    <td>{srv.durationDays} hari</td>
                    <td>
                      <span className="badge badge-antrean">Aktif</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => startEdit(srv)}
                      >
                        <EditIcon />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {panelOpen && (
          <div
            className="card-subtle"
            style={{ boxShadow: 'var(--shadow-float)', position: 'relative' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>
                {editingId ? 'Ubah Layanan' : 'Tambah Layanan'}
              </h3>
              <button
                type="button"
                aria-label="Tutup panel"
                onClick={() => setPanelOpen(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="service-name">
                  Nama Layanan
                </label>
                <input
                  id="service-name"
                  type="text"
                  className={`input ${errors.name ? 'has-error' : ''}`}
                  placeholder="Masukkan nama layanan"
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
                  placeholder="Contoh: 75000"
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
                  placeholder="Contoh: 3"
                  value={form.durationDays}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, durationDays: e.target.value }))
                  }
                />
                {errors.durationDays && (
                  <span className="error-text">{errors.durationDays}</span>
                )}
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '4px' }}>
                <SaveIcon />
                {editingId ? 'Simpan Perubahan' : 'Simpan Layanan'}
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
