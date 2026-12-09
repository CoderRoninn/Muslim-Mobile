// What the app sends to the backend for a Google login
export interface LoginWithGoogleRequest {
  idToken: string;
}

// What the backend sends back after a Google login
export interface LoginWithGoogleResponse {
  token: string;
  user: {
    id: string;
    email?: string;
    name?: string;
  };
}
