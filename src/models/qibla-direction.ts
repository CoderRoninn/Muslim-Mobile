import type { SharedValue } from 'react-native-reanimated';

export type QiblaDirectionStatus =
  | 'loading'
  | 'permissionDenied'
  | 'locationUnavailable'
  | 'sensorUnavailable'
  | 'northUnavailable'
  | 'ready';

export type QiblaTurnDirection = 'right' | 'left' | 'aligned';

export interface QiblaDirectionResult {
  status: QiblaDirectionStatus;
  turnDirection: QiblaTurnDirection;
  hasTrueNorth: boolean;
  qiblaBearing: number;
  qiblaDistanceKm: number;
  // Continuous, clockwise degrees. Only the visual dial rotates counterclockwise.
  heading: SharedValue<number>;
}
