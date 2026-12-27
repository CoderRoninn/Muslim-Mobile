import * as Location from 'expo-location';

export const locationService = {
  getPermission: Location.getForegroundPermissionsAsync,
  requestPermission: Location.requestForegroundPermissionsAsync,
  getPosition: Location.getCurrentPositionAsync,
  getAddresses: Location.reverseGeocodeAsync,
};
