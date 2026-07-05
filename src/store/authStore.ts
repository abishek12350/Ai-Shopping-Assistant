/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Initialize state from localStorage
  const savedUser = localStorage.getItem('shop_user');
  const savedToken = localStorage.getItem('shop_token');

  return {
    user: savedUser ? JSON.parse(savedUser) : null,
    token: savedToken || null,
    isAuthenticated: !!savedToken,
    isLoading: false,
    error: null,

    login: (user, token) => {
      localStorage.setItem('shop_user', JSON.stringify(user));
      localStorage.setItem('shop_token', token);
      set({ user, token, isAuthenticated: true, error: null });
    },

    logout: () => {
      localStorage.removeItem('shop_user');
      localStorage.removeItem('shop_token');
      localStorage.removeItem('shop_cart'); // Clear cart on logout
      set({ user: null, token: null, isAuthenticated: false, error: null });
    },

    setError: (error) => set({ error }),
  };
});
