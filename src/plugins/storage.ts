import { getItemAsync, setItemAsync } from 'expo-secure-store';
import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

// Name under which the token is kept in the secure storage
const TOKEN_KEY = 'auth-token';

// Saves the token in the encrypted storage of the phone
export const saveToken = async (token: string): Promise<void> => {
  await setItemAsync(TOKEN_KEY, token);
};

// Reads the saved token and gives null when nothing was saved
export const getToken = async (): Promise<string | null> => {
  return getItemAsync(TOKEN_KEY);
};

// Normal storage for data that is not secret and the token never goes here
const storage = createMMKV();

// Lets the Zustand persist tool read and write through the normal storage
export const zustandStorage: StateStorage = {
  setItem: (name, value) => {
    storage.set(name, value);
  },
  // Zustand wants null when nothing was saved but MMKV gives undefined
  getItem: (name) => storage.getString(name) ?? null,
  removeItem: (name) => {
    storage.remove(name);
  },
};
