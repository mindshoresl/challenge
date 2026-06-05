import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { User } from "../lib/api";

const STORAGE_KEY = "mindshore.auth";

type AuthSnapshot = {
  token: string | null;
  user: User | null;
};

type AuthState = AuthSnapshot & {
  setAuth: (snapshot: AuthSnapshot) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (snapshot) => set(snapshot),
      logout: () => set({ token: null, user: null }),
    }),
    {
      name: STORAGE_KEY,
      partialize: ({ token, user }) => ({ token, user }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
