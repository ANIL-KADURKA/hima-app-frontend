import { Image, StyleSheet } from 'react-native';

import { colors, radius } from '@/shared/theme';

const defaultPortraits = {
  female: require('../../../../assets/discover/portrait-3.jpg'),
  male: require('../../../../assets/discover/portrait-4.jpg'),
} as const;

export function KanyaDefaultPortrait({ gender, size }: { gender: string | null; size: number }) {
  const normalizedGender = gender?.toLowerCase();
  const source = normalizedGender === 'female' ? defaultPortraits.female : defaultPortraits.male;
  return (
    <Image
      accessibilityLabel="KANYA default profile picture"
      resizeMode="cover"
      source={source}
      style={[styles.portrait, { width: size, height: size }]}
    />
  );
}

const styles = StyleSheet.create({
  portrait: {
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
  },
});
