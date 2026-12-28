import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors, radius, spacing, typography } from '@/shared/theme';
import type { CoinPurchase } from '@/shared/wallet/api/walletApi';

export function PaymentSuccessReceipt({ purchase }: { purchase: CoinPurchase }) {
  const paidOn = new Date(purchase.paidAt ?? purchase.createdAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <View collapsable={false} style={styles.receipt}>
      <View style={styles.successIcon}>
        <Svg width={72} height={72} viewBox="0 0 72 72">
          <Circle cx={36} cy={36} r={36} fill="#25BF68" />
          <Path
            d="m20 37 10 10 23-25"
            fill="none"
            stroke="#FFFFFF"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={7}
          />
        </Svg>
      </View>
      <Text style={styles.title}>Payment Successful</Text>
      <Text style={styles.subtitle}>Your coins have been added to your wallet.</Text>
      <Text style={styles.amount}>₹{purchase.amountInr}</Text>
      <Text style={styles.receiptPill}>Transaction Receipt</Text>

      <View style={styles.detailsCard}>
        <DetailRow label="Transaction ID" value={purchase.receiptNumber} />
        <DetailRow label="Paid on" value={paidOn} />
        <DetailRow label="Payment method" value={purchase.paymentMethod || 'Online payment'} />
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status</Text>
          <Text style={styles.status}>Success</Text>
        </View>
      </View>

      <View style={styles.coinsCard}>
        <CoinGlyph />
        <View style={styles.coinsCopy}>
          <Text style={styles.coinsTitle}>Coins Added</Text>
          <Text style={styles.coinsSubtitle}>Credited to your HIMA wallet</Text>
        </View>
        <Text style={styles.coinsAmount}>+ {purchase.coins} Coins</Text>
      </View>

      <View style={styles.breakdown}>
        <Text style={styles.breakdownTitle}>Payment Breakdown</Text>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>{purchase.packageName}</Text>
          <Text style={styles.breakdownValue}>₹{purchase.amountInr}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Paid</Text>
          <Text style={styles.totalValue}>₹{purchase.amountInr}</Text>
        </View>
      </View>
      <Text style={styles.footer}>HIMA · Payment receipt · {purchase.receiptNumber}</Text>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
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
  return (
    <View style={styles.coinGlyph}>
      <Svg width={48} height={48} viewBox="0 0 48 48">
        <Rect x={7} y={23} width={34} height={13} rx={7} fill="#FFA800" />
        <Rect x={7} y={17} width={34} height={13} rx={7} fill="#FFBE18" />
        <Rect x={7} y={11} width={34} height={13} rx={7} fill="#FFD34D" />
        <Circle cx={24} cy={17.5} r={10} fill="#FFB000" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  receipt: {
    alignItems: 'stretch',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing.xl,
    borderRadius: 28,
    backgroundColor: colors.surface,
    marginBottom: spacing['2xl'],
  },
  successIcon: { alignItems: 'center' },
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
    paddingHorizontal: spacing.lg,
    borderRadius: radius.xl,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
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
