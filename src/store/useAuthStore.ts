import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  roles: string[];
  setAuth: (accessToken: string, roles: string[], user: User, refreshToken?: string | null) => void;
  setAccessToken: (token: string) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      roles: [],
      setAuth: (accessToken, roles, user, refreshToken = null) =>
        set({ accessToken, roles, user, refreshToken }),
      setAccessToken: (token) => set({ accessToken: token }),
      logout: () => set({ accessToken: null, refreshToken: null, user: null, roles: [] }),
    }),
    { name: 'auth-storage' }
  )
);
