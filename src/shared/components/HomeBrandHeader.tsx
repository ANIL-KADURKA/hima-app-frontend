import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { i18n } from '@/shared/i18n';
import { colors, spacing, typography } from '@/shared/theme';

export function HomeBrandHeader({ right }: { right?: ReactNode } = {}) {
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
    paddingTop: spacing.sm,
  },
  title: {
    ...typography.heading,
    flex: 1,
    minWidth: 0,
    color: colors.primary,
  },
});
