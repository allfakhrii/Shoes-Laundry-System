import { useMemo, useState } from 'react';
import { INITIAL_MATERIALS, INITIAL_RECIPES, INITIAL_SERVICES } from '../data/mockData';

const EMPTY_FORM = { nama: '', stok: '', satuan: '', batas_minimum: '' };

const isWholeNumber = (value) =>
  value !== '' && Number.isInteger(Number(value)) && Number(value) >= 0;

export function ManageIngredientsPage({
  materials = INITIAL_MATERIALS,
  services = INITIAL_SERVICES,
  recipes = INITIAL_RECIPES,
  onAddMaterial,
  onUpdateMaterial,
  onUpdateRecipe,
  onNotify,
}) {
  const [tab, setTab] = useState('bahan');
  const [localMaterials, setLocalMaterials] = useState(materials);
  const [localRecipes, setLocalRecipes] = useState(recipes);

  const activeMaterials = onAddMaterial ? materials : localMaterials;
  const activeRecipes = onUpdateRecipe ? recipes : localRecipes;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const [serviceId, setServiceId] = useState(services[0]?.id ?? '');
  const [newBahanId, setNewBahanId] = useState('');
  const [newJumlah, setNewJumlah] = useState(1);

  const materialsById = useMemo(
    () => Object.fromEntries(activeMaterials.map((m) => [m.id, m])),
    [activeMaterials]
  );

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
      activeMaterials.some(
        (m) => m.id !== editingId && m.nama.toLowerCase() === nama.toLowerCase()
      )
    ) {
      result.nama = 'Nama bahan sudah ada';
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
      if (onUpdateMaterial) {
        onUpdateMaterial(editingId, data);
      } else {
        setLocalMaterials((prev) =>
          prev.map((m) => (m.id === editingId ? { ...m, ...data } : m))
        );
      }
      if (onNotify) onNotify(`Bahan "${data.nama}" berhasil diperbarui.`);
    } else {
      if (onAddMaterial) {
        onAddMaterial(data);
      } else {
        const nextId = `BHN-${String(activeMaterials.length + 1).padStart(2, '0')}`;
        setLocalMaterials((prev) => [...prev, { id: nextId, ...data }]);
      }
      if (onNotify) onNotify(`Bahan "${data.nama}" berhasil ditambahkan.`);
    }
    closeModal();
  };

  const currentServiceId = services.some((s) => s.id === serviceId)
    ? serviceId
    : services[0]?.id ?? '';
  const recipe = activeRecipes[currentServiceId] ?? [];
  const availableMaterials = activeMaterials.filter(
    (m) => !recipe.some((r) => r.id_bahan === m.id)
  );

  const saveRecipeItems = (items) => {
    if (onUpdateRecipe) {
      onUpdateRecipe(currentServiceId, items);
    } else {
      setLocalRecipes((prev) => ({ ...prev, [currentServiceId]: items }));
    }
  };

  const changeJumlah = (idBahan, value) => {
    const jumlah = Math.max(1, Math.floor(Number(value)) || 1);
    saveRecipeItems(recipe.map((r) => (r.id_bahan === idBahan ? { ...r, jumlah } : r)));
  };

  const removeFromRecipe = (idBahan) =>
    saveRecipeItems(recipe.filter((r) => r.id_bahan !== idBahan));

  const addToRecipe = () => {
    if (!newBahanId) return;
    const jumlah = Math.max(1, Math.floor(Number(newJumlah)) || 1);
    saveRecipeItems([...recipe, { id_bahan: newBahanId, jumlah }]);
    setNewBahanId('');
    setNewJumlah(1);
    if (onNotify) onNotify('Bahan berhasil ditambahkan ke resep layanan.');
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
                {activeMaterials.map((mat) => (
                  <tr key={mat.id}>
                    <td style={{ fontWeight: 700, color: 'var(--color-royal-blue)' }}>{mat.id}</td>
                    <td style={{ fontWeight: 600 }}>{mat.nama}</td>
                    <td>{mat.stok}</td>
                    <td>{mat.satuan}</td>
                    <td>{mat.batas_minimum}</td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(mat)}>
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

      {tab === 'resep' && (
        <>
          <div className="form-group" style={{ maxWidth: '320px' }}>
            <label className="form-label" htmlFor="resep-service">
              Pilih Layanan
            </label>
            <select
              id="resep-service"
              className="select"
              value={currentServiceId}
              onChange={(e) => setServiceId(e.target.value)}
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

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
                    <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--color-text-muted)' }}>
                      Belum ada bahan di resep layanan ini.
                    </td>
                  </tr>
                ) : (
                  recipe.map((r) => {
                    const mat = materialsById[r.id_bahan];
                    return (
                      <tr key={r.id_bahan}>
                        <td style={{ fontWeight: 600 }}>{mat ? mat.nama : r.id_bahan}</td>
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
                            className="btn btn-outline btn-sm"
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
              className="select"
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

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={closeModal}>
          <form
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            noValidate
          >
            <h3 style={{ fontSize: '18px' }}>
              {editingId ? 'Ubah Bahan' : 'Tambah Bahan'}
            </h3>

            <div className="form-group">
              <label className="form-label" htmlFor="ing-nama">Nama bahan</label>
              <input
                id="ing-nama"
                className={`input ${errors.nama ? 'has-error' : ''}`}
                value={form.nama}
                onChange={handleChange('nama')}
              />
              {errors.nama && <span className="error-text">{errors.nama}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ing-stok">Stok</label>
              <input
                id="ing-stok"
                type="number"
                className={`input ${errors.stok ? 'has-error' : ''}`}
                value={form.stok}
                onChange={handleChange('stok')}
              />
              {errors.stok && <span className="error-text">{errors.stok}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ing-satuan">Satuan</label>
              <input
                id="ing-satuan"
                className={`input ${errors.satuan ? 'has-error' : ''}`}
                value={form.satuan}
                onChange={handleChange('satuan')}
                placeholder="Contoh: botol, pcs, kaleng"
              />
              {errors.satuan && <span className="error-text">{errors.satuan}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ing-min">Batas minimum</label>
              <input
                id="ing-min"
                type="number"
                className={`input ${errors.batas_minimum ? 'has-error' : ''}`}
                value={form.batas_minimum}
                onChange={handleChange('batas_minimum')}
              />
              {errors.batas_minimum && <span className="error-text">{errors.batas_minimum}</span>}
            </div>

            <div className="modal-actions">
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
