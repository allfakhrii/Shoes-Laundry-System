import { useState } from 'react';
import '../styles/login.css';

// Akun dummy sementara
const DUMMY_USERS = [
  { username: 'bagas', password: 'manajer123', name: 'Bagas Saputra', role: 'Manajer' },
  { username: 'sinta', password: 'kasir123', name: 'Sinta Maharani', role: 'Kasir' },
  { username: 'aulia', password: 'qc123', name: 'Aulia Putri', role: 'QC' },
  { username: 'hendra', password: 'admin123', name: 'Hendra Wijaya', role: 'Admin' },
];

export function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();

    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }

    const user = DUMMY_USERS.find(
      (u) => u.username === username.trim() && u.password === password
    );

    if (!user) {
      setError('Username atau password salah.');
      return;
    }

    setError('');
    onLoginSuccess(user);
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1 className="login-title">LAUNDRY SEPATU</h1>
        <p className="login-subtitle">Masuk untuk melanjutkan</p>

        <label className="login-label" htmlFor="username">Username</label>
        <input
          id="username"
          className="login-input"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Masukkan username"
          autoComplete="username"
        />

        <label className="login-label" htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          className="login-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan password"
          autoComplete="current-password"
        />

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="login-button">Masuk</button>
      </form>
    </div>
  );
}