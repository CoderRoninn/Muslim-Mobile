import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Ionicons from '@expo/vector-icons/Ionicons';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Polygon } from 'react-native-svg';
import { COLORS, SIZES } from '../../../const/theme';
import type { QiblaDirectionStatus, QiblaTurnDirection } from '../../../models/qibla-direction';
import CompassDial from './CompassDial';
import KaabaMarker from './KaabaMarker';
import type { CompassProps } from './props';
import styles from './styles';

const HeadingReadout = Animated.createAnimatedComponent(TextInput);
const STATUS_MESSAGE_KEYS: Record<Exclude<QiblaDirectionStatus, 'ready'>, string> = {
  loading: 'qibla.loading',
  permissionDenied: 'qibla.locationPermissionDenied',
  locationUnavailable: 'qibla.locationUnavailable',
  sensorUnavailable: 'qibla.sensorUnavailable',
  northUnavailable: 'qibla.northUnavailable',
};
const TURN_MESSAGE_KEYS: Record<QiblaTurnDirection, string> = {
  right: 'qibla.turnRight',
  left: 'qibla.turnLeft',
  aligned: 'qibla.aligned',
};

// One native transform moves the whole dial. The SVG contents only change
// when a new location fixes the marker, not as the phone rotates.
const Dial = memo(({ heading, bearing }: {
  heading: CompassProps['heading'];
  bearing: number | null;
}) => {
  const rotation = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-heading.value}deg` }],
  }));

  return (
    <>
      <Svg width="100%" height="100%" viewBox="0 0 320 320">
        <Circle cx={160} cy={160} r={148} fill="none" stroke="rgba(244, 241, 234, 0.16)" />
        <Polygon points="155,2 165,2 160,12" fill={COLORS.gold} />
      </Svg>
      <Animated.View pointerEvents="none" style={[styles.rotatingLayer, rotation]}>
        <Svg width="100%" height="100%" viewBox="0 0 320 320">
          <CompassDial />
          {bearing !== null && <KaabaMarker qiblaBearing={bearing} />}
        </Svg>
      </Animated.View>
    </>
  );
});

const Compass = ({
  status, turnDirection, hasTrueNorth,
  heading, qiblaBearing, qiblaDistanceKm,
}: CompassProps) => {
  const { t } = useTranslation();
  const label = t('qibla.headingLabel');
  const ready = status === 'ready' && hasTrueNorth;

  // Read the same animated angle as the dial, including across multiple turns.
  const headingProps = useAnimatedProps(() => {
    const degrees = ((Math.round(heading.value) % 360) + 360) % 360;
    const text = `${label}: ${degrees}°`;
    return { text, defaultValue: text };
  });

  return (
    <View style={styles.container}>
      <View style={styles.svgWrapper}>
        <Dial heading={heading} bearing={ready ? qiblaBearing : null} />
        <View style={styles.turnBadge}>
          {status !== 'ready' || !hasTrueNorth ? (
            <Text style={styles.statusText}>
              {t(status === 'ready' ? 'qibla.findingNorth' : STATUS_MESSAGE_KEYS[status])}
            </Text>
          ) : (
            <View style={styles.turnContent}>
              <View style={styles.turnCircle}>
                {turnDirection === 'aligned' ? (
                  <Ionicons name="checkmark" size={SIZES.icon.extraSmall} color={COLORS.gold} />
                ) : (
                  <FontAwesome6
                    name={turnDirection === 'right' ? 'arrow-right' : 'arrow-left'}
                    size={SIZES.icon.extraSmall}
                    color={COLORS.gold}
                  />
                )}
              </View>
              <Text style={styles.turnText}>{t(TURN_MESSAGE_KEYS[turnDirection])}</Text>
            </View>
          )}
        </View>
      </View>
      {ready && (
        <View style={styles.infoContainer}>
          <HeadingReadout
            editable={false}
            pointerEvents="none"
            underlineColorAndroid="transparent"
            animatedProps={headingProps}
            style={styles.headingText}
          />
          <View style={styles.infoColumn}>
            <Text style={styles.infoText}>
              {t('qibla.angleLabel')}: {Math.round(qiblaBearing) % 360}°
            </Text>
            <Text style={styles.infoText}>
              {t('qibla.distanceLabel')}: {Math.round(qiblaDistanceKm)} km
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default Compass;
