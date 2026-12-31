import { i18n, useAppLocale } from '@/shared/i18n';
import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import CheckmarkCircle02Icon from '@hugeicons/core-free-icons/CheckmarkCircle02Icon';
import Sorting01Icon from '@hugeicons/core-free-icons/Sorting01Icon';
import { AppIcon } from '@/shared/components/AppIcon';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/Button';
import { AppHeader } from '@/shared/components/AppHeader';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { useCoinActivity, usePurchaseHistory } from '@/shared/wallet/hooks/useWalletData';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';
import type { CoinPurchase } from '@/shared/wallet/api/walletApi';
import { PurchaseReceiptModal } from '@/shared/wallet/components/PurchaseReceiptModal';
import { CoinGlyph } from '@/shared/wallet/components/PaymentSuccessReceipt';

type PurchaseFilter = 'all' | 'completed' | 'pending' | 'other';
type PurchaseSort = 'newest' | 'oldest' | 'amount';

export function PurchaseHistoryScreen() {
  useAppLocale();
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
        title={i18n.t('ui.payments.tab.screen.purchase.history')}
        subtitle={i18n.t(
          'ui.wallet.history.screens.payments.and.receipts.for.your.kanya.coin.packages',
        )}
        onBack={() => router.back()}
        style={styles.appHeader}
      />
      {query.isError ? (
        <View style={styles.messageCard}>
          <Text style={styles.error}>
            {i18n.t('ui.wallet.history.screens.could.not.load.purchase.history')}
          </Text>
          <Button label={i18n.t('account.retry')} onPress={() => void query.refetch()} />
        </View>
      ) : !query.data?.length ? (
        <View style={styles.messageCard}>
          <Text style={styles.emptyTitle}>
            {i18n.t('ui.wallet.history.screens.no.purchases.yet')}
          </Text>
          <Text style={styles.description}>
            {i18n.t('ui.wallet.history.screens.your.coin.package.payments.will.appear.here')}
          </Text>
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
                ['all', i18n.t('calls.filter.all')],
                ['completed', i18n.t('ui.wallet.history.screens.completed')],
                ['pending', i18n.t('social.friends.pending')],
                ['other', i18n.t('ui.wallet.history.screens.failed.refunded')],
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
            <Text style={styles.resultCount}>
              {purchases.length}
              {i18n.t('ui.wallet.history.screens.payments')}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: sortOpen }}
              onPress={() => setSortOpen(true)}
              style={styles.sortButton}
            >
              <HistoryIcon name="sort" color={colors.primary} size={17} />
              <Text style={styles.sortText}>
                {sort === 'newest'
                  ? i18n.t('ui.wallet.history.screens.newest.first')
                  : sort === 'oldest'
                    ? i18n.t('ui.wallet.history.screens.oldest.first')
                    : i18n.t('ui.wallet.history.screens.highest.amount')}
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
                    <Text style={styles.rowTitle}>
                      {i18n.t('ui.wallet.history.screens.coin.recharge')}
                    </Text>
                    <Text style={styles.purchaseDescription}>
                      {item.coins}
                      {i18n.t('ui.wallet.history.screens.coins')}
                      {item.paymentMethod ||
                        item.provider ||
                        i18n.t('wallet.history.onlinePayment')}
                    </Text>
                    <Text style={styles.detail}>
                      {new Date(item.paidAt ?? item.createdAt).toLocaleString(i18n.locale, {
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
              <Text style={styles.emptyTitle}>
                {i18n.t('ui.wallet.history.screens.no.matching.payments')}
              </Text>
              <Text style={styles.description}>
                {i18n.t('ui.wallet.history.screens.choose.another.status.filter')}
              </Text>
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
  useAppLocale();
  const options: { value: PurchaseSort; label: string }[] = [
    { value: 'newest', label: i18n.t('ui.wallet.history.screens.newest.first') },
    { value: 'oldest', label: i18n.t('ui.wallet.history.screens.oldest.first') },
    { value: 'amount', label: i18n.t('ui.wallet.history.screens.highest.amount') },
  ];
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel={i18n.t('ui.wallet.history.screens.close.sort.options')}
        onPress={onClose}
        style={styles.dropdownBackdrop}
      >
        <Pressable style={styles.dropdown}>
          <Text style={styles.dropdownTitle}>
            {i18n.t('ui.wallet.history.screens.sort.payments')}
          </Text>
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

const historyIcons = {
  sort: Sorting01Icon,
  down: ArrowDown01Icon,
  right: ArrowRight01Icon,
  check: CheckmarkCircle02Icon,
};

function HistoryIcon({
  name,
  color,
  size,
}: {
  name: keyof typeof historyIcons;
  color: string;
  size: number;
}) {
  useAppLocale();
  return <AppIcon icon={historyIcons[name]} color={color} size={size} />;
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
  useAppLocale();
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
  useAppLocale();
  const query = useCoinActivity();
  return (
    <HistoryLayout
      title={i18n.t('ui.payments.tab.screen.coin.activity')}
      description={i18n.t('ui.wallet.history.screens.a.complete.record.of.coins.added.to.or.spent')}
      pending={query.isPending}
      failed={query.isError}
      empty={!query.data?.length}
      retry={() => void query.refetch()}
    >
      {query.data?.map((item) => (
        <HistoryRow
          key={item.id}
          title={item.description}
          detail={i18n.t('wallet.history.balance', {
            date: new Date(item.createdAt).toLocaleDateString(i18n.locale),
            balance: item.balanceAfter.toLocaleString(i18n.locale),
          })}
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
  useAppLocale();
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
          <Text style={styles.error}>
            {i18n.t('ui.wallet.history.screens.could.not.load.this.history')}
          </Text>
          <Button label={i18n.t('account.retry')} onPress={retry} />
        </View>
      ) : empty ? (
        <View style={styles.messageCard}>
          <Text style={styles.emptyTitle}>
            {i18n.t('ui.wallet.history.screens.nothing.here.yet')}
          </Text>
          <Text style={styles.description}>
            {i18n.t(
              'ui.wallet.history.screens.your.activity.will.appear.here.when.you.start.using',
            )}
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
  useAppLocale();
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
  appHeader: { marginHorizontal: 0, marginTop: 0 },
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 23 },
  list: { gap: spacing.lg },
  filters: { gap: spacing.sm, paddingRight: spacing.lg },
  filterChip: {
    boxShadow: elevation.low,
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  filterChipSelected: { backgroundColor: colors.primary },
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
    boxShadow: elevation.low,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  sortText: { ...typography.label, color: colors.primary },
  dropdownBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing['2xl'],
    backgroundColor: 'rgba(37, 35, 42, 0.36)',
  },
  dropdown: {
    boxShadow: elevation.floating,
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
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
    boxShadow: elevation.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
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
    boxShadow: elevation.raised,
    minHeight: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.md,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
  },
  rowCopy: { flex: 1, gap: spacing.sm },
  rowTitle: { ...typography.label, color: colors.text, fontSize: 16 },
  detail: { ...typography.caption, color: colors.textSecondary },
  amount: { ...typography.label, color: colors.success, textAlign: 'right' },
  debit: { color: colors.error },
  messageCard: {
    boxShadow: elevation.raised,
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
  },
  emptyTitle: { ...typography.label, color: colors.secondary, fontSize: 17 },
  error: { ...typography.body, color: colors.error },
});
