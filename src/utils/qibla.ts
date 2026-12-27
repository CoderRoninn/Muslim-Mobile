import {
  EARTH_RADIUS_KM,
  KAABA_COORDINATES,
  QIBLA_ALIGNMENT_HYSTERESIS_DEGREES,
  QIBLA_ALIGNMENT_TOLERANCE_DEGREES,
} from '../const/qibla';
import type { QiblaTurnDirection } from '../models/qibla-direction';

// Converts degrees to radians for trig functions
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
// Converts radians to degrees after trig functions
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

// Keeps an angle between 0 and 360
export const normalizeAngle = (angle: number): number => {
  const remainder = angle % 360;

  return remainder < 0 ? remainder + 360 : remainder;
};

// Keeps an angle between -180 and 180
// Positive means turn right negative means turn left
export const normalizeSignedAngle = (angle: number): number => {
  return normalizeAngle(angle + 180) - 180;
};

// Extra margin once aligned stops sensor noise flipping the badge
export const getTurnDirection = (
  bearing: number,
  heading: number,
  previous: QiblaTurnDirection | null
): QiblaTurnDirection => {
  const delta = normalizeSignedAngle(bearing - heading);
  const extraMargin = previous === 'aligned' ? QIBLA_ALIGNMENT_HYSTERESIS_DEGREES : 0;
  const tolerance = QIBLA_ALIGNMENT_TOLERANCE_DEGREES + extraMargin;
  if (Math.abs(delta) <= tolerance) return 'aligned';
  return delta > 0 ? 'right' : 'left';
};

// Great circle bearing from the given coordinates to the Kaaba in degrees
export const calculateQiblaBearing = (latitude: number, longitude: number): number => {
  const startLatitude = toRadians(latitude);
  const kaabaLatitude = toRadians(KAABA_COORDINATES.latitude);
  const longitudeDifference = toRadians(KAABA_COORDINATES.longitude - longitude);

  const y = Math.sin(longitudeDifference) * Math.cos(kaabaLatitude);
  const x =
    Math.cos(startLatitude) * Math.sin(kaabaLatitude) -
    Math.sin(startLatitude) * Math.cos(kaabaLatitude) * Math.cos(longitudeDifference);

  return normalizeAngle(toDegrees(Math.atan2(y, x)));
};

// Great circle distance from the given coordinates to the Kaaba in kilometers
export const calculateQiblaDistanceKm = (latitude: number, longitude: number): number => {
  const startLatitude = toRadians(latitude);
  const kaabaLatitude = toRadians(KAABA_COORDINATES.latitude);
  const latitudeDifference = toRadians(KAABA_COORDINATES.latitude - latitude);
  const longitudeDifference = toRadians(KAABA_COORDINATES.longitude - longitude);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(startLatitude) * Math.cos(kaabaLatitude) * Math.sin(longitudeDifference / 2) ** 2;
  const centralAngle = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * centralAngle;
};
