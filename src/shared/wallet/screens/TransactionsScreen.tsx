import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { AppHeader } from '@/shared/components/AppHeader';
import { Screen } from '@/shared/components/Screen';
import { PaymentsTabBar } from '@/shared/wallet/components/PaymentsTabBar';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function TransactionsScreen() {
  const router = useRouter();

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
    >
      <AppHeader
        icon="back"
        title="Payments"
        onBack={() => router.back()}
        style={styles.appHeader}
      />
      <PaymentsTabBar activeTab="transactions" />
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Transactions</Text>
        <Text style={styles.subtitle}>
          Review money payments separately from the coins entering and leaving your wallet.
        </Text>
      </View>

      <View style={styles.actions}>
        <TransactionAction
          icon="₹"
          title="Purchase history"
          description="Payments made with money to buy KANYA coin packages"
          color={colors.success}
          onPress={() => router.push(APP_ROUTES.purchaseHistory)}
        />
        <TransactionAction
          icon="↕"
          title="Coin activity"
          description="Coins received or spent on purchases, calls, rewards and refunds"
          color={colors.accent}
          onPress={() => router.push(APP_ROUTES.coinActivity)}
        />
      </View>

      <View style={styles.tip}>
        <Text style={styles.tipTitle}>What’s the difference?</Text>
        <Text style={styles.tipText}>
          Purchase history tracks your real-money payments. Coin activity tracks changes to your
          KANYA coin balance.
        </Text>
      </View>
    </Screen>
  );
}

function TransactionAction({
  icon,
  title,
  description,
  color,
  onPress,
}: {
  icon: string;
  title: string;
  description: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.actionCard}>
      <View style={[styles.actionIcon, { backgroundColor: color }]}>
        <Text style={styles.actionIconText}>{icon}</Text>
      </View>
      <View style={styles.actionCopy}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionDescription}>{description}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'stretch',
    gap: spacing['2xl'],
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  header: { gap: spacing.md },
  appHeader: { marginHorizontal: -spacing.lg, marginTop: -spacing.xl },
  sectionTitle: { ...typography.heading, color: colors.secondary, fontSize: 24 },
  subtitle: { ...typography.body, color: colors.textSecondary, lineHeight: 24 },
  actions: { gap: spacing.xl },
  actionCard: {
    minHeight: 140,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  actionIcon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  actionIconText: { ...typography.heading, color: colors.surface, fontSize: 25 },
  actionCopy: { flex: 1, gap: spacing.sm },
  actionTitle: { ...typography.label, color: colors.secondary, fontSize: 18 },
  actionDescription: { ...typography.body, color: colors.textSecondary, lineHeight: 21 },
  chevron: { color: colors.primary, fontSize: 30 },
  tip: {
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.secondaryLight,
  },
  tipTitle: { ...typography.label, color: colors.secondary, fontSize: 16 },
  tipText: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },
});
