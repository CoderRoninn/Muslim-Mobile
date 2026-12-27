import type { LocationObjectCoords } from 'expo-location';

export interface LocationState {
  status: 'loading' | 'ready' | 'permissionDenied' | 'locationUnavailable';
  coords: LocationObjectCoords | null;
  placeNames: string[];
  expiresAt: number;
  refresh: () => Promise<void>;
  clearLocation: (status: 'permissionDenied' | 'locationUnavailable') => void;
}
