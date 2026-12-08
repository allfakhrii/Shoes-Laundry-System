import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon, CloseIcon, LogoutIcon, UserIcon } from './Icons';

const ROLE_DEVICE_MAP = {
  kasir: 'Tablet 1280×800',
  teknisi: 'Tablet 1280×800',
  qc: 'Tablet 1280×800',
  manajer: 'Desktop 1440×900',
  admin: 'Desktop 1440×900',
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
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '18px' }}>Profil Saya</h3>
              <button
                type="button"
                aria-label="Tutup profil"
                onClick={() => setProfileOpen(false)}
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

            <div
              className="card-subtle"
              style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
            >
              <span
                className="profile-avatar"
                style={{ width: '44px', height: '44px', fontSize: '16px', flexShrink: 0 }}
              >
                {initials}
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-text-brand)' }}>
                  {user.name}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  Peran: <strong>{user.role}</strong>
                </div>
              </div>
            </div>

            <div className="card-subtle">
              <div className="detail-kv-list">
                <div className="detail-kv-row">
                  <span className="detail-kv-label">ID Akun</span>
                  <strong style={{ color: 'var(--color-text-brand)' }}>: {user.id ?? 'USR-01'}</strong>
                </div>
                <div className="detail-kv-row">
                  <span className="detail-kv-label">Username</span>
                  <span className="detail-kv-value">: {user.username ?? '-'}</span>
                </div>
                <div className="detail-kv-row">
                  <span className="detail-kv-label">Perangkat</span>
                  <span className="detail-kv-value">: {targetDevice}</span>
                </div>
                <div className="detail-kv-row">
                  <span className="detail-kv-label">Status</span>
                  <span>
                    : <span className="badge badge-selesai">Aktif</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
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
                Keluar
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
