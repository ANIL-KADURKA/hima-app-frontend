import Delete02Icon from '@hugeicons/core-free-icons/Delete02Icon';
import { Wallet01Icon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AlertModal } from '@/shared/ConfirmationModal';
import { AppHeader } from '@/shared/components/AppHeader';
import { Button } from '@/shared/components/Button';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import {
  deletionReasons,
  type AccountDeletionReason,
  type AccountDeletionSubmission,
} from '@/shared/profile/api/accountDeletionApi';
import { useAccountDeletion } from '@/shared/profile/hooks/useAccountDeletion';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export function DeleteAccountScreen() {
  const { status, submit, cancel } = useAccountDeletion();
  const [reason, setReason] = useState<AccountDeletionReason>();
  const [details, setDetails] = useState<string>();
  const [dialog, setDialog] = useState<{
    step: 'balance' | 'confirm';
    submission: AccountDeletionSubmission;
  } | null>(null);
  const data = status.data;
  const selected = reason ?? data?.reason;
  const reasonDetails = details ?? data?.reasonDetails ?? '';
  const detailLength = [...reasonDetails.trim()].length;
  const validDetails = selected !== 'other' || detailLength >= 20;
  const pending = data?.status === 'pending';
  const needsSettlement = Boolean(data && (data.paymentPending || data.earningsPaise < 0));
  const busy = submit.isPending || cancel.isPending;
  const canDelete = Boolean(selected && validDetails && data && !needsSettlement && !busy);

  function beginDeletion() {
    if (!canDelete || !selected || !data) return;
    const balances = { coins: data.coinBalance, earningsPaise: data.earningsPaise };
    setDialog({
      step: balances.coins > 0 || balances.earningsPaise > 0 ? 'balance' : 'confirm',
      submission: {
        reason: selected,
        details: selected === 'other' ? reasonDetails.trim() : '',
        balances,
      },
    });
  }

  const forfeitures = dialog
    ? [
        dialog.submission.balances.coins > 0
          ? `${dialog.submission.balances.coins.toLocaleString('en-IN')} coins`
          : null,
        dialog.submission.balances.earningsPaise > 0
          ? `${currency.format(dialog.submission.balances.earningsPaise / 100)} in earnings`
          : null,
      ]
        .filter(Boolean)
        .join(' and ')
    : '';

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
    >
      <AppHeader icon="back" title="Delete account" backDisabled={busy} />
      {status.isPending ? (
        <LoadingIndicator />
      ) : !data ? (
        <View style={styles.card}>
          <Text accessibilityRole="alert" style={styles.error}>
            Could not load deletion options.
          </Text>
          <Button label="Try again" variant="outline" onPress={() => void status.refetch()} />
        </View>
      ) : (
        <>
          {pending ? (
            <View style={styles.notice}>
              <Text accessibilityRole="header" style={styles.heading}>
                Deletion requested
              </Text>
              <Text style={styles.body}>
                {needsSettlement
                  ? 'Your account will stay open until the pending settlement is resolved.'
                  : 'You can now finish deleting your account.'}
              </Text>
            </View>
          ) : (
            <View accessibilityRole="radiogroup" style={styles.card}>
              <Text accessibilityRole="header" style={styles.heading}>
                Why do you want to delete your account?
              </Text>
              {deletionReasons.map((option) => {
                const checked = selected === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked, disabled: busy }}
                    disabled={busy}
                    onPress={() => setReason(option.value)}
                    style={[styles.option, checked && styles.checkedOption]}
                  >
                    <View style={[styles.radio, checked && styles.checkedRadio]}>
                      {checked && <View style={styles.radioDot} />}
                    </View>
                    <Text style={styles.optionLabel}>{option.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          {selected === 'other' && (
            <View style={[styles.card, styles.reasonCard]}>
              <Text style={styles.reasonLabel}>Tell us what happened</Text>
              <TextInput
                accessibilityLabel="Tell us what happened"
                placeholder="Describe your issue"
                placeholderTextColor={colors.textSecondary}
                value={reasonDetails}
                onChangeText={setDetails}
                editable={!busy}
                multiline
                maxLength={500}
                style={styles.details}
              />
              <Text style={styles.body}>At least 20 characters · {detailLength}/500</Text>
            </View>
          )}
          {needsSettlement ? (
            <View style={styles.card}>
              <Text style={styles.body}>
                {data.paymentPending
                  ? 'A payment or refund is pending. Check its status before deleting your account.'
                  : 'Your earnings balance requires review before you can delete your account.'}
              </Text>
              <Button
                label="Check status"
                variant="outline"
                isLoading={status.isRefetching}
                disabled={busy}
                onPress={() => void status.refetch()}
              />
            </View>
          ) : (
            <Button
              label="Delete"
              disabled={!canDelete}
              onPress={beginDeletion}
              style={canDelete ? styles.deleteButton : undefined}
            />
          )}
          {pending && (
            <Button
              label="Cancel deletion request"
              variant="outline"
              isLoading={cancel.isPending}
              disabled={busy}
              onPress={() => cancel.mutate()}
            />
          )}
          {(submit.isError || cancel.isError) && (
            <Text accessibilityRole="alert" style={styles.error}>
              Could not update your deletion request. Try again.
            </Text>
          )}
          <AlertModal
            alert={
              dialog
                ? {
                    icon: dialog.step === 'balance' ? Wallet01Icon : Delete02Icon,
                    destructive: true,
                    title:
                      dialog.step === 'balance'
                        ? 'You’ll lose your remaining balance'
                        : 'Permanently delete your account?',
                    description:
                      dialog.step === 'balance'
                        ? `You’ll lose ${forfeitures} when your account is deleted. You won’t be able to recover this balance.`
                        : 'Your profile and sign-in access will be removed. Past messages remain visible to their recipients, and payment records are retained.',
                    actions: [
                      { text: 'Cancel', style: 'cancel', onPress: () => setDialog(null) },
                      {
                        text: dialog.step === 'balance' ? 'Continue' : 'Delete',
                        onPress: () => {
                          if (dialog.step === 'balance') {
                            setDialog({ ...dialog, step: 'confirm' });
                            return;
                          }
                          if (!busy)
                            submit.mutate(dialog.submission, {
                              onError: () => void status.refetch(),
                              onSettled: () => setDialog(null),
                            });
                        },
                      },
                    ],
                  }
                : null
            }
            busy={submit.isPending}
            onDismiss={() => {
              if (!submit.isPending) setDialog(null);
            }}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'stretch',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  card: {
    boxShadow: elevation.raised,
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius['2xl'],
    marginBottom: spacing.md,
  },
  notice: {
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.xl,
    marginBottom: spacing.md,
  },
  heading: { ...typography.heading, fontSize: 19, lineHeight: 25, color: colors.text },
  body: { ...typography.body, fontSize: 14, color: colors.textSecondary },
  option: {
    minHeight: 48,
    gap: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
  },
  checkedOption: { backgroundColor: colors.primaryLight },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedRadio: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  optionLabel: { ...typography.label, color: colors.text, flex: 1 },
  reasonCard: { gap: spacing.md },
  reasonLabel: { ...typography.label, color: colors.text },
  details: {
    ...typography.body,
    color: colors.text,
    minHeight: 104,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    textAlignVertical: 'top',
  },
  deleteButton: { backgroundColor: colors.primaryDark },
  error: { ...typography.caption, color: colors.error },
});
