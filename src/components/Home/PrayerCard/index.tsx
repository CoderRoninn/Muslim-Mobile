import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { COLORS, SIZES } from '../../../const/theme';
import type { PrayerCardProps } from './props';
import styles from './styles';

const PrayerCard = ({ placeNames }: PrayerCardProps) => {
  const { t, i18n } = useTranslation();

  // Shows the current time of the phone
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const currentTime = now.toLocaleTimeString(i18n.language, {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={styles.container}>
      {/* Top row with the prayer info and the location */}
      <View style={styles.topRow}>
        {/* Current prayer badge name and icon */}
        <View style={styles.leftGroup}>
          {/* Badge that shows the prayer time has started */}
          <View style={styles.nowBadge}>
            {/* Small dot inside the badge */}
            <View style={styles.nowDot} />
            {/* Badge text */}
            <Text style={styles.nowText}>{t('home.prayerCard.now')}</Text>
          </View>
          {/* Name of the current prayer */}
          <Text style={styles.prayerName}>{t('home.prayerCard.prayerName')}</Text>
          {/* Moon icon */}
          <AntDesign name="moon" size={SIZES.icon.small} color={COLORS.gold} />
        </View>
        {placeNames.length > 0 && (
          <View style={styles.rightGroup}>
            {placeNames.map((name, index) => (
              <Text key={name} style={styles.location} numberOfLines={1}>
                {name}{index < placeNames.length - 1 ? ',' : ''}
              </Text>
            ))}
          </View>
        )}
      </View>
      {/* Current time */}
      <Text style={styles.time}>{currentTime}</Text>
      {/* Remaining time until the next prayer */}
      <Text style={styles.remaining}>{t('home.prayerCard.remaining')}</Text>
      {/* Footer with a link to all prayer times */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('home.prayerCard.viewAll')}</Text>
        {/* Arrow icon */}
        <FontAwesome6 name="arrow-right" size={SIZES.icon.extraSmall} color={COLORS.gold} />
      </View>
    </View>
  );
};

export default PrayerCard;
