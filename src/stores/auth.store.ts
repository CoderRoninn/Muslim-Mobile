import { create } from 'zustand';
import type { AuthState } from '../models/auth-state';
import { saveToken } from '../plugins/storage';
import { authService } from '../services/auth.service';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: false,

  login: async (idToken) => {
    set({ isLoading: true });

    try {
      const result = await authService.loginWithGoogle(idToken);

      // The token goes to the encrypted storage and never to the normal one
      await saveToken(result.token);

      set({ user: result.user, token: result.token });
    } finally {
      // Runs after success and after an error so the loading never stays on
      set({ isLoading: false });
    }
  },
}));
