import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

import { AlertModal } from '@/shared/ConfirmationModal';
import { useAlertDialog } from '@/shared/AlertProvider';
import { Button } from '@/shared/components/Button';
import { AppBackIcon } from '@/shared/components/AppBackIcon';
import { colors, spacing, typography, elevation } from '@/shared/theme';
import type { CoinPurchase } from '@/shared/wallet/api/walletApi';
import { PaymentSuccessReceipt } from '@/shared/wallet/components/PaymentSuccessReceipt';

export function PurchaseReceiptModal({
  purchase,
  onClose,
}: {
  purchase: CoinPurchase | null;
  onClose: () => void;
}) {
  if (!purchase) return null;
  return <PurchaseReceipt key={purchase.id} purchase={purchase} onClose={onClose} />;
}

function PurchaseReceipt({ purchase, onClose }: { purchase: CoinPurchase; onClose: () => void }) {
  const { alert, showAlert, dismissAlert } = useAlertDialog();
  const receiptRef = useRef<ComponentRef<typeof View>>(null);
  const [action, setAction] = useState<'download' | 'share' | null>(null);

  async function captureReceipt(): Promise<string> {
    if (!receiptRef.current) throw new Error('Receipt is not ready yet.');
    return captureRef(receiptRef, { format: 'png', quality: 1, result: 'tmpfile' });
  }

  async function runAction(kind: 'download' | 'share') {
    setAction(kind);
    try {
      const uri = await captureReceipt();
      if (kind === 'download') {
        const permission = await MediaLibrary.requestPermissionsAsync();
        if (!permission.granted) throw new Error('Allow photo access to save the receipt image.');
        await MediaLibrary.saveToLibraryAsync(uri);
        showAlert('Receipt saved', 'The receipt image was saved to your gallery.');
      } else {
        if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is unavailable.');
        await Sharing.shareAsync(uri, {
          dialogTitle: `Share KANYA receipt ${purchase.receiptNumber}`,
          mimeType: 'image/png',
          UTI: 'public.png',
        });
      }
    } catch (error) {
      showAlert('Receipt unavailable', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setAction(null);
    }
  }

  return (
    <Modal animationType="fade" visible onRequestClose={onClose}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Close transaction details"
            onPress={onClose}
            style={styles.back}
          >
            <AppBackIcon color={colors.secondary} size={26} />
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>
            Transaction Details
          </Text>
          <View style={styles.spacer} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View ref={receiptRef} collapsable={false}>
            <PaymentSuccessReceipt purchase={purchase} />
          </View>
        </ScrollView>
        <View style={styles.actions}>
          <Button
            label="Download Receipt"
            variant="outline"
            isLoading={action === 'download'}
            onPress={() => void runAction('download')}
            style={styles.actionButton}
          />
          <Button
            label="Share"
            isLoading={action === 'share'}
            onPress={() => void runAction('share')}
            style={styles.actionButton}
          />
        </View>
      </SafeAreaView>
      <AlertModal alert={alert} onDismiss={dismissAlert} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.primaryLight },
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.heading, color: colors.secondary, fontSize: 21 },
  spacer: { width: 48 },
  content: { padding: spacing.lg, paddingBottom: spacing['2xl'] },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    borderRadius: 24,
    boxShadow: elevation.floating,
    backgroundColor: colors.surface,
  },
  actionButton: { flex: 1, paddingHorizontal: spacing.md },
});
