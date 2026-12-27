import { StyleSheet } from 'react-native';
import { COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../../const/theme';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  svgWrapper: {
    width: '100%',
    maxWidth: 440,
    aspectRatio: 1,
  },
  rotatingLayer: StyleSheet.absoluteFill,
  turnBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Column: the circle with the arrow, then the text right below it
  turnContent: {
    alignItems: 'center',
    gap: SPACING.small,
  },
  // Just the arrow goes inside this, a real circle (width equals height).
  // White outline, no fill, so only the gold arrow carries color
  turnCircle: {
    width: SIZES.circle.medium,
    height: SIZES.circle.medium,
    borderRadius: SIZES.circle.medium / 2,
    borderWidth: 1,
    borderColor: COLORS.text,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  turnText: {
    ...TYPOGRAPHY.label,
    color: COLORS.text,
  },
  // Shown in the middle while permission, location or the sensor is not ready
  statusText: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingHorizontal: SPACING.large,
  },
  // Wraps the heading row and the angle/distance column together, so the
  // gap between those two groups is a single explicit value
  infoContainer: {
    alignSelf: 'stretch',
    gap: SPACING.large,
  },
  // Same font as the "Kıble" title in the Header, so this reads as big too
  headingText: {
    ...TYPOGRAPHY.screenTitle,
    color: COLORS.text,
    padding: 0,
    alignSelf: 'stretch',
  },
  // Plain qibla angle and distance lines, no card around them
  infoColumn: {
    alignItems: 'center',
    gap: SPACING.extraSmall,
  },
  infoText: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.text,
  },
});

export default styles;
