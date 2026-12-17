import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { AppState, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Compass from '../../components/Qibla/Compass';
import Header from '../../components/Qibla/Header';
import { SPACING } from '../../const/theme';
import useQiblaDirection from '../../hooks/useQiblaDirection';
import styles from './styles';
 
// Runs the direction hook and passes the result to the compass
const CompassSession = ({ active }: { active: boolean }) => {
  const direction = useQiblaDirection(active);
  return <Compass {...direction} />;
};

const Qibla = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  // True when this screen is the visible one
  const focused = useIsFocused();
  // True when the app itself is in the foreground
  const [foreground, setForeground] = useState(AppState.currentState !== 'background');

  useEffect(() => {
    // Ignore inactive state from iOS permission sheets
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'inactive') setForeground(state === 'active');
    });
    return () => {
      listener.remove();
    };
  }, []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + SPACING.large, paddingBottom: insets.bottom + SPACING.large },
      ]}
    >
      <Header onBackPress={() => navigation.goBack()} />
      {/* Keep dial mounted through Android permission dialogs */}
      <CompassSession active={focused && foreground} />
    </ScrollView>
  );
};

export default Qibla;
