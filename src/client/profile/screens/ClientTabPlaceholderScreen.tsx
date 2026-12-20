import { StyleSheet, Text, View } from 'react-native';

import { clientProfileContent } from '@/client/content/profile';
import { Screen } from '@/shared/components/Screen';
import { colors, spacing, typography } from '@/shared/theme';

export function ClientTabPlaceholderScreen({ title }: { title: string }) {
  return (
    <Screen variant="full" edges={['top', 'left', 'right']}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.subtitle}>{clientProfileContent.tabs.comingSoon}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing['2xl'],
  },
  title: { ...typography.heading, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
