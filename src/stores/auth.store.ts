import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AuthState } from '../models/auth-state';
import { getToken, saveToken, zustandStorage } from '../plugins/storage';
import { authService } from '../services/auth.service';

export const useAuthStore = create<AuthState>()(
  persist(
    (set): AuthState => ({
      user: null,
      token: null,
      isLoading: false,
      // Starts true because the saved token is not read yet
      isRestoring: true,

      login: async (idToken): Promise<void> => {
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

      // Reads the saved token when the app opens so the user stays logged in
      restoreToken: async (): Promise<void> => {
        try {
          const token = await getToken();

          set({ token });
        } finally {
          // Runs after success and after an error so the app never waits forever
          set({ isRestoring: false });
        }
      },
    }),
    {
      // Name under which the saved data is kept in the storage
      name: 'auth-user',
      storage: createJSONStorage(() => zustandStorage),
      // Only the id and name are saved here, the email never reaches the phone storage
      // and the token stays in the encrypted storage
      partialize: (state): { user: AuthState['user'] } => ({
        user: state.user
          ? { id: state.user.id, name: state.user.name }
          : null,
      }),
    }
  )
);
