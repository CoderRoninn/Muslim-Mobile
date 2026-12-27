import EvilIcons from '@expo/vector-icons/EvilIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { COLORS, SIZES } from '../../../const/theme';
import { HeaderProps } from './props';
import styles from './styles';

const Header = ({ onBackPress, onIconPress }: HeaderProps) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Back button, title and the right icon in one row */}
      <View style={styles.topRow}>
        {/* Goes back to the previous screen */}
        <Pressable onPress={onBackPress}>
          <Ionicons
            name="chevron-back"
            size={SIZES.icon.medium}
            color={COLORS.text}
          />
        </Pressable>

        {/* Screen title */}
        <Text style={styles.title}>{t('home.quickAccess.qibla')}</Text>

        {/* Not wired yet until the camera qibla view is built */}
        <Pressable onPress={onIconPress}>
          <MaterialCommunityIcons
            name="magnify-scan"
            size={SIZES.icon.medium}
            color={COLORS.text}
          />
        </Pressable>
      </View>

      {/* Location row, same district and country text as the home prayer card */}
      <View style={styles.locationRow}>
        <EvilIcons
          name="location"
          size={SIZES.icon.medium}
          color={COLORS.textMuted}
        />
        <Text style={styles.location}>
          {t('home.prayerCard.district')} {t('home.prayerCard.country')}
        </Text>
      </View>

      {/* Warns that nearby metal objects or electronics can throw off the compass */}
      <View style={styles.warningRow}>
        <Ionicons
          name="warning-outline"
          size={SIZES.icon.small}
          color={COLORS.textMuted}
        />
        <Text style={styles.warningText}>{t('qibla.metalWarning')}</Text>
      </View>
    </View>
  );
};

export default Header;
