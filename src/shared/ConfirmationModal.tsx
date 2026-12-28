import { Modal, View, StyleSheet, Pressable, Text } from 'react-native';
import { radius } from './theme/radius';
import { colors } from './theme/colors';
import { spacing } from './theme/spacing';
import { typography } from './theme/typography';
import { Button } from './components/Button';

type Confirmation = 'buy' | 'delete' | 'logout' | null;

export function ConfirmationModal({
  action,
  busy = false,
  onCancel,
  onConfirm,
}: {
  action: Confirmation;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const deleting = action === 'delete';
  const buying = action === 'buy';
  const title = deleting
    ? 'Delete account?'
    : buying
      ? 'Continue to payment?'
      : 'Logout from KANYA?';
  const description = deleting
    ? 'Account deletion is not available yet. We’ll connect this action to the backend later.'
    : buying
      ? 'You’ll be taken to the secure payment screen to complete your call credit purchase.'
      : 'You’ll need to sign in again to access your account on this device.';
  const confirmLabel = buying ? 'Continue' : busy ? 'Logging out…' : 'Logout';

  return (
    <Modal animationType="fade" onRequestClose={onCancel} transparent visible={action !== null}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Close confirmation"
          onPress={onCancel}
          style={StyleSheet.absoluteFill}
        />
        <View accessibilityViewIsModal style={styles.modalCard}>
          <View style={[styles.modalIcon, deleting && styles.deleteModalIcon]}>
            <Text style={[styles.modalSymbol, deleting && styles.deleteModalSymbol]}>
              {deleting ? '!' : buying ? '₹' : '↪'}
            </Text>
          </View>
          <Text accessibilityRole="header" style={styles.modalTitle}>
            {title}
          </Text>
          <Text style={styles.modalDescription}>{description}</Text>
          {deleting ? (
            <Button label="Okay" onPress={onCancel} />
          ) : (
            <View style={styles.modalActions}>
              <Button
                label="Cancel"
                variant="outline"
                disabled={busy}
                onPress={onCancel}
                style={styles.modalButton}
              />
              <Button
                label={confirmLabel}
                disabled={busy}
                onPress={onConfirm}
                style={styles.modalButton}
              />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'stretch' },
  body: { gap: spacing.xl, padding: spacing.xl },
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 23 },
  card: { overflow: 'hidden', borderRadius: radius.xl, backgroundColor: colors.surface },
  action: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  actionIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.secondaryLight,
  },
  destructiveIcon: { backgroundColor: '#FFF0F2' },
  actionSymbol: { color: colors.secondary, fontSize: 24 },
  destructiveSymbol: { color: colors.error },
  actionCopy: { flex: 1, gap: spacing.xs },
  actionTitle: { ...typography.label, color: colors.text, fontSize: 16 },
  destructiveText: { color: colors.error },
  actionDescription: { ...typography.caption, color: colors.textSecondary },
  chevron: { color: colors.textMuted, fontSize: 26 },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 42 + spacing.lg + spacing.md,
    backgroundColor: colors.border,
  },
  error: { ...typography.body, color: colors.error },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: 'rgba(29, 22, 35, 0.5)',
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  modalIcon: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.secondaryLight,
  },
  deleteModalIcon: { backgroundColor: '#FFF0F2' },
  modalSymbol: { color: colors.secondary, fontSize: 28 },
  deleteModalSymbol: { color: colors.error },
  modalTitle: { ...typography.heading, color: colors.text, fontSize: 21, textAlign: 'center' },
  modalDescription: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 23,
    textAlign: 'center',
  },
  modalActions: { width: '100%', flexDirection: 'row', gap: spacing.sm },
  modalButton: { flex: 1 },
});
