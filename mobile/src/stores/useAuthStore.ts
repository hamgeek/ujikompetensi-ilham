import { create } from 'zustand';

import { queryClient } from '@/lib/queryClient';
import {
  DEFAULT_BASE_URL,
  getSavedBaseUrl,
  getSavedToken,
  normalizeBaseUrl,
  removeToken,
  saveBaseUrl,
  saveToken,
} from '@/lib/storage';
import type { UserItem } from '@/types/api';

interface AuthState {
  baseUrl: string;
  token: string | null;
  user: UserItem | null;
  hydrated: boolean;
  sessionNotice: string | null;
  setBaseUrl: (rawUrl: string) => Promise<string>;
  setSession: (token: string, user: UserItem) => Promise<void>;
  setUser: (user: UserItem) => void;
  clearSession: (notice?: string | null) => Promise<void>;
  clearNotice: () => void;
  initFromStorage: () => Promise<{ baseUrl: string; token: string | null }>;
  markHydrated: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  baseUrl: DEFAULT_BASE_URL,
  token: null,
  user: null,
  hydrated: false,
  sessionNotice: null,

  setBaseUrl: async (rawUrl) => {
    const normalized = await saveBaseUrl(rawUrl);
    set({ baseUrl: normalized });
    return normalized;
  },

  setSession: async (token, user) => {
    await saveToken(token);
    queryClient.clear();
    set({ token, user, sessionNotice: null });
  },

  setUser: (user) => set({ user }),

  clearSession: async (notice = null) => {
    await removeToken();
    queryClient.clear();
    set({ token: null, user: null, sessionNotice: notice });
  },

  clearNotice: () => set({ sessionNotice: null }),

  initFromStorage: async () => {
    const [savedUrl, savedToken] = await Promise.all([
      getSavedBaseUrl(),
      getSavedToken(),
    ]);
    const baseUrl = normalizeBaseUrl(savedUrl);
    set({ baseUrl, token: savedToken });
    return { baseUrl, token: savedToken };
  },

  markHydrated: () => set({ hydrated: true }),
}));
