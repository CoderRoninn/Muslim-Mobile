import type { LoginWithGoogleResponse } from './dtos/auth/login-with-google';

// The shape of the data the auth store keeps
export interface AuthState {
  // The user who logged in and null when nobody logged in
  user: LoginWithGoogleResponse['user'] | null;
  // Our own token from the backend and null when nobody logged in
  token: string | null;
  // True while the login request is running
  isLoading: boolean;
  // Sends the Google token to our backend and keeps the answer
  login: (idToken: string) => Promise<void>;
}
