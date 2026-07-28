import { useBoardStore } from '../store/useBoardStore';

export function ThemeToggle() {
  const theme = useBoardStore((s) => s.theme);
  const toggleTheme = useBoardStore((s) => s.toggleTheme);

  return (
    <button type="button" className="btn theme-toggle" onClick={toggleTheme}>
      {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
    </button>
  );
}
