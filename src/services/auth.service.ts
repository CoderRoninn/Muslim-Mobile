import { BaseService } from '../core/services/base.service';
import type {
  LoginWithGoogleRequest,
  LoginWithGoogleResponse,
} from '../models/dtos/auth/login-with-google';

// All login related requests to the backend
class AuthService extends BaseService {
  constructor() {
    // Every path of this service starts with /auth
    super('/auth');
  }

  // Sends the Google token and gets our own token back
  async loginWithGoogle(idToken: string): Promise<LoginWithGoogleResponse> {
    return this.post<LoginWithGoogleResponse, LoginWithGoogleRequest>(
      '/google',
      { idToken },
    );
  }
}

// One shared object so every screen uses the same service
export const authService = new AuthService();
