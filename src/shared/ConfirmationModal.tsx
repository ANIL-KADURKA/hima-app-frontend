import { Modal, View, StyleSheet, Pressable, Text } from 'react-native';
import { radius } from './theme/radius';
import { colors } from './theme/colors';
import { spacing } from './theme/spacing';
import { typography } from './theme/typography';
import { Button } from './components/Button';

export type AlertAction = {
  text: string;
  style?: 'cancel';
  onPress?: () => void;
};

export type AlertOptions = {
  title: string;
  description?: string;
  actions?: AlertAction[];
};

type Confirmation = 'buy' | 'addPhone' | 'delete' | 'logout' | null;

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
  const addingPhone = action === 'addPhone';
  const title = deleting
    ? 'Delete account?'
    : buying
      ? 'Continue to payment?'
      : addingPhone
        ? 'Phone number required'
        : 'Logout from KANYA?';
  const description = deleting
    ? 'Account deletion is not available yet. We’ll connect this action to the backend later.'
    : buying
      ? 'You’ll be taken to the secure payment screen to complete your call credit purchase.'
      : addingPhone
        ? 'Add your phone number in Edit Profile before purchasing call credits.'
        : 'You’ll need to sign in again to access your account on this device.';
  const confirmLabel = buying || addingPhone ? 'Continue' : busy ? 'Logging out…' : 'Logout';

  const actions: AlertAction[] = deleting
    ? [{ text: 'Okay', onPress: onCancel }]
    : [
        { text: 'Cancel', style: 'cancel', onPress: onCancel },
        { text: confirmLabel, onPress: onConfirm },
      ];

  return (
    <AlertModal
      alert={action === null ? null : { title, description, actions }}
      busy={!deleting && busy}
      icon={deleting || addingPhone ? '!' : buying ? '₹' : '↪'}
      destructive={deleting}
      onDismiss={onCancel}
    />
  );
}

export function AlertModal({
  alert,
  onDismiss,
  busy,
  icon,
  destructive,
}: {
  alert: AlertOptions | null;
  onDismiss: () => void;
  busy?: boolean;
  icon?: string;
  destructive?: boolean;
}) {
  return (
    <Modal animationType="fade" onRequestClose={onDismiss} transparent visible={alert !== null}>
      {alert && (
        <AlertContent
          alert={alert}
          onDismiss={onDismiss}
          busy={busy}
          icon={icon}
          destructive={destructive}
        />
      )}
    </Modal>
  );
}

export function AlertContent({
  alert,
  onDismiss,
  busy = false,
  icon = '!',
  destructive = false,
}: {
  alert: AlertOptions;
  onDismiss: () => void;
  busy?: boolean;
  icon?: string;
  destructive?: boolean;
}) {
  const actions = alert.actions ?? [{ text: 'Okay' }];
  return (
    <View style={styles.overlay}>
      <Pressable
        accessibilityLabel="Close alert"
        onPress={onDismiss}
        style={StyleSheet.absoluteFill}
      />
      <View accessibilityViewIsModal style={styles.modalCard}>
        <View style={[styles.modalIcon, destructive && styles.deleteModalIcon]}>
          <Text style={[styles.modalSymbol, destructive && styles.deleteModalSymbol]}>{icon}</Text>
        </View>
        <Text accessibilityRole="header" style={styles.modalTitle}>
          {alert.title}
        </Text>
        {alert.description && <Text style={styles.modalDescription}>{alert.description}</Text>}
        <View style={styles.modalActions}>
          {actions.map((action) => (
            <Button
              key={action.text}
              label={action.text}
              variant={action.style === 'cancel' ? 'outline' : undefined}
              disabled={busy}
              onPress={action.onPress ?? onDismiss}
              style={actions.length > 1 ? styles.modalButton : undefined}
            />
          ))}
        </View>
      </View>
    </View>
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
