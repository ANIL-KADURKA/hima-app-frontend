import { i18n, useAppLocale } from '@/shared/i18n';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { useLogoutMutation } from '@/auth/hooks/useLogoutMutation';
import { getAuthErrorMessage } from '@/auth/utils/authErrorMessage';
import { APP_ROUTES } from '@/routes';
import { AppHeader } from '@/shared/components/AppHeader';
import { AppChevronIcon } from '@/shared/components/AppChevronIcon';
import { ConfirmationModal } from '@/shared/ConfirmationModal';
import { Screen } from '@/shared/components/Screen';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

type Confirmation = 'logout' | null;

export function AccountManagementScreen() {
  useAppLocale();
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
      <AppHeader
        icon="back"
        title={i18n.t('ui.profile.home.account.management')}
        onBack={() => router.back()}
      />
      <View style={styles.body}>
        <Text style={styles.description}>
          {i18n.t(
            'ui.account.management.screen.manage.access.to.your.kanya.account.and.account.level',
          )}
        </Text>
        <View style={styles.card}>
          <AccountAction
            title={i18n.t('social.home.logout')}
            description={i18n.t('ui.account.management.screen.sign.out.of.kanya.on.this.device')}
            onPress={() => setConfirmation('logout')}
          />
          <View style={styles.separator} />
          <AccountAction
            title={i18n.t('ui.account.management.screen.delete.account')}
            description={i18n.t(
              'ui.account.management.screen.permanently.remove.your.kanya.account',
            )}
            destructive
            onPress={() => router.push(APP_ROUTES.deleteAccount)}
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
  useAppLocale();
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
      <AppChevronIcon color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'stretch' },
  body: { gap: spacing.xl, padding: spacing.xl },
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 23 },
  card: {
    boxShadow: elevation.raised,
    overflow: 'hidden',
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
  },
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
    boxShadow: elevation.floating,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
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
