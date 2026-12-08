import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon, LogoutIcon, UserIcon } from './Icons';

export function ProfileMenu({ user, onConfirmLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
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

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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
              onClick={() => setMenuOpen(false)}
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

      {confirmOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="logout-modal-body">
              <div className="logout-alert-circle">!</div>
              <h3 style={{ fontSize: '19px', marginTop: '4px' }}>Yakin ingin keluar?</h3>
              <p className="card-subtitle" style={{ fontSize: '13.5px', color: 'var(--color-text-muted)' }}>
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
