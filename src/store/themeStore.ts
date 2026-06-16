import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode, createTheme, Theme } from '../theme';
import { ASYNC_STORAGE_KEYS } from '../utils/constants';

interface ThemeStore {
  mode: ThemeMode;
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      mode: 'light',
      theme: createTheme('light'),

      toggleTheme: () =>
        set((state) => {
          const newMode: ThemeMode = state.mode === 'light' ? 'dark' : 'light';
          return { mode: newMode, theme: createTheme(newMode) };
        }),

      setTheme: (mode: ThemeMode) =>
        set({ mode, theme: createTheme(mode) }),
    }),
    {
      name: ASYNC_STORAGE_KEYS.THEME_MODE,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ mode: state.mode }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.theme = createTheme(state.mode);
        }
      },
    },
  ),
);
