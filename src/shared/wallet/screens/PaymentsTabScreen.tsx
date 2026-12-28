import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { AppHeader } from '@/shared/components/AppHeader';
import { Button } from '@/shared/components/Button';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { useWalletOverview } from '@/shared/wallet/hooks/useWalletData';
import { colors, radius, spacing, typography } from '@/shared/theme';

type PaymentsTab = 'wallet' | 'transactions';

export function PaymentsTabScreen({ standalone = false }: { standalone?: boolean } = {}) {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const activeTab: PaymentsTab = params.tab === 'transactions' ? 'transactions' : 'wallet';

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
    >
      {standalone ? (
        <AppHeader
          icon="back"
          title="Payments"
          onBack={() => {
            if (router.canGoBack()) router.back();
            else router.replace(APP_ROUTES.home);
          }}
          style={styles.appHeader}
        />
      ) : (
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Text style={styles.headerIconText}>₹</Text>
          </View>
          <View style={styles.headerText}>
            <Text
              accessibilityRole="header"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={styles.title}
            >
              Payments
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={styles.subtitle}
            >
              Manage your KANYA coins and payment activity
            </Text>
          </View>
        </View>
      )}
      <View accessibilityRole="tablist" style={styles.tabs}>
        <TabButton
          label="Wallet"
          selected={activeTab === 'wallet'}
          onPress={() => router.setParams({ tab: 'wallet' })}
        />
        <TabButton
          label="Transactions"
          selected={activeTab === 'transactions'}
          onPress={() => router.setParams({ tab: 'transactions' })}
        />
      </View>
      {activeTab === 'wallet' ? <WalletTab /> : <TransactionsTab />}
    </Screen>
  );
}

function TabButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.tab, selected && styles.selectedTab]}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.tabLabel, selected && styles.selectedTabLabel]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function WalletTab() {
  const router = useRouter();
  const wallet = useWalletOverview();
  if (wallet.isPending) return <LoadingIndicator />;
  if (wallet.isError)
    return (
      <View style={styles.messageCard}>
        <Text style={styles.error}>Could not load your wallet.</Text>
        <Button label="Try again" onPress={() => void wallet.refetch()} />
      </View>
    );
  return (
    <View style={styles.tabContent}>
      <View style={styles.balanceCard}>
        <View style={styles.coinBadge}>
          <Text style={styles.coinBadgeText}>K</Text>
        </View>
        <Text style={styles.balanceLabel}>Available balance</Text>
        <Text style={styles.balance}>{wallet.data?.balance ?? 0} coins</Text>
        <Text style={styles.balanceHint}>Use coins for audio and video calls.</Text>
      </View>
      <ActionCard
        icon="＋"
        title="Buy coins"
        description="View packages, prices and bonus coins"
        color={colors.primary}
        onPress={() => router.push(APP_ROUTES.coinPackages)}
      />
    </View>
  );
}

function TransactionsTab() {
  const router = useRouter();
  return (
    <View style={styles.tabContent}>
      <ActionCard
        icon="₹"
        title="Purchase history"
        description="Money payments made to buy coin packages"
        color={colors.success}
        onPress={() => router.push(APP_ROUTES.purchaseHistory)}
      />
      <ActionCard
        icon="↕"
        title="Coin activity"
        description="Every coin added or spent on calls, rewards and refunds"
        color={colors.accent}
        onPress={() => router.push(APP_ROUTES.coinActivity)}
      />
    </View>
  );
}

function ActionCard({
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
    paddingTop: spacing.sm,
    paddingBottom: spacing['2xl'],
  },
  appHeader: { marginHorizontal: -spacing.lg, marginTop: -spacing.sm, marginBottom: 0 },
  header: { minHeight: 68, flexDirection: 'row', alignItems: 'center' },
  headerIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.secondary,
  },
  headerIconText: { ...typography.heading, color: colors.surface, fontSize: 22 },
  headerText: { flex: 1, marginLeft: spacing.md },
  title: {
    ...typography.heading,
    color: colors.text,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
  },
  subtitle: { ...typography.caption, color: colors.textSecondary, fontSize: 13 },
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  tab: {
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  selectedTab: { borderColor: colors.primary, backgroundColor: colors.primary },
  tabLabel: { ...typography.label, color: colors.textSecondary, fontSize: 13 },
  selectedTabLabel: { color: colors.surface },
  tabContent: { gap: spacing.xl },
  balanceCard: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing['2xl'],
    borderRadius: radius.xl,
    backgroundColor: colors.secondary,
  },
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
  balanceLabel: { ...typography.body, color: colors.secondaryLight },
  balance: { ...typography.heading, color: colors.surface, fontSize: 30 },
  balanceHint: { ...typography.caption, color: colors.secondaryLight, marginTop: spacing.xs },
  actionCard: {
    minHeight: 116,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  actionIcon: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  actionIconText: { ...typography.heading, color: colors.surface, fontSize: 24 },
  actionCopy: { flex: 1, gap: spacing.sm },
  actionTitle: { ...typography.label, color: colors.secondary, fontSize: 17 },
  actionDescription: { ...typography.body, color: colors.textSecondary, lineHeight: 21 },
  chevron: { color: colors.primary, fontSize: 30 },
  messageCard: {
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  error: { ...typography.body, color: colors.error },
});
