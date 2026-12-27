import { useIsFocused } from '@react-navigation/native';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useLocationStore } from '../stores/location.store';

let prompt: ReturnType<typeof Location.requestForegroundPermissionsAsync> | null = null;

export default function useCurrentLocation({ requestPermission = false } = {}) {
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const [checkedPermission, setCheckedPermission] = useState(false);
  const active = focused && foreground;
  const { coords, status, placeNames, refresh, clearLocation } = useLocationStore();

  useEffect(() => {
    const listener = AppState.addEventListener('change', (next) => {
      if (next !== 'inactive') setForeground(next === 'active');
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    setCheckedPermission(false);
    if (!active) return;
    let closed = false;

    async function load() {
      try {
        let permission = await (prompt ?? Location.getForegroundPermissionsAsync());
        if (closed) return;
        if (requestPermission && permission.status === 'undetermined' && permission.canAskAgain) {
          prompt ??= Location.requestForegroundPermissionsAsync().then((response) =>
            response.granted ? Location.getForegroundPermissionsAsync() : response
          ).finally(() => {
            prompt = null;
          });
          permission = await prompt;
          if (closed) return;
        }
        if (permission.granted) {
          await refresh();
        } else {
          clearLocation('permissionDenied');
        }
      } catch {
        if (!closed) clearLocation('locationUnavailable');
      }
      if (!closed) setCheckedPermission(true);
    }

    void load();
    return () => {
      closed = true;
    };
  }, [active, requestPermission, refresh, clearLocation]);

  // Pausing the compass must not erase the label on the outgoing Home card.
  if (!active || !checkedPermission) return { status: 'loading' as const, coords: null, placeNames };
  return { status, coords: status === 'ready' ? coords : null, placeNames };
}
