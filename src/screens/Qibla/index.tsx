import { useNavigation } from '@react-navigation/native';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Compass from '../../components/Qibla/Compass';
import Header from '../../components/Qibla/Header';
import { SPACING } from '../../const/theme';
import useQiblaDirection from '../../hooks/useQiblaDirection';
import styles from './styles';

const Qibla = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { locationLabel, ...direction } = useQiblaDirection();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + SPACING.large, paddingBottom: insets.bottom + SPACING.large },
      ]}
    >
      <Header onBackPress={() => navigation.goBack()} locationLabel={locationLabel} />
      <Compass {...direction} />
    </ScrollView>
  );
};

export default Qibla;
