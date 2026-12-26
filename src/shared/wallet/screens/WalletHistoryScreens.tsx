import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';

import { Button } from '@/shared/components/Button';
import { AppHeader } from '@/shared/components/AppHeader';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { useCoinActivity, usePurchaseHistory } from '@/shared/wallet/hooks/useWalletData';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function PurchaseHistoryScreen() {
  const query = usePurchaseHistory();
  return (
    <HistoryLayout
      title="Purchase history"
      description="Money payments made to buy HIMA coin packages."
      pending={query.isPending}
      failed={query.isError}
      empty={!query.data?.length}
      retry={() => void query.refetch()}
    >
      {query.data?.map((item) => (
        <HistoryRow
          key={item.id}
          title={item.packageName}
          detail={`${new Date(item.createdAt).toLocaleDateString()} · ${item.status}`}
          amount={`+${item.coins} coins`}
        />
      ))}
    </HistoryLayout>
  );
}

export function CoinActivityScreen() {
  const query = useCoinActivity();
  return (
    <HistoryLayout
      title="Coin activity"
      description="A complete record of coins added to or spent from your wallet."
      pending={query.isPending}
      failed={query.isError}
      empty={!query.data?.length}
      retry={() => void query.refetch()}
    >
      {query.data?.map((item) => (
        <HistoryRow
          key={item.id}
          title={item.description}
          detail={`${new Date(item.createdAt).toLocaleDateString()} · Balance ${item.balanceAfter}`}
          amount={`${item.amount > 0 ? '+' : ''}${item.amount} coins`}
          debit={item.amount < 0}
        />
      ))}
    </HistoryLayout>
  );
}

function HistoryLayout({
  title,
  description,
  pending,
  failed,
  empty,
  retry,
  children,
}: {
  title: string;
  description: string;
  pending: boolean;
  failed: boolean;
  empty: boolean;
  retry: () => void;
  children: ReactNode;
}) {
  const router = useRouter();
  if (pending) return <LoadingIndicator />;
  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
    >
      <AppHeader
        icon="back"
        title={title}
        subtitle={description}
        onBack={() => router.back()}
        style={styles.appHeader}
      />
      {failed ? (
        <View style={styles.messageCard}>
          <Text style={styles.error}>Could not load this history.</Text>
          <Button label="Try again" onPress={retry} />
        </View>
      ) : empty ? (
        <View style={styles.messageCard}>
          <Text style={styles.emptyTitle}>Nothing here yet</Text>
          <Text style={styles.description}>
            Your activity will appear here when you start using coins.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>{children}</View>
      )}
    </Screen>
  );
}

function HistoryRow({
  title,
  detail,
  amount,
  debit = false,
}: {
  title: string;
  detail: string;
  amount: string;
  debit?: boolean;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
      <Text style={[styles.amount, debit && styles.debit]}>{amount}</Text>
    </View>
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
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 23 },
  list: { gap: spacing.lg },
  row: {
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  rowCopy: { flex: 1, gap: spacing.sm },
  rowTitle: { ...typography.label, color: colors.text, fontSize: 16 },
  detail: { ...typography.caption, color: colors.textSecondary },
  amount: { ...typography.label, color: colors.success, textAlign: 'right' },
  debit: { color: colors.error },
  messageCard: {
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  emptyTitle: { ...typography.label, color: colors.secondary, fontSize: 17 },
  error: { ...typography.body, color: colors.error },
});
