import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon, LogoutIcon } from './Icons';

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
          <span>{user.name}</span>
          <span className="profile-role-badge">{user.role}</span>
          <ChevronDownIcon />
        </button>

        {menuOpen && (
          <div className="profile-dropdown">
            <div className="profile-dropdown-info">
              <div className="profile-dropdown-name">{user.name}</div>
              <div className="profile-dropdown-role">Peran: {user.role}</div>
            </div>
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={() => {
                setMenuOpen(false);
                setConfirmOpen(true);
              }}
            >
              <LogoutIcon />
              Keluar
            </button>
          </div>
        )}
      </div>

      {confirmOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div>
              <h3 style={{ fontSize: '18px' }}>Yakin ingin keluar?</h3>
              <p className="card-subtitle" style={{ marginTop: '6px' }}>
                Sesi akun <strong>{user.name}</strong> ({user.role}) akan
                diakhiri dan dicatat ke log aktivitas.
              </p>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setConfirmOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn btn-danger"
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
