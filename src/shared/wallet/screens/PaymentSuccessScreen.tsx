import { i18n, useAppLocale } from '@/shared/i18n';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

import { useAppAlert } from '@/shared/AlertProvider';
import { useCurrentUser } from '@/auth/hooks/useCurrentUser';
import { getAccountDestination } from '@/auth/utils/accountDestination';
import { APP_ROUTES } from '@/routes';
import { Button } from '@/shared/components/Button';
import { AppBackIcon } from '@/shared/components/AppBackIcon';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { colors, radius, spacing, typography } from '@/shared/theme';
import { PaymentSuccessReceipt } from '@/shared/wallet/components/PaymentSuccessReceipt';
import { usePurchaseHistory } from '@/shared/wallet/hooks/useWalletData';

export function PaymentSuccessScreen() {
  useAppLocale();
  const showAlert = useAppAlert();
  const router = useRouter();
  const { currentUser } = useCurrentUser();
  const isCreator = getAccountDestination(currentUser.data?.roleCodes ?? []) === APP_ROUTES.creator;
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const purchases = usePurchaseHistory();
  const receiptRef = useRef<ComponentRef<typeof View>>(null);
  const [action, setAction] = useState<'download' | 'share' | null>(null);
  const purchase = purchases.data?.find((item) => item.orderId === orderId);

  const goToWallet = useCallback(() => {
    if (isCreator) router.dismissTo(APP_ROUTES.wallet);
    else router.replace(APP_ROUTES.clientPaymentsWallet);
  }, [isCreator, router]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        goToWallet();
        return true;
      });
      return () => subscription.remove();
    }, [goToWallet]),
  );

  async function captureReceipt(): Promise<string> {
    if (!receiptRef.current)
      throw new Error(i18n.t('ui.purchase.receipt.modal.receipt.is.not.ready.yet'));
    return captureRef(receiptRef, { format: 'png', quality: 1, result: 'tmpfile' });
  }

  async function downloadReceipt() {
    setAction('download');
    try {
      const permission = await MediaLibrary.requestPermissionsAsync();
      if (!permission.granted)
        throw new Error(
          i18n.t('ui.purchase.receipt.modal.allow.photo.access.to.save.the.receipt.image'),
        );
      const uri = await captureReceipt();
      await MediaLibrary.saveToLibraryAsync(uri);
      showAlert(
        i18n.t('ui.purchase.receipt.modal.receipt.saved'),
        i18n.t('ui.purchase.receipt.modal.the.receipt.image.was.saved.to.your.gallery'),
      );
    } catch (error) {
      showAlert(
        i18n.t('ui.payment.success.screen.could.not.save.receipt'),
        error instanceof Error ? error.message : i18n.t('ui.purchase.receipt.modal.try.again'),
      );
    } finally {
      setAction(null);
    }
  }

  async function shareReceipt() {
    setAction('share');
    try {
      if (!(await Sharing.isAvailableAsync()))
        throw new Error(i18n.t('ui.purchase.receipt.modal.sharing.is.unavailable'));
      const uri = await captureReceipt();
      await Sharing.shareAsync(uri, {
        dialogTitle: i18n.t('ui.payment.success.screen.share.kanya.payment.receipt'),
        mimeType: 'image/png',
        UTI: 'public.png',
      });
    } catch (error) {
      showAlert(
        i18n.t('ui.payment.success.screen.could.not.share.receipt'),
        error instanceof Error ? error.message : i18n.t('ui.purchase.receipt.modal.try.again'),
      );
    } finally {
      setAction(null);
    }
  }

  if (!purchase && (purchases.isPending || purchases.isFetching)) {
    return <LoadingIndicator />;
  }

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.primaryLight}
      contentContainerStyle={styles.content}
    >
      <View style={styles.topBar}>
        <Pressable
          accessibilityLabel={i18n.t('ui.payment.success.screen.back.to.wallet')}
          onPress={goToWallet}
          style={styles.backButton}
        >
          <AppBackIcon color={colors.secondary} size={26} />
        </Pressable>
        <Text style={styles.brand}>KANYA</Text>
        <View style={styles.headerSpacer} />
      </View>
      {!purchase ? (
        <View style={styles.messageCard}>
          <Text style={styles.messageTitle}>
            {i18n.t('ui.payment.success.screen.payment.completed')}
          </Text>
          <Text style={styles.messageCopy}>
            {i18n.t('ui.payment.success.screen.your.receipt.is.currently.unavailable')}
          </Text>
          <Button label={i18n.t('ui.payment.success.screen.go.to.wallet')} onPress={goToWallet} />
        </View>
      ) : (
        <>
          <View ref={receiptRef} collapsable={false}>
            <PaymentSuccessReceipt purchase={purchase} />
          </View>
          <View style={styles.actions}>
            <Button
              label={i18n.t('ui.purchase.receipt.modal.download.receipt')}
              variant="outline"
              isLoading={action === 'download'}
              onPress={() => void downloadReceipt()}
              style={styles.actionButton}
            />
            <Button
              label={i18n.t('ui.purchase.receipt.modal.share')}
              isLoading={action === 'share'}
              onPress={() => void shareReceipt()}
              style={styles.actionButton}
            />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'stretch',
    gap: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing['2xl'],
    backgroundColor: colors.primaryLight,
  },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  brand: { ...typography.heading, color: colors.primary, fontSize: 27 },
  headerSpacer: { width: 48 },
  actions: { flexDirection: 'row', gap: spacing.md },
  actionButton: { flex: 1, paddingHorizontal: spacing.md },
  messageCard: {
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  messageTitle: { ...typography.heading, color: colors.secondary, fontSize: 24 },
  messageCopy: { ...typography.body, color: colors.textSecondary },
});
