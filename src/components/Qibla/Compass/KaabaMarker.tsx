import React from 'react';
import { Circle, G, Path } from 'react-native-svg';
import { COLORS } from '../../../const/theme';

type KaabaMarkerProps = {
  // Fixed qibla bearing in degrees. This positions the marker on the dial;
  // the dial and this marker then rotate together as one animated group, so
  // the marker always sits over the real qibla direction
  qiblaBearing: number;
};

// Kaaba icon with the arrow above it, pointing toward the qibla. Only
// re-renders when the bearing itself changes, which happens once, when the
// user's location first resolves, never on every compass heading update
const KaabaMarker = ({ qiblaBearing }: KaabaMarkerProps) => (
  <G rotation={qiblaBearing} origin="160, 160">
    <Circle cx={160} cy={85} r={14} fill="#FFFFFF" />
    <Path
      d="M151,79 L160,76.5 L169,79 L169,90.5 L160,93 L151,90.5 Z"
      fill="none"
      stroke="#000000"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M160,76.5 L160,93 M151,81.5 L160,79 L169,81.5 M151,83.5 L160,81 L169,83.5"
      fill="none"
      stroke="#000000"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M153,85 L153,86 M155.5,84.25 L155.5,85.25 M158,83.5 L158,84.5 M162,83.5 L162,84.5 M164.5,84.25 L164.5,85.25 M167,85 L167,86"
      fill="none"
      stroke="#000000"
      strokeWidth={0.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M160,59 Q160.5,59 161,60 L165.5,67.5 Q166,69 164.5,68.5 L160,66.5 L155.5,68.5 Q154,69 154.5,67.5 L159,60 Q159.5,59 160,59 Z"
      fill={COLORS.gold}
    />
  </G>
);

export default React.memo(KaabaMarker);
