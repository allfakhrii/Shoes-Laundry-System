import { MoonIcon, SunIcon } from './Icons';

export function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={onToggle}
      aria-label={isDark ? 'Ubah ke Mode Terang' : 'Ubah ke Mode Gelap'}
      title={isDark ? 'Ubah ke Mode Terang' : 'Ubah ke Mode Gelap'}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
      <span>{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>
    </button>
  );
}
