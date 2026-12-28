import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { Button } from '@/shared/components/Button';
import { AppHeader } from '@/shared/components/AppHeader';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { PaymentsTabBar } from '@/shared/wallet/components/PaymentsTabBar';
import { useWalletOverview } from '@/shared/wallet/hooks/useWalletData';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function WalletScreen() {
  const router = useRouter();
  const wallet = useWalletOverview();
  if (wallet.isPending) return <LoadingIndicator />;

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
      <PaymentsTabBar activeTab="wallet" />
      {wallet.isError ? (
        <View style={styles.card}>
          <Text style={styles.error}>Could not load your wallet.</Text>
          <Button
            label="Try again"
            onPress={() => {
              void wallet.refetch();
            }}
          />
        </View>
      ) : (
        <>
          <View style={styles.balanceCard}>
            <View style={styles.coinBadge}>
              <Text style={styles.coinBadgeText}>H</Text>
            </View>
            <Text style={styles.balanceLabel}>Available balance</Text>
            <Text style={styles.balance}>{wallet.data?.balance ?? 0} coins</Text>
            <Text style={styles.balanceHint}>Use coins for audio and video calls.</Text>
          </View>
          <View style={styles.explanation}>
            <Text style={styles.explanationTitle}>What is a wallet?</Text>
            <Text style={styles.explanationText}>
              Your wallet holds KANYA coins. You buy coins with money and spend them on calls.
            </Text>
          </View>
          <View style={styles.actions}>
            <WalletAction
              icon="＋"
              title="Buy coins"
              description="View coin packages and prices"
              color={colors.primary}
              onPress={() => router.push(APP_ROUTES.coinPackages)}
            />
          </View>
        </>
      )}
    </Screen>
  );
}

function WalletAction({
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
    gap: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  appHeader: { marginHorizontal: -spacing.lg, marginTop: -spacing.xl },
  balanceCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing['2xl'],
    borderRadius: radius.xl,
    backgroundColor: colors.secondary,
  },
  balanceLabel: { ...typography.body, color: colors.secondaryLight },
  balance: { ...typography.heading, color: colors.surface, fontSize: 30 },
  balanceHint: { ...typography.caption, color: colors.secondaryLight, marginTop: spacing.xs },
  coinBadge: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.coin,
  },
  coinBadgeText: { ...typography.heading, color: colors.secondary, fontSize: 22 },
  explanation: { gap: spacing.sm, paddingHorizontal: spacing.sm },
  explanationTitle: { ...typography.label, color: colors.secondary, fontSize: 17 },
  explanationText: { ...typography.body, color: colors.textSecondary, lineHeight: 23 },
  actions: { gap: spacing.lg },
  actionCard: {
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  actionIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  actionIconText: { ...typography.heading, color: colors.surface, fontSize: 24 },
  actionCopy: { flex: 1, gap: spacing.sm },
  actionTitle: { ...typography.label, color: colors.secondary, fontSize: 17 },
  actionDescription: { ...typography.body, color: colors.textSecondary, lineHeight: 20 },
  chevron: { color: colors.primary, fontSize: 30 },
  card: {
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  error: { ...typography.body, color: colors.error },
});
