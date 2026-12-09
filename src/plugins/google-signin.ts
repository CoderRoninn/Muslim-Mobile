import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Gets the Google token and gives null when the user closes the account screen
export const getGoogleIdToken = async (): Promise<string | null> => {
  // Tells Google which app is asking
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });

  // Checks that Google Play services is ready on the phone
  await GoogleSignin.hasPlayServices();

  // Opens the Google account screen
  const response = await GoogleSignin.signIn();

  // The user closed the account screen
  if (response.type === 'cancelled') {
    return null;
  }

  // Google said yes but gave no token so this is a real error
  if (!response.data.idToken) {
    throw new Error('Google did not give a token');
  }

  return response.data.idToken;
};
