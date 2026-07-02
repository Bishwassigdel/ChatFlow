"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfile } from "@/types/chat";
import * as authApi from "@/lib/api/auth";
import { setAccessToken, getAccessToken } from "@/lib/api/client";
import { connectSocket, disconnectSocket } from "@/lib/api/socket";

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  initialized: boolean;

  initialize: () => Promise<void>;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: UserProfile) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      initialized: false,

      initialize: async () => {
        if (get().initialized) return;
        set({ isLoading: true });

        try {
          const token = getAccessToken();
          if (token) {
            const { user } = await authApi.getMe();
            set({ user, isAuthenticated: true });
            connectSocket();
          }
        } catch {
          setAccessToken(null);
          set({ user: null, isAuthenticated: false });
        } finally {
          set({ isLoading: false, initialized: true });
        }
      },

      login: async (email, password, rememberMe) => {
        set({ isLoading: true });
        try {
          const { user } = await authApi.login({ email, password, rememberMe });
          set({ user, isAuthenticated: true });
          connectSocket();
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (name, email, password, rememberMe) => {
        set({ isLoading: true });
        try {
          const { user } = await authApi.register({ name, email, password, rememberMe });
          set({ user, isAuthenticated: true });
          connectSocket();
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          disconnectSocket();
          setAccessToken(null);
          set({ user: null, isAuthenticated: false });
        }
      },

      updateUser: (user) => set({ user }),
    }),
    {
      name: "chatflow-auth",
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
