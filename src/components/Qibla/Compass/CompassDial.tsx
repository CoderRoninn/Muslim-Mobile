import React from 'react';
import { useTranslation } from 'react-i18next';
import { Line, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../../../const/theme';

// One uniform tick style now, every 5 degrees, all the way around. The
// letters and numbers sit further inside the ring (radius 100 and 128) than
// the ticks (radius 148), so a tick under a letter or number does not
// overlap it. 30 degrees apart (0 to 30, 30 to 60, and so on) always has 6
// of these ticks between them, like the minute marks between the numbers
// on a clock face
const TICK_STROKE = 'rgba(244, 241, 234, 0.5)';
const TICK_ANGLES = Array.from({ length: 72 }, (_, i) => i * 5);

// Fixed positions in the dial's coordinate space. The parent View rotates.
const DIRECTIONS = [
  { labelKey: 'qibla.directions.north', x: 160, y: 40, color: COLORS.text, fontSize: 18 },
  { labelKey: 'qibla.directions.east', x: 280, y: 160, color: COLORS.text, fontSize: 16 },
  { labelKey: 'qibla.directions.south', x: 160, y: 280, color: COLORS.text, fontSize: 16 },
  { labelKey: 'qibla.directions.west', x: 40, y: 160, color: COLORS.text, fontSize: 16 },
];

// Muted, smaller than the letters so they read as secondary information
const DEGREE_LABEL_COLOR = 'rgba(244, 241, 234, 0.55)';

// Degree numbers every 30 degrees, skipping the 4 letter spots, 118 units
// from the center. Ticks run from radius 142 down to 133, so this leaves a
// clear gap below the tick's inner tip instead of the text crossing it
const DEGREE_LABELS = [
  { label: '30°', x: 219, y: 58 },
  { label: '60°', x: 262, y: 101 },
  { label: '120°', x: 262, y: 219 },
  { label: '150°', x: 219, y: 262 },
  { label: '210°', x: 101, y: 262 },
  { label: '240°', x: 58, y: 219 },
  { label: '300°', x: 58, y: 101 },
  { label: '330°', x: 101, y: 58 },
];

// The static legend can be reused when the Kaaba marker is added.
const CompassDial = () => {
  const { t } = useTranslation();

  return (
    <>
      {TICK_ANGLES.map((angle) => (
        <Line
          key={angle}
          x1={160}
          y1={18}
          x2={160}
          y2={27}
          stroke={TICK_STROKE}
          strokeWidth={1.5}
          strokeLinecap="round"
          rotation={angle}
          origin="160, 160"
        />
      ))}

      {DIRECTIONS.map((direction) => (
        <SvgText
          key={direction.labelKey}
          x={direction.x}
          y={direction.y}
          fill={direction.color}
          fontSize={direction.fontSize}
          fontWeight="700"
          textAnchor="middle"
          alignmentBaseline="middle"
        >
          {t(direction.labelKey)}
        </SvgText>
      ))}

      {DEGREE_LABELS.map((degree) => (
        <SvgText
          key={degree.label}
          x={degree.x}
          y={degree.y}
          fill={DEGREE_LABEL_COLOR}
          fontSize={9}
          fontWeight="600"
          textAnchor="middle"
          alignmentBaseline="middle"
        >
          {degree.label}
        </SvgText>
      ))}
    </>
  );
};

export default React.memo(CompassDial);
