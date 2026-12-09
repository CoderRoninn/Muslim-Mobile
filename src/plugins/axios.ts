import axios from 'axios';
import { API } from '../const/api';

// Backend address and 10.0.2.2 is the computer localhost seen from the android emulator
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3000';

// One axios instance so every request uses the same address and settings
export const apiClient = axios.create({
  baseURL: API_URL,
  // Gives up a request when the backend takes too long
  timeout: API.timeout,
  headers: { 'Content-Type': 'application/json' },
});
