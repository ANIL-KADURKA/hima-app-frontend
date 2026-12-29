import BanIcon from '@hugeicons/core-free-icons/BanIcon';
import CancelCircleIcon from '@hugeicons/core-free-icons/CancelCircleIcon';
import Delete02Icon from '@hugeicons/core-free-icons/Delete02Icon';
import MoreVerticalIcon from '@hugeicons/core-free-icons/MoreVerticalIcon';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAlertDialog } from '@/shared/AlertProvider';
import { AppIcon } from '@/shared/components/AppIcon';
import { AlertContent } from '@/shared/ConfirmationModal';
import { BlockUserContent } from '@/shared/social/components/BlockUserContent';
import { useContactProfile } from '@/shared/social/hooks/useContactProfile';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import type { useContactBlock } from '@/shared/social/hooks/useContactBlock';
import { i18n } from '@/shared/i18n';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

const actions = [
  { label: 'chat.menu.clear', icon: CancelCircleIcon },
  { label: 'chat.menu.block', icon: BanIcon },
  { label: 'chat.menu.delete', icon: Delete02Icon },
] as const;

export function ConversationMenu({
  participantId,
  participantName,
  canBlock,
  blockState,
  onChatDeleted,
}: {
  participantId: string;
  participantName: string;
  canBlock: boolean;
  blockState: ReturnType<typeof useContactBlock>;
  onChatDeleted: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [showBlock, setShowBlock] = useState(false);
  const { data: participant } = useContactProfile(participantId, showBlock);
  const menuAlert = useAlertDialog();
  const safeArea = useSafeAreaInsets();

  function closeMenu() {
    menuAlert.dismissAlert();
    setVisible(false);
    setShowBlock(false);
  }

  function showUnavailable() {
    menuAlert.showAlert(i18n.t('chat.menu.unavailableTitle'), i18n.t('chat.menu.unavailable'));
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={i18n.t('chat.openMenu')}
        accessibilityState={{ expanded: visible }}
        onPress={() => setVisible(true)}
        style={styles.trigger}
      >
        <AppIcon icon={MoreVerticalIcon} size={21} color={colors.secondary} />
      </Pressable>
      <Modal
        animationType="fade"
        onRequestClose={() => {
          if (!blockState.changeBlock.isPending) closeMenu();
        }}
        transparent
        visible={visible}
      >
        {showBlock ? (
          <BlockUserContent
            name={participant ? getUserDisplayName(participant) : participantName}
            state={blockState}
            onDismiss={closeMenu}
            onSaved={(deleted) => {
              if (deleted) onChatDeleted();
            }}
          />
        ) : menuAlert.alert ? (
          <AlertContent alert={menuAlert.alert} onDismiss={closeMenu} />
        ) : (
          <View style={[styles.overlay, { paddingTop: safeArea.top + spacing['2xl'] }]}>
            <Pressable
              accessibilityLabel={i18n.t('chat.closeMenu')}
              onPress={closeMenu}
              style={StyleSheet.absoluteFill}
            />
            <View accessibilityViewIsModal style={styles.panel}>
              {actions
                .filter(({ label }) => canBlock || label !== 'chat.menu.block')
                .map(({ label, icon }) => {
                  const color = label === 'chat.menu.clear' ? colors.text : colors.error;
                  return (
                    <Pressable
                      key={label}
                      accessibilityRole="button"
                      onPress={
                        label === 'chat.menu.block' ? () => setShowBlock(true) : showUnavailable
                      }
                      style={styles.row}
                    >
                      <AppIcon icon={icon} color={color} size={19} />
                      <Text style={[styles.label, { color }]}>
                        {i18n.t(
                          label === 'chat.menu.block' && blockState.blockQuery.data?.scope
                            ? 'contactBlock.edit'
                            : label,
                        )}
                      </Text>
                    </Pressable>
                  );
                })}
            </View>
          </View>
        )}
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    boxShadow: elevation.low,
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondaryLight,
  },
  overlay: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    alignItems: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
  },
  panel: {
    boxShadow: elevation.floating,
    minWidth: 200,
    paddingVertical: spacing.xs,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
  },
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  label: { ...typography.label },
});
