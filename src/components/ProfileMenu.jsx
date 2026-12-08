import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon, CloseIcon, LogoutIcon, UserIcon } from './Icons';

const ROLE_DEVICE_MAP = {
  kasir: 'Tablet 1280×800',
  teknisi: 'Tablet 1280×800',
  qc: 'Tablet 1280×800',
  manajer: 'Desktop 1440×900',
  admin: 'Desktop 1440×900',
};

const ROLE_ACCESS_MAP = {
  kasir: ['Daftar Pesanan', 'Pesanan Baru', 'Pesanan Berhasil', 'Serah Terima & Pelunasan', 'Rekap Kas Harian'],
  teknisi: ['Kanban Workshop', 'Detail Kartu', 'Pindah Tahap', 'Unggah Progres'],
  qc: ['Antrean QC', 'Perbandingan Before-After'],
  manajer: ['Dashboard Manajer', 'Inventaris', 'Stok Masuk & Riwayat'],
  admin: ['Kelola Pengguna', 'Kelola Layanan', 'Kelola Bahan Baku', 'Inventaris', 'Log Aktivitas'],
};

export function ProfileMenu({ user, onConfirmLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const initials = (user.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const roleKey = String(user.peran || user.role || '').toLowerCase();
  const targetDevice = ROLE_DEVICE_MAP[roleKey] ?? 'Desktop 1440×900';
  const accessList = ROLE_ACCESS_MAP[roleKey] ?? ['Sistem Operasional'];

  return (
    <>
      <div className="profile-wrapper" ref={wrapperRef}>
        <button
          type="button"
          className="profile-trigger"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
        >
          <span className="profile-avatar">{initials}</span>
          <span>{user.role}</span>
          <ChevronDownIcon />
        </button>

        {menuOpen && (
          <div className="profile-dropdown">
            <div className="profile-dropdown-header">
              <span className="profile-avatar">{initials}</span>
              <div>
                <div className="profile-dropdown-name">{user.name}</div>
                <div className="profile-dropdown-role">{user.role}</div>
              </div>
            </div>

            <button
              type="button"
              className="profile-menu-item"
              onClick={() => {
                setMenuOpen(false);
                setProfileOpen(true);
              }}
            >
              <UserIcon />
              <span>Profil Saya</span>
            </button>

            <button
              type="button"
              className="profile-menu-item is-danger"
              onClick={() => {
                setMenuOpen(false);
                setConfirmOpen(true);
              }}
            >
              <LogoutIcon />
              <span>Keluar</span>
            </button>
          </div>
        )}
      </div>

      {profileOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setProfileOpen(false)}
        >
          <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-cover">
              <span className="profile-cover-tag">Laundry Sepatu · Identitas Akun</span>
              <button
                type="button"
                className="profile-cover-close"
                aria-label="Tutup profil"
                onClick={() => setProfileOpen(false)}
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div className="profile-modal-body">
              <div className="profile-identity-row">
                <div className="profile-avatar-xl">{initials}</div>
                <span className="profile-status-pill">
                  <span className="profile-status-dot" />
                  Akun Aktif
                </span>
              </div>

              <div className="profile-identity-text">
                <div className="profile-identity-name">{user.name}</div>
                <div className="profile-identity-meta">
                  <span>@{user.username ?? 'pengguna'}</span>
                  <span>·</span>
                  <span className="badge badge-antrean">{user.role}</span>
                </div>
              </div>

              <div className="profile-info-grid">
                <div className="profile-info-tile">
                  <span className="profile-tile-label">ID Akun</span>
                  <span className="profile-tile-value">{user.id ?? 'USR-01'}</span>
                </div>
                <div className="profile-info-tile">
                  <span className="profile-tile-label">Peran Sistem</span>
                  <span className="profile-tile-value">{user.role}</span>
                </div>
                <div className="profile-info-tile">
                  <span className="profile-tile-label">Perangkat Kerja</span>
                  <span className="profile-tile-value">{targetDevice}</span>
                </div>
                <div className="profile-info-tile">
                  <span className="profile-tile-label">Sesi Login</span>
                  <span className="profile-tile-value">Aktif · Hari ini</span>
                </div>
              </div>

              <div className="profile-access-box">
                <span className="profile-tile-label">Cakupan Akses Peran</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {accessList.map((item) => (
                    <span key={item} className="badge badge-bone" style={{ fontSize: '11.5px' }}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="profile-modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ color: 'var(--color-danger-text)', borderColor: 'var(--color-danger-border)' }}
                  onClick={() => {
                    setProfileOpen(false);
                    setConfirmOpen(true);
                  }}
                >
                  <LogoutIcon />
                  Keluar Akun
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setProfileOpen(false)}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmOpen(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="logout-modal-body">
              <div className="logout-alert-circle">!</div>
              <h3 style={{ fontSize: '19px', marginTop: '4px' }}>Yakin ingin keluar?</h3>
              <p style={{ fontSize: '13.5px', color: 'var(--color-text-muted)' }}>
                Anda akan keluar dari akun Laundry Sepatu ({user.name} · {user.role}).
              </p>
            </div>
            <div className="modal-actions is-centered">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setConfirmOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setConfirmOpen(false);
                  onConfirmLogout();
                }}
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
