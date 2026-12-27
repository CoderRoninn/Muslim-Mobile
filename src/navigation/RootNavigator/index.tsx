import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SCREENS } from '../../const/screens';
import { COLORS } from '../../const/theme';
import Login from '../../screens/Login';
import Qibla from '../../screens/Qibla';
import { useAuthStore } from '../../stores/auth.store';
import TabNavigator from '../TabNavigator';
import type { RootStackParamList } from '../types';

// Stack navigator that knows the screen names from the param list
const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  // Our token and null when nobody is logged in
  const token = useAuthStore((state) => state.token);
  // True while the saved token is still being read at the start
  const isRestoring = useAuthStore((state) => state.isRestoring);
  // Function that reads the saved token from the phone
  const restoreToken = useAuthStore((state) => state.restoreToken);

  // Reads the saved token one time when the app starts
  useEffect(() => {
    restoreToken();
  }, [restoreToken]);

  // Shows a spinner until we know if a token was saved
  if (isRestoring) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: COLORS.background,
        }}
      >
        <ActivityIndicator color={COLORS.gold} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        // Screens draw their own header
        headerShown: false,
        // Same background as the app so no white flash shows between screens
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      {/* Only one of the two branches exists at a time so the login changes the screen by itself */}
      {token ? (
        <>
          <Stack.Screen name={SCREENS.TABS} component={TabNavigator} />
          {/* Pushed on top of the tabs so it keeps the tab bar hidden and opens with a back gesture */}
          <Stack.Screen name={SCREENS.QIBLA} component={Qibla} />
        </>
      ) : (
        <Stack.Screen name={SCREENS.LOGIN} component={Login} />
      )}
    </Stack.Navigator>
  );
};

export default RootNavigator;
