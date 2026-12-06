import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/shared/components/Button';
import { Screen } from '@/shared/components/Screen';
import { i18n } from '@/shared/i18n';
import { colors, spacing, typography } from '@/shared/theme';

type AccountAccessErrorProps = {
  message: string;
  onRetry: () => void;
};

export function AccountAccessError({ message, onRetry }: AccountAccessErrorProps) {
  return (
    <Screen>
      <View style={styles.content}>
        <Text accessibilityRole="alert" style={styles.message}>
          {message}
        </Text>
        <Button label={i18n.t('account.retry')} onPress={onRetry} variant="outline" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    gap: spacing.lg,
    alignItems: 'center',
  },
  message: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
  },
});
