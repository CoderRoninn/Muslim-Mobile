import axios from 'axios';
import { API } from '../const/api';

// Backend address from the env file and 10.0.2.2 is the computer localhost seen from the android emulator
// The emulator address is only used while developing
const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? (__DEV__ ? 'http://10.0.2.2:3000' : '');

// Stops the app early instead of sending requests to a wrong address
if (!API_URL) {
  throw new Error('EXPO_PUBLIC_API_URL is not set');
}

// One axios instance so every request uses the same address and settings
export const apiClient = axios.create({
  baseURL: API_URL,
  // Gives up a request when the backend takes too long
  timeout: API.timeout,
  headers: { 'Content-Type': 'application/json' },
});
