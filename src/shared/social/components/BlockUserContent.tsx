import LockKeyholeOpenIcon from '@hugeicons/core-free-icons/LockKeyholeOpenIcon';
import BanIcon from '@hugeicons/core-free-icons/BanIcon';
import CallDisabledIcon from '@hugeicons/core-free-icons/CallDisabledIcon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import MessageCancel01Icon from '@hugeicons/core-free-icons/MessageCancel01Icon';
import Tick01Icon from '@hugeicons/core-free-icons/Tick01Icon';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AlertContent } from '@/shared/ConfirmationModal';
import { AppIcon } from '@/shared/components/AppIcon';
import { Button } from '@/shared/components/Button';
import { i18n, useAppLocale } from '@/shared/i18n';
import type { BlockChange, BlockScope } from '@/shared/social/api/contactBlockApi';
import type { useContactBlock } from '@/shared/social/hooks/useContactBlock';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

const options = [
  {
    scope: 'both',
    title: 'contactBlock.both',
    hint: 'contactBlock.bothHint',
    icon: BanIcon,
    color: colors.error,
    tint: colors.primaryLight,
  },
  {
    scope: 'calls',
    title: 'contactBlock.calls',
    hint: 'contactBlock.callsHint',
    icon: CallDisabledIcon,
    color: '#A45B00',
    tint: '#FFF1D7',
  },
  {
    scope: 'messages',
    title: 'contactBlock.messages',
    hint: 'contactBlock.messagesHint',
    icon: MessageCancel01Icon,
    color: colors.accent,
    tint: '#E4EEFF',
  },
] as const;

type BlockUserContentProps = {
  name: string;
  state: ReturnType<typeof useContactBlock>;
  onDismiss: () => void;
  onSaved?: (deletedChat: boolean) => void;
};

export function BlockUserContent({ name, state, onDismiss, onSaved }: BlockUserContentProps) {
  useAppLocale();
  const { blockQuery, changeBlock } = state;
  const busy = changeBlock.isPending;
  const [confirmUnblock, setConfirmUnblock] = useState(false);

  function submit(change: BlockChange) {
    changeBlock.mutate(change, {
      onSuccess: () => {
        onDismiss();
        onSaved?.(Boolean(change.deleteChat));
      },
    });
  }

  return (
    <>
      <View style={[styles.overlay, confirmUnblock && styles.hidden]}>
        <Pressable
          accessibilityLabel={i18n.t('ui.block.user.content.dismiss.block.dialog')}
          disabled={busy}
          onPress={onDismiss}
          style={StyleSheet.absoluteFill}
        />
        <View accessibilityViewIsModal style={styles.card}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <View style={styles.heading}>
              <View style={styles.closeIcon}>
                <AppIcon icon={Cancel01Icon} color={colors.surface} size={25} />
              </View>
              <Text accessibilityRole="header" style={styles.title}>
                {i18n.t('contactBlock.title', { name })}
              </Text>
              <Text style={styles.subtitle}>{i18n.t('contactBlock.subtitle')}</Text>
            </View>
            {blockQuery.isPending ? (
              <ActivityIndicator color={colors.primary} />
            ) : blockQuery.isError ? (
              <>
                <Text accessibilityRole="alert" style={styles.error}>
                  {i18n.t('contactBlock.loadFailed')}
                </Text>
                <Button label={i18n.t('chat.retry')} onPress={() => void blockQuery.refetch()} />
                <Button
                  label={i18n.t('publicProfile.cancel')}
                  variant="outline"
                  onPress={onDismiss}
                />
              </>
            ) : blockQuery.data ? (
              <BlockForm
                initialScope={blockQuery.data.scope}
                busy={busy}
                onCancel={onDismiss}
                onSubmit={submit}
                onUnblock={() => setConfirmUnblock(true)}
              />
            ) : null}
            {changeBlock.isError && (
              <Text accessibilityRole="alert" style={styles.error}>
                {i18n.t('contactBlock.saveFailed')}
              </Text>
            )}
          </ScrollView>
        </View>
      </View>
      {confirmUnblock && (
        <AlertContent
          alert={{
            icon: LockKeyholeOpenIcon,
            title: i18n.t('contactBlock.unblockTitle', { name }),
            description: i18n.t('contactBlock.unblockHint', { name }),
            actions: [
              {
                text: i18n.t('publicProfile.cancel'),
                style: 'cancel',
                onPress: () => setConfirmUnblock(false),
              },
              {
                text: i18n.t('contactBlock.unblock'),
                onPress: () => {
                  setConfirmUnblock(false);
                  submit({ scope: null });
                },
              },
            ],
          }}
          onDismiss={() => setConfirmUnblock(false)}
        />
      )}
    </>
  );
}

