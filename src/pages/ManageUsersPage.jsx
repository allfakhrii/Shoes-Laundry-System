import { useMemo, useState } from 'react';
import { CloseIcon, EditIcon, EyeIcon, EyeOffIcon, InboxIcon, SearchIcon } from '../components/Icons';
import { INITIAL_USERS } from '../data/mockData';

const ROLE_OPTIONS = ['kasir', 'teknisi', 'qc', 'manajer', 'admin'];

const EMPTY_FORM = {
  nama: '',
  username: '',
  password: '',
  peran: 'kasir',
  aktif: true,
};

export function ManageUsersPage({
  users = INITIAL_USERS,
  onAddUser,
  onUpdateUser,
  onToggleUserStatus,
  onNotify,
}) {
  const [localUsers, setLocalUsers] = useState(users);
  const activeUsers = onAddUser ? users : localUsers;

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('semua');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [confirmDeactivateUser, setConfirmDeactivateUser] = useState(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeUsers.filter((u) => {
      if (roleFilter !== 'semua' && u.peran !== roleFilter) return false;
      if (!q) return true;
      return (
        u.nama.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
      );
    });
  }, [activeUsers, search, roleFilter]);

  function openAddModal() {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setShowPassword(false);
    setErrors({});
    setFormOpen(true);
  }

  function openEditModal(user) {
    setEditingUser(user);
    setForm({
      nama: user.nama,
      username: user.username,
      password: user.password ?? '',
      peran: user.peran,
      aktif: user.aktif,
    });
    setShowPassword(false);
    setErrors({});
    setFormOpen(true);
  }

  function validate() {
    const next = {};
    const cleanName = form.nama.trim();
    const cleanUsername = form.username.trim().toLowerCase();

    if (!cleanName) {
      next.nama = 'Nama wajib diisi';
    }

    if (!cleanUsername) {
      next.username = 'Username wajib diisi';
    } else {
      const duplicate = activeUsers.some(
        (u) =>
          u.username.toLowerCase() === cleanUsername &&
          u.id !== editingUser?.id
      );
      if (duplicate) {
        next.username = 'Username sudah dipakai';
      }
    }

    if (!editingUser && !form.password) {
      next.password = 'Password wajib diisi';
    }

    if (!ROLE_OPTIONS.includes(form.peran)) {
      next.peran = 'Peran tidak valid';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      nama: form.nama.trim(),
      username: form.username.trim().toLowerCase(),
      password: form.password || editingUser?.password || '123',
      peran: form.peran,
      aktif: Boolean(form.aktif),
    };

    if (editingUser) {
      if (onUpdateUser) {
        onUpdateUser(editingUser.id, payload);
      } else {
        setLocalUsers((prev) =>
          prev.map((u) => (u.id === editingUser.id ? { ...u, ...payload } : u))
        );
      }
      if (onNotify) onNotify(`Data pengguna "${payload.nama}" berhasil diperbarui.`);
    } else {
      if (onAddUser) {
        onAddUser(payload);
      } else {
        const nextNum = String(activeUsers.length + 1).padStart(2, '0');
        setLocalUsers((prev) => [...prev, { id: `USR-${nextNum}`, ...payload }]);
      }
      if (onNotify) onNotify(`Pengguna "${payload.nama}" berhasil ditambahkan.`);
    }

    setFormOpen(false);
  }

  function handleToggleActive(user) {
    if (user.aktif) {
      setConfirmDeactivateUser(user);
      return;
    }

    if (onToggleUserStatus) {
      onToggleUserStatus(user.id, true);
    } else {
      setLocalUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, aktif: true } : u))
      );
    }
    if (onNotify) onNotify(`Akun "${user.nama}" diaktifkan kembali.`);
  }

  function confirmDeactivate() {
    if (!confirmDeactivateUser) return;
    if (onToggleUserStatus) {
      onToggleUserStatus(confirmDeactivateUser.id, false);
    } else {
      setLocalUsers((prev) =>
        prev.map((u) =>
          u.id === confirmDeactivateUser.id ? { ...u, aktif: false } : u
        )
      );
    }
    if (onNotify) onNotify(`Akun "${confirmDeactivateUser.nama}" telah dinonaktifkan.`);
    setConfirmDeactivateUser(null);
  }

  return (
    <>
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="page-header-block">
          <div>
            <h2 className="page-heading">Kelola Pengguna</h2>
            <p className="page-subheading">
              Tambah, ubah, dan nonaktifkan akun pengguna berdasarkan peran sistem
            </p>
          </div>

          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            + Tambah Pengguna
          </button>
        </div>

        <div className="toolbar-row">
          <div className="input-with-icon" style={{ flex: 1, minWidth: '240px' }}>
            <span className="input-icon-left">
              <SearchIcon />
            </span>
            <input
              type="search"
              className="input has-left-icon"
              placeholder="Cari nama atau username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ width: '210px' }}>
            <select
              className="select"
              aria-label="Filter Peran"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="semua">Semua Peran</option>
              {ROLE_OPTIONS.map((role) => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <InboxIcon />
            </div>
            <h3>Pengguna tidak ditemukan</h3>
            <p className="page-subheading">
              Tidak ada akun yang cocok dengan filter pencarian atau peran yang dipilih.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearch('');
                setRoleFilter('semua');
              }}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Username</th>
                  <th>Peran</th>
                  <th>Status Aktif</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td style={{ fontWeight: 600 }}>{user.nama}</td>
                    <td>
                      <code>{user.username}</code>
                    </td>
                    <td>
                      <span className="badge badge-bone" style={{ textTransform: 'capitalize' }}>
                        {user.peran}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${user.aktif ? 'badge-selesai' : 'badge-danger'}`}>
                        {user.aktif ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(user)}
                        >
                          <EditIcon />
                          Ubah
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${user.aktif ? 'btn-outline' : 'btn-secondary'}`}
                          style={
                            user.aktif
                              ? { color: 'var(--color-danger-text)', borderColor: '#fecaca' }
                              : undefined
                          }
                          onClick={() => handleToggleActive(user)}
                        >
                          {user.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setFormOpen(false)}>
          <form
            className="modal-card modal-card-wide"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            noValidate
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '18px' }}>
                {editingUser ? 'Ubah Pengguna' : 'Tambah Pengguna'}
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setFormOpen(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: 'var(--color-text-muted)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <CloseIcon />
              </button>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="user-nama">Nama</label>
              <input
                id="user-nama"
                className={`input ${errors.nama ? 'has-error' : ''}`}
                value={form.nama}
                onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
                placeholder="Nama lengkap pengguna"
              />
              {errors.nama && <span className="error-text">{errors.nama}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="user-username">Username</label>
              <input
                id="user-username"
                className={`input ${errors.username ? 'has-error' : ''}`}
                value={form.username}
                onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
                placeholder="Username unik (tanpa spasi)"
              />
              {errors.username && <span className="error-text">{errors.username}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="user-password">
                Password {editingUser ? '(biarkan atau ubah)' : ''}
              </label>
              <div className="login-password-wrap">
                <input
                  id="user-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input ${errors.password ? 'has-error' : ''}`}
                  style={{ paddingRight: '40px' }}
                  value={form.password}
                  onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="Masukkan password"
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="two-col-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="user-role">Peran</label>
                <select
                  id="user-role"
                  className="select"
                  value={form.peran}
                  onChange={(e) => setForm((prev) => ({ ...prev, peran: e.target.value }))}
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </option>
                  ))}
                </select>
                {errors.peran && <span className="error-text">{errors.peran}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="user-status">Status</label>
                <select
                  id="user-status"
                  className="select"
                  value={form.aktif ? 'aktif' : 'nonaktif'}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, aktif: e.target.value === 'aktif' }))
                  }
                >
                  <option value="aktif">Aktif</option>
                  <option value="nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setFormOpen(false)}>
                Batal
              </button>
              <button type="submit" className="btn btn-primary">
                {editingUser ? 'Simpan Perubahan' : 'Simpan Pengguna'}
              </button>
            </div>
          </form>
        </div>
      )}

      {confirmDeactivateUser && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDeactivateUser(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="logout-modal-body">
              <div className="logout-alert-circle">!</div>
              <h3 style={{ fontSize: '18px', marginTop: '4px' }}>Nonaktifkan pengguna?</h3>
              <p className="page-subheading">
                Akun <strong>{confirmDeactivateUser.nama}</strong> ({confirmDeactivateUser.username})
                tidak akan bisa login setelah dinonaktifkan.
              </p>
            </div>
            <div className="modal-actions is-centered">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setConfirmDeactivateUser(null)}
              >
                Batal
              </button>
              <button type="button" className="btn btn-primary" onClick={confirmDeactivate}>
                Ya, Nonaktifkan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
