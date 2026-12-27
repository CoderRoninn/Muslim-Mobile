// Coordinates of the Kaaba, used to calculate the qibla bearing from any location
export const KAABA_COORDINATES = {
  latitude: 21.4225,
  longitude: 39.8262,
};

// How close the device heading needs to be to the qibla bearing, in degrees,
// before the screen says the user is aligned instead of showing a turn direction
export const QIBLA_ALIGNMENT_TOLERANCE_DEGREES = 3;
export const QIBLA_ALIGNMENT_HYSTERESIS_DEGREES = 2;

export const COMPASS_STARTUP_TIMEOUT_MS = 20_000;

// Average radius of the Earth in kilometers, used to calculate the great
// circle distance from the user to the Kaaba
export const EARTH_RADIUS_KM = 6371;
