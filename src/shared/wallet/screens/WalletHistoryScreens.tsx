import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

import { Button } from '@/shared/components/Button';
import { AppHeader } from '@/shared/components/AppHeader';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { useCoinActivity, usePurchaseHistory } from '@/shared/wallet/hooks/useWalletData';
import { colors, radius, spacing, typography } from '@/shared/theme';
import type { CoinPurchase } from '@/shared/wallet/api/walletApi';
import { PurchaseReceiptModal } from '@/shared/wallet/components/PurchaseReceiptModal';
import { CoinGlyph } from '@/shared/wallet/components/PaymentSuccessReceipt';

type PurchaseFilter = 'all' | 'completed' | 'pending' | 'other';
type PurchaseSort = 'newest' | 'oldest' | 'amount';

export function PurchaseHistoryScreen() {
  const router = useRouter();
  const query = usePurchaseHistory();
  const [filter, setFilter] = useState<PurchaseFilter>('all');
  const [sort, setSort] = useState<PurchaseSort>('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<CoinPurchase | null>(null);
  const purchases = useMemo(() => {
    const filtered = (query.data ?? []).filter((purchase) => {
      if (filter === 'all') return true;
      if (filter === 'other') return !['completed', 'pending'].includes(purchase.status);
      return purchase.status === filter;
    });
    return [...filtered].sort((left, right) => {
      if (sort === 'amount') return Number(right.amountInr) - Number(left.amountInr);
      const difference = new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
      return sort === 'newest' ? difference : -difference;
    });
  }, [filter, query.data, sort]);

  if (query.isPending) return <LoadingIndicator />;
  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
    >
      <AppHeader
        icon="back"
        title="Purchase history"
        subtitle="Payments and receipts for your KANYA coin packages."
        onBack={() => router.back()}
        style={styles.appHeader}
      />
      {query.isError ? (
        <View style={styles.messageCard}>
          <Text style={styles.error}>Could not load purchase history.</Text>
          <Button label="Try again" onPress={() => void query.refetch()} />
        </View>
      ) : !query.data?.length ? (
        <View style={styles.messageCard}>
          <Text style={styles.emptyTitle}>No purchases yet</Text>
          <Text style={styles.description}>Your coin-package payments will appear here.</Text>
        </View>
      ) : (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filters}
          >
            {(
              [
                ['all', 'All'],
                ['completed', 'Completed'],
                ['pending', 'Pending'],
                ['other', 'Failed / refunded'],
              ] as const
            ).map(([value, label]) => (
              <FilterChip
                key={value}
                label={label}
                selected={filter === value}
                onPress={() => setFilter(value)}
              />
            ))}
          </ScrollView>
          <View style={styles.sortRow}>
            <Text style={styles.resultCount}>{purchases.length} payments</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: sortOpen }}
              onPress={() => setSortOpen(true)}
              style={styles.sortButton}
            >
              <HistoryIcon name="sort" color={colors.primary} size={17} />
              <Text style={styles.sortText}>
                {sort === 'newest'
                  ? 'Newest first'
                  : sort === 'oldest'
                    ? 'Oldest first'
                    : 'Highest amount'}
              </Text>
              <HistoryIcon name="down" color={colors.primary} size={16} />
            </Pressable>
          </View>
          {purchases.length ? (
            <View style={styles.list}>
              {purchases.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedPurchase(item)}
                  style={styles.purchaseCard}
                >
                  <View style={styles.purchaseIcon}>
                    <CoinGlyph />
                  </View>
                  <View style={styles.rowCopy}>
                    <Text style={styles.rowTitle}>Coin Recharge</Text>
                    <Text style={styles.purchaseDescription}>
                      {item.coins} coins · {item.paymentMethod || item.provider || 'Online payment'}
                    </Text>
                    <Text style={styles.detail}>
                      {new Date(item.paidAt ?? item.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </Text>
                  </View>
                  <View style={styles.purchaseMeta}>
                    <Text style={styles.purchaseAmount}>+₹{item.amountInr}</Text>
                    <Text style={styles.purchaseStatus}>{item.status}</Text>
                  </View>
                  <HistoryIcon name="right" color={colors.primary} size={22} />
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.messageCard}>
              <Text style={styles.emptyTitle}>No matching payments</Text>
              <Text style={styles.description}>Choose another status filter.</Text>
            </View>
          )}
        </>
      )}
      <PurchaseReceiptModal purchase={selectedPurchase} onClose={() => setSelectedPurchase(null)} />
      <SortDropdown
        visible={sortOpen}
        value={sort}
        onClose={() => setSortOpen(false)}
        onSelect={(value) => {
          setSort(value);
          setSortOpen(false);
        }}
      />
    </Screen>
  );
}

