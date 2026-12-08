import { useState } from 'react';
import { EyeIcon, EyeOffIcon, ShoeIcon } from '../components/Icons';
import { ThemeToggle } from '../components/ThemeToggle';
import { INITIAL_USERS } from '../data/mockData';
import '../styles/login.css';

export function LoginPage({ users = INITIAL_USERS, onLoginSuccess, theme = 'light', onToggleTheme }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (isLoading) return;

    const cleanUsername = username.trim().toLowerCase();
    if (!cleanUsername || !password) {
      setError('Username atau password salah');
      return;
    }

    setError('');
    setIsLoading(true);

    setTimeout(() => {
      const matched = users.find(
        (u) => u.username.toLowerCase() === cleanUsername && u.password === password
      );

      if (!matched) {
        setIsLoading(false);
        setError('Username atau password salah');
        return;
      }

      if (!matched.aktif) {
        setIsLoading(false);
        setError('Akun Anda dinonaktifkan, hubungi admin');
        return;
      }

      setIsLoading(false);
      onLoginSuccess({
        id: matched.id,
        name: matched.nama,
        username: matched.username,
        role: matched.peran.charAt(0).toUpperCase() + matched.peran.slice(1),
        peran: matched.peran,
      });
    }, 350);
  }

  function fillDemoAccount(demoUser) {
    setUsername(demoUser.username);
    setPassword(demoUser.password);
    setError('');
  }

  return (
    <div className="login-page" style={{ position: 'relative' }}>
      {onToggleTheme && (
        <div style={{ position: 'absolute', top: '20px', right: '24px' }}>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      )}

      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <div className="login-brand">
          <div className="login-brand-icon">
            <ShoeIcon size={30} />
          </div>
          <h1 className="login-title">LAUNDRY SEPATU</h1>
          <p className="login-subtitle">Masuk untuk melanjutkan ke sistem operasional</p>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-username">
            Username
          </label>
          <input
            id="login-username"
            className={`input ${error ? 'has-error' : ''}`}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Masukkan username"
            autoComplete="username"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-password">
            Password
          </label>
          <div className="login-password-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={`input ${error ? 'has-error' : ''}`}
              style={{ paddingRight: '40px' }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
              disabled={isLoading}
            />
            <button
              type="button"
              className="login-password-toggle"
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', padding: '11px 16px' }}
          disabled={isLoading}
        >
          {isLoading ? 'Memproses...' : 'Masuk'}
        </button>

        <div className="login-demo-box">
          <div className="login-demo-title">Akun Uji Cepat (Password: 123)</div>
          <div className="login-demo-chips">
            {users.slice(0, 6).map((u) => (
              <button
                key={u.id}
                type="button"
                className="chip-btn"
                style={{ fontSize: '11.5px', padding: '4px 9px' }}
                onClick={() => fillDemoAccount(u)}
              >
                {u.peran}{!u.aktif ? ' (nonaktif)' : ''}: {u.username}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
