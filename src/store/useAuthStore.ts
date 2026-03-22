import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { hashPassword, verifyPassword } from '../lib/auth';

interface AuthState {
  passwordHash: string | null;
  isAuthenticated: boolean;

  initAuth: () => Promise<void>;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
  changePassword: (current: string, newPass: string) => Promise<boolean>;
}

const DEFAULT_PASSWORD = 'Mayas123';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      passwordHash: null,
      isAuthenticated: false,

      initAuth: async () => {
        const { passwordHash } = get();
        if (!passwordHash) {
          const hash = await hashPassword(DEFAULT_PASSWORD);
          set({ passwordHash: hash });
        }
      },

      login: async (password: string) => {
        const { passwordHash } = get();
        if (!passwordHash) return false;
        const valid = await verifyPassword(password, passwordHash);
        if (valid) {
          set({ isAuthenticated: true });
        }
        return valid;
      },

      logout: () => {
        set({ isAuthenticated: false });
      },

      changePassword: async (current: string, newPass: string) => {
        const { passwordHash } = get();
        if (!passwordHash) return false;
        const valid = await verifyPassword(current, passwordHash);
        if (!valid) return false;
        const newHash = await hashPassword(newPass);
        set({ passwordHash: newHash });
        return true;
      },
    }),
    {
      name: 'doughdiary_auth',
    }
  )
);