function SortDropdown({
  visible,
  value,
  onClose,
  onSelect,
}: {
  visible: boolean;
  value: PurchaseSort;
  onClose: () => void;
  onSelect: (value: PurchaseSort) => void;
}) {
  const options: { value: PurchaseSort; label: string }[] = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
    { value: 'amount', label: 'Highest amount' },
  ];
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close sort options"
        onPress={onClose}
        style={styles.dropdownBackdrop}
      >
        <Pressable style={styles.dropdown}>
          <Text style={styles.dropdownTitle}>Sort payments</Text>
          {options.map((option) => (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: value === option.value }}
              onPress={() => onSelect(option.value)}
              style={[
                styles.dropdownOption,
                value === option.value && styles.dropdownOptionSelected,
              ]}
            >
              <Text
                style={[
                  styles.dropdownLabel,
                  value === option.value && styles.dropdownLabelSelected,
                ]}
              >
                {option.label}
              </Text>
              {value === option.value ? (
                <HistoryIcon name="check" color={colors.primary} size={20} />
              ) : null}
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function HistoryIcon({
  name,
  color,
  size,
}: {
  name: 'sort' | 'down' | 'right' | 'check';
  color: string;
  size: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
    >
      {name === 'sort' ? (
        <>
          <Path d="M8 6h11M8 12h8M8 18h5" />
          <Path d="m3 7 2-2 2 2M5 5v14" />
        </>
      ) : null}
      {name === 'down' ? <Path d="m7 9 5 5 5-5" /> : null}
      {name === 'right' ? <Path d="m9 6 6 6-6 6" /> : null}
      {name === 'check' ? (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="m8 12 2.6 2.6L16.5 9" />
        </>
      ) : null}
    </Svg>
  );
}

function FilterChip({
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
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.filterChip, selected && styles.filterChipSelected]}
    >
      <Text style={[styles.filterLabel, selected && styles.filterLabelSelected]}>{label}</Text>
    </Pressable>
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
    paddingBottom: spacing['xl'],
  },
  appHeader: { marginHorizontal: -spacing.lg, marginTop: -spacing.xl },
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 23 },
  list: { gap: spacing.lg },
  filters: { gap: spacing.sm, paddingRight: spacing.lg },
  filterChip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  filterChipSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
  filterLabel: { ...typography.label, color: colors.textSecondary },
  filterLabelSelected: { color: colors.surface },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  resultCount: { ...typography.caption, color: colors.textSecondary },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.md,
  },
  sortText: { ...typography.label, color: colors.primary },
  dropdownBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing['2xl'],
    backgroundColor: 'rgba(37, 35, 42, 0.36)',
  },
  dropdown: {
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  dropdownTitle: {
    ...typography.heading,
    marginBottom: spacing.sm,
    color: colors.secondary,
    fontSize: 20,
  },
  dropdownOption: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
  },
  dropdownOptionSelected: { backgroundColor: colors.primaryLight },
  dropdownLabel: { ...typography.body, color: colors.text },
  dropdownLabelSelected: { color: colors.primaryDark, fontWeight: '700' },
  purchaseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  purchaseIcon: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
  },
  purchaseDescription: { ...typography.label, color: colors.textSecondary },
  purchaseMeta: { alignItems: 'flex-end', gap: spacing.sm },
  purchaseAmount: { ...typography.label, color: colors.primaryDark, fontSize: 17 },
  purchaseStatus: {
    ...typography.caption,
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    color: colors.primaryDark,
    backgroundColor: colors.primaryLight,
    textTransform: 'capitalize',
  },
  row: {
    minHeight: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.md,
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
