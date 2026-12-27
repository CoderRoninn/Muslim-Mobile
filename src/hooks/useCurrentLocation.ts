import { useIsFocused } from '@react-navigation/native';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

type Coordinates = Location.LocationObjectCoords;
type CurrentLocation = {
  status: 'loading' | 'ready' | 'permissionDenied' | 'locationUnavailable';
  coords: Coordinates | null;
  placeNames: string[];
};

const INITIAL: CurrentLocation = { status: 'loading', coords: null, placeNames: [] };
const FIX_TTL_MS = 60_000;
let prompt: ReturnType<typeof Location.requestForegroundPermissionsAsync> | null = null;
let fix: {
  result: Promise<{ coords: Coordinates; placeNames: Promise<string[]> }>;
  expiresAt: number;
} | null = null;

async function resolvePlaceNames(coords: Coordinates): Promise<string[]> {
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

function getFix() {
  if (fix && Date.now() < fix.expiresAt) return fix.result;
  const result = Location.getCurrentPositionAsync().then(({ coords }) => {
    if (fix?.result === result) fix.expiresAt = Date.now() + FIX_TTL_MS;
    return { coords, placeNames: resolvePlaceNames(coords) };
  }).catch((error) => {
    if (fix?.result === result) fix = null;
    throw error;
  });
  // Reuse the request across screen changes, but allow a later visit to retry a stalled fix.
  fix = { result, expiresAt: Date.now() + FIX_TTL_MS };
  return result;
}

export default function useCurrentLocation({ requestPermission = false } = {}) {
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');
  const [state, setState] = useState(INITIAL);
  const active = focused && foreground;

  useEffect(() => {
    const listener = AppState.addEventListener('change', (next) => {
      if (next !== 'inactive') setForeground(next === 'active');
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    setState(INITIAL);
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
        if (!permission.granted) {
          fix = null;
          setState({ ...INITIAL, status: 'permissionDenied' });
          return;
        }
        const measurement = await getFix();
        if (closed) return;
        const { coords } = measurement;
        setState({ ...INITIAL, status: 'ready', coords });
        const placeNames = await measurement.placeNames;
        if (!closed) setState({ status: 'ready', coords, placeNames });
      } catch {
        if (!closed) setState({ ...INITIAL, status: 'locationUnavailable' });
      }
    }

    void load();
    return () => {
      closed = true;
    };
  }, [active, requestPermission]);

  return active ? state : INITIAL;
}
