export type HeaderProps = {
  locationLabel: string | null;
  // Runs when the back button is pressed
  onBackPress: () => void;
  // Runs when the right icon is pressed and undefined until that feature is built
  onIconPress?: () => void;
};
