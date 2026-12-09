import { setItemAsync } from 'expo-secure-store';

// Name under which the token is kept in the secure storage
const TOKEN_KEY = 'auth-token';

// Saves the token in the encrypted storage of the phone
export const saveToken = async (token: string): Promise<void> => {
  await setItemAsync(TOKEN_KEY, token);
};
