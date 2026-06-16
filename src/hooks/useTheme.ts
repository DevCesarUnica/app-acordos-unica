import { useThemeStore } from '../store/themeStore';
import { Theme } from '../theme';

interface UseThemeReturn {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
}

export function useTheme(): UseThemeReturn {
  const { theme, mode, toggleTheme } = useThemeStore();
  return { theme, isDark: mode === 'dark', toggleTheme };
}
