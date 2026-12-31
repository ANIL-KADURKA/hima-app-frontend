import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { i18n, useAppLocale } from '@/shared/i18n';
import { colors, elevation, radius, spacing, typography } from '@/shared/theme';

export function HomeBrandHeader({ right }: { right?: ReactNode } = {}) {
  useAppLocale();
  return (
    <View style={styles.header}>
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={styles.title}
      >
        {i18n.t('social.home.home')}
      </Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.raised,
  },
  title: {
    ...typography.heading,
    flex: 1,
    minWidth: 0,
    color: colors.primary,
  },
});
