import { useMemo, useState } from 'react';
import { INITIAL_MATERIALS, INITIAL_SERVICES } from '../data/mockData';

// Resep awal: bahan apa dan berapa banyak yang dipakai tiap layanan.
// Angkanya contoh, sesuaikan dengan kebutuhan kelompok.
const INITIAL_RECIPES = {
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

const EMPTY_FORM = { nama: '', stok: '', satuan: '', batas_minimum: '' };

const isWholeNumber = (value) =>
  value !== '' && Number.isInteger(Number(value)) && Number(value) >= 0;

const nextMaterialId = (materials) => {
  const max = materials.reduce((acc, m) => {
    const n = parseInt(m.id.replace('BHN-', ''), 10);
    return Number.isNaN(n) ? acc : Math.max(acc, n);
  }, 0);
  return `BHN-${String(max + 1).padStart(2, '0')}`;
};

const errorStyle = { color: '#b91c1c', fontSize: '12px', marginTop: '4px' };
const labelStyle = { display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 };

export function ManageIngredientsPage() {
  const [tab, setTab] = useState('bahan');
  const [materials, setMaterials] = useState(INITIAL_MATERIALS);
  const [recipes, setRecipes] = useState(INITIAL_RECIPES);

  // --- state modal tambah/ubah bahan ---
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // --- state tab resep ---
  const [serviceId, setServiceId] = useState(INITIAL_SERVICES[0].id);
  const [newBahanId, setNewBahanId] = useState('');
  const [newJumlah, setNewJumlah] = useState(1);

  const materialsById = useMemo(
    () => Object.fromEntries(materials.map((m) => [m.id, m])),
    [materials],
  );

  // ---------- Bahan ----------
  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (mat) => {
    setEditingId(mat.id);
    setForm({
      nama: mat.nama,
      stok: String(mat.stok),
      satuan: mat.satuan,
      batas_minimum: String(mat.batas_minimum),
    });
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    const result = {};
    const nama = form.nama.trim();
    if (!nama) {
      result.nama = 'Nama bahan wajib diisi.';
    } else if (
      materials.some((m) => m.id !== editingId && m.nama.toLowerCase() === nama.toLowerCase())
    ) {
      result.nama = 'Nama bahan sudah ada.';
    }
    if (!form.satuan.trim()) result.satuan = 'Satuan wajib diisi.';
    if (!isWholeNumber(form.stok)) result.stok = 'Stok harus bilangan bulat 0 atau lebih.';
    if (!isWholeNumber(form.batas_minimum)) {
      result.batas_minimum = 'Batas minimum harus bilangan bulat 0 atau lebih.';
    }
    return result;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = validate();
    setErrors(result);
    if (Object.keys(result).length > 0) return;

    const data = {
      nama: form.nama.trim(),
      stok: Number(form.stok),
      satuan: form.satuan.trim(),
      batas_minimum: Number(form.batas_minimum),
    };

    if (editingId) {
      setMaterials((prev) => prev.map((m) => (m.id === editingId ? { ...m, ...data } : m)));
    } else {
      setMaterials((prev) => [...prev, { id: nextMaterialId(prev), ...data }]);
    }
    closeModal();
  };

  // ---------- Resep ----------
  const recipe = recipes[serviceId] ?? [];
  const availableMaterials = materials.filter((m) => !recipe.some((r) => r.id_bahan === m.id));

  const updateRecipe = (items) => setRecipes((prev) => ({ ...prev, [serviceId]: items }));

  const changeJumlah = (idBahan, value) => {
    const jumlah = Math.max(1, Math.floor(Number(value)) || 1);
    updateRecipe(recipe.map((r) => (r.id_bahan === idBahan ? { ...r, jumlah } : r)));
  };

  const removeFromRecipe = (idBahan) => updateRecipe(recipe.filter((r) => r.id_bahan !== idBahan));

  const addToRecipe = () => {
    if (!newBahanId) return;
    const jumlah = Math.max(1, Math.floor(Number(newJumlah)) || 1);
    updateRecipe([...recipe, { id_bahan: newBahanId, jumlah }]);
    setNewBahanId('');
    setNewJumlah(1);
  };

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">Kelola Bahan Baku</h2>
          <p className="page-subheading">
            Tambah atau ubah bahan, serta atur resep pemakaian bahan per layanan
          </p>
        </div>
      </div>

      <div className="toolbar-row">
        <button
          type="button"
          className={`btn ${tab === 'bahan' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTab('bahan')}
        >
          Daftar Bahan
        </button>
        <button
          type="button"
          className={`btn ${tab === 'resep' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTab('resep')}
        >
          Resep per Layanan
        </button>
      </div>

      {/* ================= TAB BAHAN ================= */}
      {tab === 'bahan' && (
        <>
          <div className="toolbar-row">
            <button type="button" className="btn btn-primary" onClick={openAdd}>
              + Tambah Bahan
            </button>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama Bahan</th>
                  <th>Stok</th>
                  <th>Satuan</th>
                  <th>Batas Minimum</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {materials.map((mat) => (
                  <tr key={mat.id}>
                    <td>{mat.id}</td>
                    <td>{mat.nama}</td>
                    <td>{mat.stok}</td>
                    <td>{mat.satuan}</td>
                    <td>{mat.batas_minimum}</td>
                    <td>
                      <button type="button" className="btn btn-outline" onClick={() => openEdit(mat)}>
                        Ubah
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ================= TAB RESEP ================= */}
      {tab === 'resep' && (
        <>
          <label style={{ ...labelStyle, maxWidth: '320px' }}>
            Pilih layanan
            <select className="input" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              {INITIAL_SERVICES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Bahan</th>
                  <th>Jumlah per Pesanan</th>
                  <th>Satuan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {recipe.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center' }}>
                      Belum ada bahan di resep layanan ini.
                    </td>
                  </tr>
                ) : (
                  recipe.map((r) => {
                    const mat = materialsById[r.id_bahan];
                    return (
                      <tr key={r.id_bahan}>
                        <td>{mat ? mat.nama : r.id_bahan}</td>
                        <td>
                          <input
                            type="number"
                            min={1}
                            className="input"
                            style={{ width: '90px' }}
                            value={r.jumlah}
                            onChange={(e) => changeJumlah(r.id_bahan, e.target.value)}
                          />
                        </td>
                        <td>{mat ? mat.satuan : '-'}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => removeFromRecipe(r.id_bahan)}
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="toolbar-row">
            <select
              className="input"
              style={{ width: '260px' }}
              value={newBahanId}
              onChange={(e) => setNewBahanId(e.target.value)}
            >
              <option value="">Pilih bahan untuk ditambahkan...</option>
              {availableMaterials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nama}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              className="input"
              style={{ width: '90px' }}
              value={newJumlah}
              onChange={(e) => setNewJumlah(e.target.value)}
            />
            <button type="button" className="btn btn-primary" onClick={addToRecipe} disabled={!newBahanId}>
              Tambah ke Resep
            </button>
          </div>
        </>
      )}

      {/* ================= MODAL TAMBAH/UBAH BAHAN ================= */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onClick={closeModal}
        >
          <form
            className="card"
            style={{ width: '420px', maxWidth: '92vw', display: 'flex', flexDirection: 'column', gap: '14px' }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            noValidate
          >
            <h3 className="page-heading" style={{ fontSize: '18px' }}>
              {editingId ? 'Ubah Bahan' : 'Tambah Bahan'}
            </h3>

            <label style={labelStyle}>
              Nama bahan
              <input className="input" value={form.nama} onChange={handleChange('nama')} />
              {errors.nama && <span style={errorStyle}>{errors.nama}</span>}
            </label>

            <label style={labelStyle}>
              Stok
              <input type="number" className="input" value={form.stok} onChange={handleChange('stok')} />
              {errors.stok && <span style={errorStyle}>{errors.stok}</span>}
            </label>

            <label style={labelStyle}>
              Satuan
              <input className="input" value={form.satuan} onChange={handleChange('satuan')} />
              {errors.satuan && <span style={errorStyle}>{errors.satuan}</span>}
            </label>

            <label style={labelStyle}>
              Batas minimum
              <input
                type="number"
                className="input"
                value={form.batas_minimum}
                onChange={handleChange('batas_minimum')}
              />
              {errors.batas_minimum && <span style={errorStyle}>{errors.batas_minimum}</span>}
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" className="btn btn-outline" onClick={closeModal}>
                Batal
              </button>
              <button type="submit" className="btn btn-primary">
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}