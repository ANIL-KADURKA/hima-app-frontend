import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { useLogoutMutation } from '@/auth/hooks/useLogoutMutation';
import { getAuthErrorMessage } from '@/auth/utils/authErrorMessage';
import { APP_ROUTES } from '@/routes';
import { AppHeader } from '@/shared/components/AppHeader';
import { Button } from '@/shared/components/Button';
import { Screen } from '@/shared/components/Screen';
import { colors, radius, spacing, typography } from '@/shared/theme';

type Confirmation = 'logout' | 'delete' | null;

export function AccountManagementScreen() {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const logout = useLogoutMutation();
  const [confirmation, setConfirmation] = useState<Confirmation>(null);

  function confirmLogout() {
    if (!session) return;
    setConfirmation(null);
    logout.mutate(session, { onSuccess: () => router.replace(APP_ROUTES.register) });
  }

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
    >
      <AppHeader icon="back" title="Account management" onBack={() => router.back()} />
      <View style={styles.body}>
        <Text style={styles.description}>
          Manage access to your HIMA account and account-level actions.
        </Text>
        <View style={styles.card}>
          <AccountAction
            title="Logout"
            description="Sign out of HIMA on this device"
            onPress={() => setConfirmation('logout')}
          />
          <View style={styles.separator} />
          <AccountAction
            title="Delete account"
            description="Permanently remove your HIMA account"
            destructive
            onPress={() => setConfirmation('delete')}
          />
        </View>
        {logout.error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {getAuthErrorMessage(logout.error)}
          </Text>
        ) : null}
      </View>
      <ConfirmationModal
        action={confirmation}
        busy={logout.isPending}
        onCancel={() => setConfirmation(null)}
        onConfirm={confirmLogout}
      />
    </Screen>
  );
}

function AccountAction({
  title,
  description,
  destructive = false,
  onPress,
}: {
  title: string;
  description: string;
  destructive?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.action}>
      <View style={[styles.actionIcon, destructive && styles.destructiveIcon]}>
        <Text style={[styles.actionSymbol, destructive && styles.destructiveSymbol]}>
          {destructive ? '×' : '↪'}
        </Text>
      </View>
      <View style={styles.actionCopy}>
        <Text style={[styles.actionTitle, destructive && styles.destructiveText]}>{title}</Text>
        <Text style={styles.actionDescription}>{description}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

function ConfirmationModal({
  action,
  busy,
  onCancel,
  onConfirm,
}: {
  action: Confirmation;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const deleting = action === 'delete';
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
              {deleting ? '!' : '↪'}
            </Text>
          </View>
          <Text accessibilityRole="header" style={styles.modalTitle}>
            {deleting ? 'Delete account?' : 'Logout from HIMA?'}
          </Text>
          <Text style={styles.modalDescription}>
            {deleting
              ? 'Account deletion is not available yet. We’ll connect this action to the backend later.'
              : 'You’ll need to sign in again to access your account on this device.'}
          </Text>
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
                label={busy ? 'Logging out…' : 'Logout'}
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
