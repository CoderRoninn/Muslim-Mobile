import { Image, Pressable, Text } from 'react-native';
import type { QuickAccessCardProps } from './props';
import styles from './styles';

const QuickAccessCard = ({ image, title, onPress }: QuickAccessCardProps) => {
  return (
    <Pressable style={styles.container} onPress={onPress}>
      {/* Image of the quick access item */}
      <Image source={image} style={styles.image} resizeMode="contain" />

      {/* Title of the quick access item */}
      <Text style={styles.title}>{title}</Text>
    </Pressable>
  );
};

export default QuickAccessCard;
