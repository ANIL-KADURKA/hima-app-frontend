import { i18n, useAppLocale } from '@/shared/i18n';
import SmartPhone01Icon from '@hugeicons/core-free-icons/SmartPhone01Icon';
import Logout01Icon from '@hugeicons/core-free-icons/Logout01Icon';
import CreditCardIcon from '@hugeicons/core-free-icons/CreditCardIcon';
import AlertCircleIcon from '@hugeicons/core-free-icons/AlertCircleIcon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import type { ComponentProps } from 'react';
import { Modal, View, StyleSheet, Pressable, Text } from 'react-native';
import { radius } from './theme/radius';
import { elevation } from '@/shared/theme';
import { colors } from './theme/colors';
import { spacing } from './theme/spacing';
import { typography } from './theme/typography';
import { Button } from './components/Button';
import { AppIcon } from './components/AppIcon';

export type AlertAction = {
  text: string;
  style?: 'cancel';
  onPress?: () => void;
};

export type AlertOptions = {
  title: string;
  description?: string;
  actions?: AlertAction[];
  tone?: 'success';
  icon?: ComponentProps<typeof AppIcon>['icon'];
  destructive?: boolean;
};

type Confirmation = 'buy' | 'addPhone' | 'logout' | null;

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
  useAppLocale();
  const buying = action === 'buy';
  const addingPhone = action === 'addPhone';
  const title = buying
    ? i18n.t('ui.confirmation.modal.continue.to.payment')
    : addingPhone
      ? i18n.t('ui.confirmation.modal.phone.number.required')
      : i18n.t('ui.confirmation.modal.logout.from.kanya');
  const description = buying
    ? i18n.t('ui.confirmation.modal.you.ll.be.taken.to.the.secure.payment.screen')
    : addingPhone
      ? i18n.t('ui.confirmation.modal.add.your.phone.number.in.edit.profile.before.purchasing')
      : i18n.t('ui.confirmation.modal.you.ll.need.to.sign.in.again.to.access');
  const confirmLabel =
    buying || addingPhone
      ? i18n.t('auth.gender.continue')
      : busy
        ? i18n.t('auth.loggingOut')
        : i18n.t('social.home.logout');

  const actions: AlertAction[] = [
    { text: i18n.t('publicProfile.cancel'), style: 'cancel', onPress: onCancel },
    { text: confirmLabel, onPress: onConfirm },
  ];

  return (
    <AlertModal
      alert={
        action === null
          ? null
          : {
              title,
              description,
              actions,
              icon: addingPhone ? SmartPhone01Icon : buying ? CreditCardIcon : Logout01Icon,
            }
      }
      busy={busy}
      onDismiss={onCancel}
    />
  );
}

export function AlertModal({
  alert,
  onDismiss,
  busy,
}: {
  alert: AlertOptions | null;
  onDismiss: () => void;
  busy?: boolean;
}) {
  useAppLocale();
  return (
    <Modal animationType="fade" onRequestClose={onDismiss} transparent visible={alert !== null}>
      {alert && <AlertContent alert={alert} onDismiss={onDismiss} busy={busy} />}
    </Modal>
  );
}

export function AlertContent({
  alert,
  onDismiss,
  busy = false,
}: {
  alert: AlertOptions;
  onDismiss: () => void;
  busy?: boolean;
}) {
  useAppLocale();
  const actions = alert.actions ?? [{ text: i18n.t('ui.confirmation.modal.okay') }];
  const destructive = alert.destructive ?? false;
  const success = alert.tone === 'success' && !destructive;
  const icon = alert.icon ?? (success ? Tick02Icon : AlertCircleIcon);
  const iconColor = destructive ? colors.error : success ? '#087650' : colors.secondary;
  return (
    <View style={styles.overlay}>
      <Pressable
        accessibilityLabel={i18n.t('ui.confirmation.modal.close.alert')}
        onPress={onDismiss}
        style={StyleSheet.absoluteFill}
      />
      <View accessibilityViewIsModal style={styles.modalCard}>
        <View
          style={[
            styles.modalIcon,
            destructive && styles.deleteModalIcon,
            success && styles.successIcon,
          ]}
        >
          <AppIcon icon={icon} color={iconColor} size={29} />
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
  successIcon: { backgroundColor: '#E8FBF5' },
  modalTitle: { ...typography.heading, color: colors.text, fontSize: 21, textAlign: 'center' },
  modalDescription: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 23,
    textAlign: 'center',
  },
  modalActions: { width: '100%', flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  modalButton: { flex: 1 },
});
