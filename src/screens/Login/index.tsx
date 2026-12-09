import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { isAxiosError } from 'axios';
import { Image as ExpoImage } from 'expo-image';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SIZES, SPACING } from '../../const/theme';
import { getGoogleIdToken } from '../../plugins/google-signin';
import { useAuthStore } from '../../stores/auth.store';
import styles from './styles';

// Normalizes Turkish phone numbers and formats them for display
const formatPhone = (value: string): string => {
  let digits = value.replace(/\D/g, '');

  if (digits.startsWith('0')) {
    digits = digits.slice(1);
  } else if (digits.length > 10 && digits.startsWith('90')) {
    digits = digits.slice(2);
  }

  digits = digits.slice(0, 10);

  return [
    digits.slice(0, 3),
    digits.slice(3, 6),
    digits.slice(6, 8),
    digits.slice(8, 10),
  ]
    .filter(Boolean)
    .join(' ');
};

const Login = () => {
  const insets = useSafeAreaInsets();

  const { t } = useTranslation();

  // Phone number kept in the input already formatted
  const [phone, setPhone] = useState('');

  // The login action and the loading state of the auth store
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);

  // True while the Google account step is running
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Starts the Google login and sends the Google token to our backend
  const handleGoogleLogin = async () => {
    setIsSigningIn(true);

    try {
      // Opens the Google account screen and gets the Google token
      const idToken = await getGoogleIdToken();

      // The user closed the account screen
      if (!idToken) {
        return;
      }

      // Sends the Google token to our backend through the store
      await login(idToken);
    } catch (error) {
      // The whole request error holds the Google token so only the status and the code are printed
      if (isAxiosError(error)) {
        console.log('Login failed', error.response?.status, error.code);
        return;
      }

      // Other errors like the Google sign in ones do not hold the token
      console.log('Login failed', error);
    } finally {
      // Opens the button again after success after an error and after a cancel
      setIsSigningIn(false);
    }
  };

  return (
    // Keeps content below the status bar and the notch
    <View
      style={[styles.container, { paddingTop: insets.top + SPACING.large }]}
    >
      {/* Logo of the app */}
      <View style={styles.logoContainer}>
        <Image
          source={require('../../../assets/images/loginLogo.webp')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Welcome title with a gold divider and a short subtitle */}
      <View style={styles.titleGroup}>
        <Text style={styles.title}>{t('login.welcome')}</Text>

        {/* Gold star between two thin lines */}
        <View style={styles.divider}>
          <View style={styles.line} />
          <MaterialCommunityIcons
            name="octagram-outline"
            size={SIZES.icon.extraSmall}
            color={COLORS.gold}
          />
          <View style={styles.line} />
        </View>

        <Text style={styles.subtitle}>{t('login.subtitle')}</Text>
      </View>

      {/* Phone number field with a fixed country code */}
      <View style={styles.phoneField}>
        <MaterialCommunityIcons
          name="phone-outline"
          size={SIZES.icon.small}
          color={COLORS.text}
        />
        <Text style={styles.countryCode}>+90</Text>
        <TextInput
          style={styles.phoneInput}
          value={phone}
          onChangeText={(text) => setPhone(formatPhone(text))}
          placeholder={t('login.phone')}
          placeholderTextColor={COLORS.textMuted}
          keyboardType="phone-pad"
        />
      </View>

      {/* Button that continues with the phone number */}
      <Pressable style={styles.continueButton}>
        <Text style={styles.continueText}>{t('login.continue')}</Text>
        <MaterialCommunityIcons
          name="arrow-right"
          size={SIZES.icon.small}
          color={COLORS.background}
          style={styles.continueArrow}
        />
      </Pressable>

      {/* Text between the phone login and the social logins */}
      <View style={styles.orDivider}>
        <View style={styles.orLine} />
        <Text style={styles.orText}>{t('login.or')}</Text>
        <View style={styles.orLine} />
      </View>

      {/* Social login buttons for Google Apple and Facebook */}
      <View style={styles.socialRow}>
        {/* Google logo from the svg file */}
        <Pressable
          style={styles.socialButton}
          onPress={handleGoogleLogin}
          // Stops a second press while the Google step or the login request is running
          disabled={isLoading || isSigningIn}
        >
          <ExpoImage
            source={require('../../../assets/icons/googleIcon.svg')}
            style={styles.socialIcon}
            contentFit="contain"
          />
        </Pressable>

        {/* Apple logo */}
        <Pressable style={styles.socialButton}>
          <FontAwesome6
            name="apple"
            brand
            size={SIZES.icon.medium}
            color={COLORS.text}
          />
        </Pressable>

        {/* Facebook logo in its brand blue */}
        <Pressable style={styles.socialButton}>
          <FontAwesome6
            name="facebook"
            brand
            size={SIZES.icon.medium}
            color={COLORS.facebook}
          />
        </Pressable>
      </View>
    </View>
  );
};

export default Login;
