import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../../components/Home/Header';
import PrayerCard from '../../components/Home/PrayerCard';
import QuickAccessCard from '../../components/Home/QuickAccessCard';
import StreakCard from '../../components/Home/StreakCard';
import VerseCard from '../../components/Home/VerseCard';
import { SCREENS } from '../../const/screens';
import { SPACING } from '../../const/theme';
import { QUICK_ACCESS_ITEMS } from '../../data/quickAccess';
import useCurrentLocation from '../../hooks/useCurrentLocation';
import type { RootStackParamList } from '../../navigation/types';
import { useAuthStore } from '../../stores/auth.store';
import styles from './styles';

const Home = () => {
  const insets = useSafeAreaInsets();
  const { placeNames } = useCurrentLocation({ requestPermission: true });

  const { t } = useTranslation();

  // Lets this screen open screens that live outside the tabs
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Name of the logged in user and undefined when there is no name
  const name = useAuthStore((state) => state.user?.name);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + SPACING.large,
          paddingBottom: SPACING.large,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Header name={name} />
      <PrayerCard placeNames={placeNames} />
      {/* Quick access section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t('home.sections.quickAccess')}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.quickAccessList}
          contentContainerStyle={styles.quickAccessContent}
        >
          {QUICK_ACCESS_ITEMS.map((item) => (
            <QuickAccessCard
              key={item.id}
              image={item.image}
              title={t(item.titleKey)}
              onPress={
                item.id === 'qibla'
                  ? () => navigation.navigate(SCREENS.QIBLA)
                  : undefined
              }
            />
          ))}
        </ScrollView>
      </View>

      {/* Daily streak section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {t('home.sections.dailyStreak')}
        </Text>

        <StreakCard />
      </View>

      {/* Daily verse section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('home.sections.dailyVerse')}</Text>

        <VerseCard />
      </View>
    </ScrollView>
  );
};

export default Home;
