import { StyleSheet } from 'react-native';
import { HEADER_COMPASS_GAP } from '../../const/qibla';
import { COLORS, SPACING } from '../../const/theme';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: SPACING.extraLarge,
    gap: HEADER_COMPASS_GAP,
  },
});

export default styles;
