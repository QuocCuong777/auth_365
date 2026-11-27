import { create } from 'zustand';
import { queryClient } from '@/shared/lib/queryClient';
import { tokenStorage } from '@/shared/utils/tokenStorage';
import { authApi } from '../api/authApi';
import type { LoginCredentials, User } from '../types/auth.types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  forceLogout: () => void;
  hydrateSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isHydrating: true,

  login: async (credentials) => {
    const response = await authApi.login(credentials);
    tokenStorage.setToken(response.accessToken, response.expiresAt);
    set({
      user: response.user,
      isAuthenticated: true,
      isHydrating: false,
    });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network error during logout; always clear client session
    } finally {
      tokenStorage.clear();
      queryClient.clear();
      set({
        user: null,
        isAuthenticated: false,
        isHydrating: false,
      });
    }
  },

  forceLogout: () => {
    tokenStorage.clear();
    queryClient.clear();
    set({
      user: null,
      isAuthenticated: false,
      isHydrating: false,
    });
  },

  hydrateSession: async () => {
    const token = tokenStorage.getToken();
    if (!token) {
      set({ user: null, isAuthenticated: false, isHydrating: false });
      return;
    }

    try {
      const { user } = await authApi.getMe();
      set({ user, isAuthenticated: true, isHydrating: false });
    } catch {
      tokenStorage.clear();
      set({ user: null, isAuthenticated: false, isHydrating: false });
    }
  },
}));
