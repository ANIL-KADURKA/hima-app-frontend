import { i18n, useAppLocale } from '@/shared/i18n';
import Coins01Icon from '@hugeicons/core-free-icons/Coins01Icon';
import Tick01Icon from '@hugeicons/core-free-icons/Tick01Icon';
import { AppIcon } from '@/shared/components/AppIcon';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography, elevation } from '@/shared/theme';
import type { CoinPurchase } from '@/shared/wallet/api/walletApi';

export function PaymentSuccessReceipt({ purchase }: { purchase: CoinPurchase }) {
  useAppLocale();
  const paidOn = new Date(purchase.paidAt ?? purchase.createdAt).toLocaleString(i18n.locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <View collapsable={false} style={styles.receipt}>
      <View style={styles.successIcon}>
        <AppIcon icon={Tick01Icon} size={42} color={colors.surface} strokeWidth={3} />
      </View>
      <Text style={styles.title}>{i18n.t('ui.payment.success.receipt.payment.successful')}</Text>
      <Text style={styles.subtitle}>
        {i18n.t('ui.payment.success.receipt.your.coins.have.been.added.to.your.wallet')}
      </Text>
      <Text style={styles.amount}>₹{purchase.amountInr}</Text>
      <Text style={styles.receiptPill}>
        {i18n.t('ui.payment.success.receipt.transaction.receipt')}
      </Text>

      <View style={styles.detailsCard}>
        <DetailRow
          label={i18n.t('ui.payment.success.receipt.receipt.id')}
          value={purchase.receiptNumber}
        />
        <DetailRow label={i18n.t('ui.payment.success.receipt.paid.on')} value={paidOn} />
        <DetailRow
          label={i18n.t('ui.payment.success.receipt.payment.method')}
          value={purchase.paymentMethod || i18n.t('wallet.history.onlinePayment')}
        />
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>{i18n.t('ui.payment.success.receipt.status')}</Text>
          <Text style={styles.status}>{i18n.t('ui.payment.success.receipt.success')}</Text>
        </View>
      </View>

      <View style={styles.coinsCard}>
        <CoinGlyph />
        <View style={styles.coinsCopy}>
          <Text style={styles.coinsTitle}>{i18n.t('ui.payment.success.receipt.coins.added')}</Text>
          <Text style={styles.coinsSubtitle}>
            {i18n.t('ui.payment.success.receipt.credited.to.your.kanya.wallet')}
          </Text>
        </View>
        <Text style={styles.coinsAmount}>
          + {purchase.coins}
          {i18n.t('ui.payment.success.receipt.coins')}
        </Text>
      </View>

      <View style={styles.breakdown}>
        <Text style={styles.breakdownTitle}>
          {i18n.t('ui.payment.success.receipt.payment.breakdown')}
        </Text>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>{purchase.packageName}</Text>
          <Text style={styles.breakdownValue}>₹{purchase.amountInr}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{i18n.t('ui.payment.success.receipt.total.paid')}</Text>
          <Text style={styles.totalValue}>₹{purchase.amountInr}</Text>
        </View>
      </View>
      <Text style={styles.footer}>
        {i18n.t('ui.payment.success.receipt.kanya.payment.receipt')}
        {purchase.receiptNumber}
      </Text>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  useAppLocale();
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text selectable style={styles.detailValue}>
        {value}
      </Text>
    </View>
  );
}

export function CoinGlyph() {
  useAppLocale();
  return (
    <View style={styles.coinGlyph}>
      <AppIcon icon={Coins01Icon} size={38} color="#AD6900" />
    </View>
  );
}

const styles = StyleSheet.create({
  receipt: {
    boxShadow: elevation.raised,
    alignItems: 'stretch',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing.xl,
    borderRadius: 28,
    backgroundColor: colors.surface,
    marginBottom: spacing['2xl'],
  },
  successIcon: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#25BF68',
  },
  title: { ...typography.heading, color: '#171026', textAlign: 'center', fontSize: 27 },
  subtitle: { ...typography.body, color: '#77718B', textAlign: 'center' },
  amount: {
    color: colors.primaryDark,
    fontSize: 38,
    lineHeight: 44,
    fontWeight: '800',
    textAlign: 'center',
  },
  receiptPill: {
    ...typography.label,
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    color: colors.primaryDark,
    backgroundColor: colors.primaryLight,
  },
  detailsCard: {
    boxShadow: elevation.low,
    paddingHorizontal: spacing.lg,
    borderRadius: radius['2xl'],
    backgroundColor: '#FFF7FB',
  },
  detailRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  detailLabel: { ...typography.body, flex: 1, color: '#4A4559', fontSize: 14 },
  detailValue: { ...typography.label, flex: 1.4, color: '#201A2C', textAlign: 'right' },
  status: {
    ...typography.label,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    color: '#086C38',
    backgroundColor: '#C8F8D9',
  },
  coinsCard: {
    boxShadow: elevation.low,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius['2xl'],
    backgroundColor: colors.primaryLight,
  },
  coinGlyph: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  coinsCopy: { flex: 1 },
  coinsTitle: { ...typography.label, color: '#211231', fontSize: 16 },
  coinsSubtitle: { ...typography.caption, color: colors.textSecondary },
  coinsAmount: { ...typography.heading, color: colors.primaryDark, fontSize: 19 },
  breakdown: {
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#EDE8F1',
  },
  breakdownTitle: { ...typography.label, color: '#20152C', fontSize: 17 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.lg },
  breakdownLabel: { ...typography.body, flex: 1, color: '#332A3F' },
  breakdownValue: { ...typography.label, color: '#332A3F' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
  },
  totalLabel: { ...typography.label, color: '#24182E', fontSize: 16 },
  totalValue: { ...typography.label, color: colors.primaryDark, fontSize: 17 },
  footer: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
});
