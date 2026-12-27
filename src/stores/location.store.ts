import { create } from 'zustand';
import type { LocationState } from '../models/location-state';
import { locationService } from '../services/location.service';

const FIX_TTL_MS = 60_000;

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
      pending = locationService.getPosition().then(({ coords }) => {
        if (request !== generation) return;
        set({ status: 'ready', coords, expiresAt: Date.now() + FIX_TTL_MS });
        // Both screens keep their label until the new address is available.
        void locationService.getAddresses(coords).catch(() => []).then(([address]) => {
          if (request !== generation) return;
          const placeNames: string[] = [];
          if (address?.subregion) placeNames.push(address.subregion);
          if (address?.region && address.region !== address.subregion) placeNames.push(address.region);
          set({ placeNames });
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
