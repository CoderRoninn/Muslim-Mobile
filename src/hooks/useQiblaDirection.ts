import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import type { QiblaDirectionResult, QiblaTurnDirection } from '../models/qibla-direction';
import {
  calculateQiblaBearing,
  calculateQiblaDistanceKm,
  getTurnDirection,
  normalizeSignedAngle,
} from '../utils/qibla';
import useCompassRotation from './useCompassRotation';

type DirectionState = Omit<QiblaDirectionResult, 'heading'>;
const INITIAL: DirectionState = {
  status: 'loading',
  qiblaBearing: 0,
  qiblaDistanceKm: 0,
  turnDirection: 'aligned',
  hasTrueNorth: false,
};

const FIX_TTL_MS = 60_000;

const useQiblaDirection = (active: boolean): QiblaDirectionResult => {
  const { heading, onHeading, pause } = useCompassRotation();
  const [state, setState] = useState(INITIAL);
  const prompt = useRef<ReturnType<typeof Location.requestForegroundPermissionsAsync> | null>(null);
  const asked = useRef(false);
  const fix = useRef<{
    position: ReturnType<typeof Location.getCurrentPositionAsync>;
    expires: number;
    declination: number | null;
  } | null>(null);

  useEffect(() => {
    if (!active) return;
    let closed = false;
    let reference: Location.LocationSubscription | undefined;
    let startupTimeout: ReturnType<typeof setTimeout> | undefined;
    let hasTrueNorth = false;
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
      let coords: Location.LocationObjectCoords;
      try {
        // A permission prompt can pause and resume this effect before Android
        // delivers its result. Share that request and never re-prompt on resume.
        let permission = await (prompt.current ?? Location.getForegroundPermissionsAsync());
        if (closed) return;
        if (!permission.granted && permission.canAskAgain && !asked.current) {
          asked.current = true;
          prompt.current = Location.requestForegroundPermissionsAsync().finally(() => {
            prompt.current = null;
          });
          permission = await prompt.current;
          if (permission.granted && !closed) {
            permission = await Location.getForegroundPermissionsAsync();
          }
        }
        if (closed) return;
        if (!permission.granted) {
          fix.current = null;
          return fail('permissionDenied');
        }
        // Reuse an in-flight location request across short system interruptions.
        if (!fix.current || Date.now() >= fix.current.expires) {
          fix.current = {
            position: Location.getCurrentPositionAsync(),
            expires: Date.now() + FIX_TTL_MS,
            declination: null,
          };
        }
        ({ coords } = await fix.current.position);
      } catch {
        if (closed) return;
        fix.current = null;
        return fail('locationUnavailable');
      }
      if (closed || !fix.current) return;
      const sessionFix = fix.current;
      hasTrueNorth = sessionFix.declination !== null;

      const { latitude, longitude } = coords;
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
        startupTimeout = setTimeout(() => fail('northUnavailable'), 20000);
        NitroCompass.setLocation(latitude, longitude);
        NitroCompass.setDeclination(sessionFix.declination ?? 0);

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
          sessionFix.declination = offset;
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
  }, [active, onHeading, pause]);

  return { ...state, heading };
};

export default useQiblaDirection;
