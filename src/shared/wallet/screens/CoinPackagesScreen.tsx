import { i18n, useAppLocale } from '@/shared/i18n';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/shared/components/Button';
import { AppHeader } from '@/shared/components/AppHeader';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { useCoinPackages } from '@/shared/wallet/hooks/useWalletData';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';
import { useState } from 'react';
import { ConfirmationModal } from '@/shared/ConfirmationModal';
import { useCashfreeCheckout } from '@/shared/wallet/hooks/useCashfreeCheckout';
import { APP_ROUTES } from '@/routes';

export function CoinPackagesScreen() {
  useAppLocale();
  const router = useRouter();
  const packages = useCoinPackages();
  const cashfree = useCashfreeCheckout();
  const [confirmation, setConfirmation] = useState<'addPhone' | 'buy' | null>(null);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);

  if (packages.isPending) return <LoadingIndicator />;

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
    >
      <AppHeader
        icon="back"
        title={i18n.t('ui.coin.packages.screen.choose.your.coins')}
        subtitle={i18n.t('ui.coin.packages.screen.pick.a.package.that.works.for.you.bonus.coins')}
        onBack={() => router.back()}
        style={styles.appHeader}
      />
      {packages.isError ? (
        <View style={styles.errorCard}>
          <Text style={styles.error}>
            {i18n.t('ui.coin.packages.screen.could.not.load.coin.packages')}
          </Text>
          <Button label={i18n.t('account.retry')} onPress={() => void packages.refetch()} />
        </View>
      ) : (
        <View style={styles.packageList}>
          {packages.data?.map((item) => (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected: selectedPackageId === item.id }}
              key={item.id}
              onPress={() => {
                setSelectedPackageId(item.id);
                cashfree.clearMessage();
              }}
              style={[
                styles.packageCard,
                item.isPopular && styles.featuredCard,
                selectedPackageId === item.id && styles.selectedCard,
              ]}
            >
              {item.isPopular ? (
                <Text style={styles.popular}>{i18n.t('ui.coin.packages.screen.recommended')}</Text>
              ) : null}
              <View style={styles.packageTop}>
                <View>
                  <Text style={styles.packageName}>{item.name}</Text>
                  <Text style={styles.totalCoins}>
                    {item.totalCoins}
                    {i18n.t('ui.coin.packages.screen.coins')}
                  </Text>
                </View>
                <Text style={styles.price}>₹{item.priceInr}</Text>
              </View>

              {item.bonusCoins > 0 ? (
                <>
                  <View style={styles.divider} />
                  <Text style={styles.breakdown}>
                    {item.baseCoins}
                    {i18n.t('ui.coin.packages.screen.base.coins')}
                    {i18n.t('wallet.packages.bonusCoins', { amount: item.bonusCoins })}
                  </Text>
                </>
              ) : null}
            </Pressable>
          ))}
          {cashfree.checkout.error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {cashfree.checkout.error instanceof Error
                ? cashfree.checkout.error.message
                : i18n.t('ui.CoinPackagesScreen.could.not.start.payment')}
            </Text>
          ) : null}
          {cashfree.message ? (
            <Text accessibilityRole="alert" style={styles.paymentMessage}>
              {cashfree.message}
            </Text>
          ) : null}
          <Button
            label={i18n.t('ui.coin.packages.screen.proceed.to.buy')}
            disabled={!selectedPackageId || cashfree.isCheckoutActive}
            isLoading={cashfree.checkout.isPending}
            loadingLabel={i18n.t('ui.coin.packages.screen.starting.payment')}
            onPress={() => {
              setConfirmation(cashfree.needsPhoneNumber ? 'addPhone' : 'buy');
            }}
          />
          {confirmation && (
            <ConfirmationModal
              action={confirmation}
              busy={cashfree.checkout.isPending}
              onCancel={() => setConfirmation(null)}
              onConfirm={() => {
                if (confirmation === 'buy' && cashfree.needsPhoneNumber) {
                  setConfirmation('addPhone');
                  return;
                }
                setConfirmation(null);
                if (confirmation === 'addPhone') {
                  router.push(APP_ROUTES.editProfile);
                  return;
                }
                if (selectedPackageId) cashfree.checkout.mutate(selectedPackageId);
              }}
            />
          )}
        </View>
      )}
      <Modal
        transparent
        statusBarTranslucent
        visible={cashfree.isVerifying}
        animationType="fade"
        onRequestClose={() => undefined}
      >
        <View style={styles.verificationBackdrop}>
          <View style={styles.verificationCard}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.verificationTitle}>
              {i18n.t('ui.coin.packages.screen.confirming.payment')}
            </Text>
            <Text style={styles.verificationCopy}>
              {i18n.t('ui.coin.packages.screen.please.wait.while.we.securely.update.your.wallet')}
            </Text>
          </View>
        </View>
      </Modal>
    </Screen>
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
  appHeader: { marginHorizontal: 0, marginTop: 0 },
  packageList: { gap: spacing.lg },
  balanceCard: {
    boxShadow: elevation.raised,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
    backgroundColor: colors.secondary,
  },
  balanceLabel: { ...typography.label, color: colors.surface, fontSize: 16 },
  balanceHint: { ...typography.caption, color: colors.textMuted },
  balance: { ...typography.label, color: colors.coin, fontSize: 18 },
  packageCard: {
    boxShadow: elevation.raised,
    gap: spacing.lg,
    padding: spacing.xl,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
  },
  featuredCard: {
    backgroundColor: colors.primaryLight,
  },
  selectedCard: { borderColor: colors.primary },
  popular: {
    ...typography.caption,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    color: colors.surface,
    backgroundColor: colors.primary,
    fontWeight: '700',
  },
  packageTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  packageName: { ...typography.label, color: colors.secondary, fontSize: 18 },
  totalCoins: { ...typography.heading, marginTop: spacing.xs, color: colors.text, fontSize: 25 },
  price: { ...typography.heading, color: colors.primary, fontSize: 22 },
  divider: { height: 1, backgroundColor: colors.border },
  breakdown: { ...typography.body, color: colors.textSecondary },
  selectLabel: { ...typography.label, color: colors.primary, textAlign: 'right' },
  paymentMessage: {
    ...typography.body,
    padding: spacing.lg,
    borderRadius: radius.lg,
    color: colors.secondary,
    backgroundColor: colors.secondaryLight,
  },
  note: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', lineHeight: 18 },
  errorCard: {
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  error: { ...typography.body, color: colors.error },
  verificationBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing['2xl'],
    backgroundColor: colors.primaryLight,
  },
  verificationCard: {
    boxShadow: elevation.floating,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing['3xl'],
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
  },
  verificationTitle: { ...typography.heading, color: colors.secondary, fontSize: 23 },
  verificationCopy: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