function BlockForm({
  initialScope,
  busy,
  onCancel,
  onSubmit,
  onUnblock,
}: {
  initialScope: BlockScope | null;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (change: BlockChange) => void;
  onUnblock: () => void;
}) {
  useAppLocale();
  const [scope, setScope] = useState<BlockScope>(initialScope ?? 'both');
  const [deleteChat, setDeleteChat] = useState(false);

  return (
    <>
      <View accessibilityRole="radiogroup" style={styles.options}>
        {options.map((option) => {
          const selected = scope === option.scope;
          return (
            <Pressable
              key={option.scope}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled: busy }}
              disabled={busy}
              onPress={() => setScope(option.scope)}
              style={[styles.option, selected && styles.selectedOption]}
            >
              <View style={[styles.radio, selected && styles.selectedRadio]}>
                {selected && <View style={styles.radioDot} />}
              </View>
              <View style={[styles.optionIcon, { backgroundColor: option.tint }]}>
                <AppIcon icon={option.icon} color={option.color} size={19} />
              </View>
              <View style={styles.optionCopy}>
                <Text style={styles.optionTitle}>{i18n.t(option.title)}</Text>
                <Text style={styles.hint}>{i18n.t(option.hint)}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: deleteChat, disabled: busy }}
        disabled={busy}
        onPress={() => setDeleteChat((selected) => !selected)}
        style={styles.checkRow}
      >
        <View style={[styles.checkbox, deleteChat && styles.checked]}>
          {deleteChat && <AppIcon icon={Tick01Icon} size={15} color={colors.surface} />}
        </View>
        <Text style={styles.hint}>{i18n.t('contactBlock.deleteChat')}</Text>
      </Pressable>
      <View style={styles.actions}>
        <Button
          label={i18n.t('publicProfile.cancel')}
          variant="outline"
          disabled={busy}
          onPress={onCancel}
          style={[styles.button, styles.cancel]}
        />
        <Button
          label={i18n.t(initialScope ? 'contactBlock.save' : 'contactBlock.block')}
          isLoading={busy}
          onPress={() => onSubmit({ scope, deleteChat })}
          style={styles.button}
        />
      </View>
      {initialScope && (
        <Button
          label={i18n.t('contactBlock.unblock')}
          variant="outline"
          disabled={busy}
          onPress={onUnblock}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.58)',
  },
  card: {
    boxShadow: elevation.floating,
    width: '100%',
    maxWidth: 392,
    maxHeight: '92%',
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
  },
  content: { gap: spacing.md, padding: spacing.lg },
  heading: { alignItems: 'center', gap: spacing.sm, paddingBottom: spacing.sm },
  closeIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.heading,
    fontSize: 20,
    lineHeight: 26,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: { ...typography.caption, textAlign: 'center', color: colors.textSecondary },
  options: { gap: spacing.sm },
  option: {
    boxShadow: elevation.low,
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedOption: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRadio: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  optionIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCopy: { flex: 1 },
  optionTitle: { ...typography.label, color: colors.text, fontWeight: '700' },
  hint: { ...typography.caption, color: colors.textSecondary },
  checkRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  checkbox: {
    width: 21,
    height: 21,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.primary },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  button: { flex: 1 },
  cancel: { borderColor: colors.primary },
  error: { ...typography.caption, color: colors.error, textAlign: 'center' },
});
