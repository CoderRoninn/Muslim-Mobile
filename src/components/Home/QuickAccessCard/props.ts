import type { ImageSourcePropType } from 'react-native';

export type QuickAccessCardProps = {
  image: ImageSourcePropType;
  title: string;
  // Runs when the card is pressed and undefined when the card has no screen yet
  onPress?: () => void;
};
