import { i18n, useAppLocale } from '@/shared/i18n';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  formatCreatorEarnings,
  useCreatorEarnings,
} from '@/creator/earnings/hooks/useCreatorEarnings';
import { AppHeader } from '@/shared/components/AppHeader';
import { useAppAlert } from '@/shared/AlertProvider';
import { Button } from '@/shared/components/Button';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

const transactionDate = () =>
  new Intl.DateTimeFormat(i18n.locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export function CreatorEarningsScreen() {
  useAppLocale();
  const earnings = useCreatorEarnings();
  const showAlert = useAppAlert();
  const balance = earnings.data?.balancePaise;
  const minimum = earnings.data?.minimumWithdrawalPaise;
  const meetsMinimum =
    !earnings.isError && balance !== undefined && minimum != null && balance >= minimum;

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.screen}>
      <AppHeader icon="back" title={i18n.t('ui.creator.earnings.screen.earnings')} />
      <FlatList
        data={earnings.data?.transactions ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        refreshing={earnings.isRefetching}
        onRefresh={() => void earnings.refetch()}
        ListHeaderComponent={
          <>
            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>
                {i18n.t('ui.creator.earnings.screen.earnings.balance')}
              </Text>
              <Text style={styles.balance}>
                {balance === undefined ? '—' : formatCreatorEarnings(balance)}
              </Text>
              <Button
                label={i18n.t('ui.creator.earnings.screen.withdraw')}
                disabled={!meetsMinimum}
                onPress={() =>
                  showAlert(
                    i18n.t('ui.creator.earnings.screen.withdraw'),
                    i18n.t('ui.creator.earnings.screen.payouts.are.not.available.yet'),
                  )
                }
                style={styles.withdrawButton}
              />
              {minimum != null ? (
                <Text style={styles.balanceLabel}>
                  {i18n.t('ui.creator.earnings.screen.minimum.withdrawal')}
                  {formatCreatorEarnings(minimum)}
                </Text>
              ) : earnings.data ? (
                <Text style={styles.balanceLabel}>
                  {i18n.t('ui.creator.earnings.screen.withdrawal.minimum.unavailable')}
                </Text>
              ) : null}
            </View>
            <Text accessibilityRole="header" style={styles.heading}>
              {i18n.t('profile.shortcut.transactions')}
            </Text>
          </>
        }
        ListEmptyComponent={
          earnings.isPending ? (
            <ActivityIndicator color={colors.primary} />
          ) : earnings.isError ? (
            <View style={styles.message}>
              <Text accessibilityRole="alert" style={styles.secondary}>
                {i18n.t('ui.creator.earnings.screen.could.not.load.earnings')}
              </Text>
              <Button
                label={i18n.t('account.retry')}
                variant="outline"
                onPress={() => void earnings.refetch()}
              />
            </View>
          ) : (
            <View style={styles.message}>
              <Text style={styles.secondary}>
                {i18n.t('ui.creator.earnings.screen.your.earnings.transactions.will.appear.here')}
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.transaction}>
            <View style={styles.transactionDetails}>
              <Text style={styles.description}>{item.description}</Text>
              <Text style={styles.secondary}>
                {transactionDate().format(new Date(item.createdAt))}
              </Text>
            </View>
            <Text style={[styles.amount, item.amountPaise > 0 && styles.credit]}>
              {item.amountPaise > 0 ? '+' : ''}
              {formatCreatorEarnings(item.amountPaise)}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  balanceCard: {
    gap: spacing.xs,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
    boxShadow: elevation.raised,
    backgroundColor: colors.secondary,
  },
  balanceLabel: { ...typography.label, color: colors.secondaryLight },
  balance: { ...typography.heading, color: colors.surface, fontSize: 32, lineHeight: 40 },
  withdrawButton: { marginTop: spacing.sm },
  heading: { ...typography.heading, fontSize: 20, color: colors.text, marginTop: spacing.xl },
  message: {
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius['2xl'],
    boxShadow: elevation.raised,
  },
  transaction: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius['2xl'],
    boxShadow: elevation.raised,
    backgroundColor: colors.surface,
  },
  transactionDetails: { flex: 1, gap: spacing.xs },
  description: { ...typography.label, color: colors.text },
  secondary: { ...typography.caption, color: colors.textSecondary },
  amount: { ...typography.label, color: colors.text },
  credit: { color: '#087650' },
});
