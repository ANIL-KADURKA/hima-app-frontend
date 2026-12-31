import { i18n, useAppLocale } from '@/shared/i18n';
import { Image, StyleSheet } from 'react-native';

import { colors, radius } from '@/shared/theme';

const defaultPortraits = {
  female: require('../../../../assets/discover/portrait-3.jpg'),
  male: require('../../../../assets/discover/portrait-4.jpg'),
  neutral: require('../../../../assets/kanya-mark.png'),
} as const;

export type DefaultPortraitVariant = keyof typeof defaultPortraits;

export function KanyaDefaultPortrait({
  gender,
  variant,
  size,
}: {
  gender?: string | null;
  variant?: DefaultPortraitVariant;
  size: number;
}) {
  useAppLocale();
  const portrait = variant ?? (gender?.toLowerCase() === 'female' ? 'female' : 'male');
  return (
    <Image
      accessibilityLabel={i18n.t('ui.kanya.default.portrait.kanya.default.profile.picture')}
      resizeMode={portrait === 'neutral' ? 'contain' : 'cover'}
      source={defaultPortraits[portrait]}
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
