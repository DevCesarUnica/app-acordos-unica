import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { UserProfile, LoginCredentials, RegisterCredentials } from '../types/auth.types';
import { authService } from '../services/firebase/auth.service';

interface AuthStore {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: UserProfile | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>()(
  immer((set) => ({
    user: null,
    isLoading: false,
    isAuthenticated: false,
    error: null,

    login: async (credentials) => {
      set((state) => {
        state.isLoading = true;
        state.error = null;
      });
      try {
        const user = await authService.login(credentials);
        set((state) => {
          state.user = user;
          state.isAuthenticated = true;
          state.isLoading = false;
        });
      } catch (error: any) {
        set((state) => {
          state.error = error.message;
          state.isLoading = false;
        });
      }
    },

    register: async (credentials) => {
      set((state) => {
        state.isLoading = true;
        state.error = null;
      });
      try {
        const user = await authService.register(credentials);
        set((state) => {
          state.user = user;
          state.isAuthenticated = true;
          state.isLoading = false;
        });
      } catch (error: any) {
        set((state) => {
          state.error = error.message;
          state.isLoading = false;
        });
      }
    },

    logout: async () => {
      await authService.logout();
      set((state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
    },

    setUser: (user) => {
      set((state) => {
        state.user = user;
        state.isAuthenticated = user !== null;
        state.isLoading = false;
      });
    },

    clearError: () => {
      set((state) => {
        state.error = null;
      });
    },
  })),
);
