import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { COMPASS_STARTUP_TIMEOUT_MS } from '../const/qibla';
import type { QiblaDirectionResult, QiblaTurnDirection } from '../models/qibla-direction';
import {
  calculateQiblaBearing,
  calculateQiblaDistanceKm,
  getTurnDirection,
  normalizeSignedAngle,
} from '../utils/qibla';
import useCompassRotation from './useCompassRotation';
import useCurrentLocation from './useCurrentLocation';

type DirectionState = Omit<QiblaDirectionResult, 'heading'>;
const INITIAL: DirectionState = {
  status: 'loading',
  qiblaBearing: 0,
  qiblaDistanceKm: 0,
  turnDirection: 'aligned',
  hasTrueNorth: false,
};

const useQiblaDirection = (): QiblaDirectionResult & { locationLabel: string | null } => {
  const { coords, status, placeNames } = useCurrentLocation();
  const locationLabel = placeNames.join(', ') || null;
  const { heading, onHeading, pause } = useCompassRotation();
  const [state, setState] = useState(INITIAL);
  const calibration = useRef<{ coords: Location.LocationObjectCoords; offset: number } | null>(null);

  useEffect(() => {
    setState(INITIAL);
    if (!coords) return;
    const sessionCoords = coords;
    let closed = false;
    let reference: Location.LocationSubscription | undefined;
    let startupTimeout: ReturnType<typeof setTimeout> | undefined;
    const offset = calibration.current?.coords === coords ? calibration.current.offset : null;
    let hasTrueNorth = offset !== null;
    let direction: QiblaTurnDirection | null = null;
    let unsubscribeHeading: (() => void) | undefined;

    const stop = () => {
      if (closed) return;
      closed = true;
      clearTimeout(startupTimeout);
      reference?.remove();
      reference = undefined;
      unsubscribeHeading?.();
      pause();
    };

    const fail = (status: Exclude<DirectionState['status'], 'loading' | 'ready'>) => {
      if (closed) return;
      stop();
      setState({ ...INITIAL, status });
    };

    const start = async () => {
      const { latitude, longitude } = sessionCoords;
      const qiblaBearing = calculateQiblaBearing(latitude, longitude);
      const qiblaDistanceKm = calculateQiblaDistanceKm(latitude, longitude);

      try {
        // Resolve lazily: an old development build without the native module
        // should show the unavailable state rather than crash app startup.
        const compass: typeof import('react-native-nitro-compass') =
          require('react-native-nitro-compass');
        const { NitroCompass } = compass;
        if (!NitroCompass.hasCompass()) return fail('sensorUnavailable');

        // Some phones never supply a true heading. Do not leave both
        // subscriptions running indefinitely or claim magnetic north is true.
        startupTimeout = setTimeout(() => fail('northUnavailable'), COMPASS_STARTUP_TIMEOUT_MS);
        NitroCompass.setLocation(latitude, longitude);
        NitroCompass.setDeclination(offset ?? 0);

        // Only Nitro drives the dial. React gets the first fix and discrete
        // direction changes, never a stream of raw heading values.
        unsubscribeHeading = compass.addHeadingListener((sample) => {
          if (closed || !Number.isFinite(sample.heading)) return;
          onHeading(sample.heading);
          const next = getTurnDirection(qiblaBearing, sample.heading, direction);
          if (next === direction) return;
          if (direction === null && hasTrueNorth) clearTimeout(startupTimeout);
          direction = next;
          const corrected = hasTrueNorth;
          setState((prev) => ({
            ...prev,
            hasTrueNorth: corrected,
            status: 'ready',
            qiblaBearing,
            qiblaDistanceKm,
            turnDirection: next,
          }));
        });
        // The first listener starts Nitro with a 1-degree filter. Override it
        // after subscribing so small turns reach the animated dial as well.
        NitroCompass.setFilter(0);
        if (hasTrueNorth) return;

        // Nitro setLocation tunes interference detection, not true north.
        // Obtain the native declination from ONE paired Expo fix, then stop
        // Expo immediately. Never subtract readings from different sensors.
        const subscription = await Location.watchHeadingAsync((referenceHeading) => {
          const { trueHeading, magHeading } = referenceHeading;
          if (closed || hasTrueNorth || trueHeading < 0 || magHeading < 0) return;
          const offset = normalizeSignedAngle(trueHeading - magHeading);
          if (!Number.isFinite(offset)) return;
          NitroCompass.setDeclination(offset);
          calibration.current = { coords: sessionCoords, offset };
          hasTrueNorth = true;
          direction = null;
          reference?.remove();
          reference = undefined;
        }, () => {
          if (!hasTrueNorth) fail('northUnavailable');
        });
        if (closed || hasTrueNorth) subscription.remove();
        else reference = subscription;
      } catch {
        fail('sensorUnavailable');
      }
    };

    void start();
    return stop;
  }, [coords, onHeading, pause]);

  return { ...state, status: status === 'ready' ? state.status : status, heading, locationLabel };
};

export default useQiblaDirection;
