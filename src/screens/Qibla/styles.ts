import { StyleSheet } from 'react-native';
import { COLORS, SPACING } from '../../const/theme';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: SPACING.extraLarge,
    gap: 48,
  },
});

export default styles;
