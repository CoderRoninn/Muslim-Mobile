import { StyleSheet } from 'react-native';
import { COLORS, SPACING } from '../../const/theme';
import { scale } from '../../utils/responsive';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: SPACING.extraLarge,
    gap: scale(48),
  },
});

export default styles;
