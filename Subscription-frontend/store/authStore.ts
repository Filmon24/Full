import { create } from 'zustand';
import { User } from '@/types';

interface AuthState {
  token: string | null;
  user: User | null;
  isHydrated: boolean;
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isHydrated: false,

  setAuth: (token, user) => {
    localStorage.setItem('subdub_token', token);
    localStorage.setItem('subdub_user', JSON.stringify(user));
    set({ token, user });
  },

  clearAuth: () => {
    localStorage.removeItem('subdub_token');
    localStorage.removeItem('subdub_user');
    set({ token: null, user: null });
  },

  hydrate: () => {
    const token = localStorage.getItem('subdub_token');
    const userRaw = localStorage.getItem('subdub_user');
    const user = userRaw ? (JSON.parse(userRaw) as User) : null;
    set({ token, user, isHydrated: true });
  },
}));
