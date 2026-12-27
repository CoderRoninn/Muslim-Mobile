import * as Location from 'expo-location';
import { create } from 'zustand';
import type { LocationState } from '../models/location-state';

const FIX_TTL_MS = 60_000;

async function resolvePlaceNames(coords: Location.LocationObjectCoords): Promise<string[]> {
  try {
    const [address] = await Location.reverseGeocodeAsync(coords);
    if (!address) return [];
    const city = address.city?.trim();
    const district = address.subregion?.trim() || city;
    const province = address.region?.trim() || city;
    if (!district || district === province) return province ? [province] : [];
    return province ? [district, province] : [district];
  } catch {
    return [];
  }
}

export const useLocationStore = create<LocationState>((set, get) => {
  let pending: Promise<void> | null = null;
  let generation = 0;

  const clearLocation: LocationState['clearLocation'] = (status) => {
    generation++;
    pending = null;
    set({ status, coords: null, placeNames: [], expiresAt: 0 });
  };

  return {
    status: 'loading',
    coords: null,
    placeNames: [],
    expiresAt: 0,
    clearLocation,
    refresh: async () => {
      const { status, expiresAt } = get();
      if (Date.now() < expiresAt) {
        if (pending) return pending;
        if (status === 'ready') return;
      }

      const request = ++generation;
      set({ status: 'loading', expiresAt: Date.now() + FIX_TTL_MS });
      pending = Location.getCurrentPositionAsync().then(({ coords }) => {
        if (request !== generation) return;
        set({ status: 'ready', coords, expiresAt: Date.now() + FIX_TTL_MS });
        // Both screens keep their label until the new address is available.
        void resolvePlaceNames(coords).then((placeNames) => {
          if (request === generation) set({ placeNames });
        });
      }).catch(() => {
        if (request === generation) clearLocation('locationUnavailable');
      }).finally(() => {
        if (request === generation) pending = null;
      });
      return pending;
    },
  };
});
