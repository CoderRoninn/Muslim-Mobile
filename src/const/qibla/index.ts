import { scale } from '../../utils/responsive';

// Coordinates of the Kaaba, used to calculate the qibla bearing from any location
export const KAABA_COORDINATES = {
  latitude: 21.4225,
  longitude: 39.8262,
};

// How close the device heading needs to be to the qibla bearing, in degrees,
// before the screen says the user is aligned instead of showing a turn direction
export const QIBLA_ALIGNMENT_TOLERANCE_DEGREES = 3;

// Average radius of the Earth in kilometers, used to calculate the great
// circle distance from the user to the Kaaba
export const EARTH_RADIUS_KM = 6371;

// Space between the header and the compass dial on the qibla screen
export const HEADER_COMPASS_GAP = scale(48);
