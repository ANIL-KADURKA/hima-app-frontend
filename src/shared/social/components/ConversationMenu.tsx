import BanIcon from '@hugeicons/core-free-icons/BanIcon';
import CancelCircleIcon from '@hugeicons/core-free-icons/CancelCircleIcon';
import Delete02Icon from '@hugeicons/core-free-icons/Delete02Icon';
import MoreVerticalIcon from '@hugeicons/core-free-icons/MoreVerticalIcon';
import Pin02Icon from '@hugeicons/core-free-icons/Pin02Icon';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAlertDialog } from '@/shared/AlertProvider';
import {
  changeConversationHistory,
  getOrCreateConversation,
  setConversationPinned,
  type ConversationHistoryAction,
  type InboxConversation,
  type ChatMessage,
} from '@/shared/social/api/chatApi';
import { useConversationInbox } from '@/shared/social/hooks/useConversationInbox';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';
import { AppIcon } from '@/shared/components/AppIcon';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { IconBubble } from '@/shared/components/IconBubble';
import type { DirectoryUser } from '@/shared/social/api/socialApi';
import { ContactPortrait } from '@/shared/social/components/ContactPortrait';
import { AlertContent } from '@/shared/ConfirmationModal';
import { BlockUserContent } from '@/shared/social/components/BlockUserContent';
import { useContactProfile } from '@/shared/social/hooks/useContactProfile';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { useContactBlock } from '@/shared/social/hooks/useContactBlock';
import { i18n, useAppLocale } from '@/shared/i18n';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

const actions = [
  { action: 'clear', label: 'chat.menu.clear', icon: CancelCircleIcon },
  { action: 'block', label: 'chat.menu.block', icon: BanIcon },
  { action: 'delete', label: 'chat.menu.delete', icon: Delete02Icon },
] as const;

type ConversationMenuProps = {
  conversationId: string;
  participantId: string;
  participantName: string;
  canBlock: boolean;
  blockState: ReturnType<typeof useContactBlock>;
  onChatDeleted?: () => void;
};

export function ConversationMenu(props: ConversationMenuProps) {
  useAppLocale();
  const [visible, setVisible] = useState(false);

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
      {visible && <ConversationMenuModal {...props} onDismiss={() => setVisible(false)} />}
    </>
  );
}

export type ConversationListMenuTarget = Pick<
  ConversationMenuProps,
  'conversationId' | 'participantId' | 'participantName'
> & {
  participantDeleted?: boolean;
  pressY: number;
  person?: DirectoryUser;
  preview?: string;
};

export function ConversationListMenu({
  target,
  onDismiss,
}: {
  target: ConversationListMenuTarget;
  onDismiss: () => void;
}) {
  useAppLocale();
  const canBlock = Boolean(target.participantId && !target.participantDeleted);
  const blockState = useContactBlock(canBlock ? target.participantId : '');

  return (
    <ConversationMenuModal
      conversationId={target.conversationId}
      participantId={target.participantId}
      participantName={target.participantName}
      listTarget={target}
      blockState={blockState}
      canBlock={canBlock}
      onDismiss={onDismiss}
    />
  );
}

function ConversationMenuModal({
  conversationId,
  participantId,
  participantName,
  canBlock,
  blockState,
  onChatDeleted,
  onDismiss,
  listTarget,
}: ConversationMenuProps & {
  onDismiss: () => void;
  listTarget?: ConversationListMenuTarget;
}) {
  useAppLocale();
  const [showBlock, setShowBlock] = useState(false);
  const { data: participant } = useContactProfile(participantId, showBlock);
  const menuAlert = useAlertDialog();
  const safeArea = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const menuActions = actions.filter(({ action }) =>
    action === 'block' ? canBlock : Boolean(conversationId),
  );
  const topInset = safeArea.top + spacing.md;
  const bottomInset = safeArea.bottom + spacing.md;
  const availableHeight = Math.max(0, height - topInset - bottomInset);
  const contextHeight = Math.min(84 + spacing.lg + 48 * (menuActions.length + 1), availableHeight);
  const contextTop = Math.max(
    topInset,
    Math.min((listTarget?.pressY ?? topInset) - 32, height - bottomInset - contextHeight),
  );
  const queryClient = useQueryClient();
  const { query: inbox, session, viewerId } = useConversationInbox(!listTarget);
  const inboxKey = SOCIAL_QUERY_KEYS.inbox(viewerId);
  const pinned = inbox.data?.find((chat) => chat.id === conversationId)?.isPinned ?? false;
  const pinLabel = i18n.t(pinned ? 'chat.menu.unpin' : 'chat.menu.pin');
  const pinMutation = useMutation({
    mutationFn: async (isPinned: boolean) => {
      if (!session)
        throw new Error(i18n.t('ui.incoming.call.overlay.an.authenticated.session.is.required'));
      const updateSession: Parameters<typeof setConversationPinned>[3] = (next) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, next);
      const id =
        conversationId || (await getOrCreateConversation(session, participantId, updateSession)).id;
      await setConversationPinned(session, id, isPinned, updateSession);
      return { id, isPinned };
    },
    onSuccess: async ({ id, isPinned }) => {
      await queryClient.cancelQueries({ queryKey: inboxKey, exact: true });
      queryClient.setQueryData<InboxConversation[]>(inboxKey, (current) =>
        current?.map((chat) => (chat.id === id ? { ...chat, isPinned } : chat)),
      );
      closeMenu();
      void queryClient.invalidateQueries({ queryKey: inboxKey, exact: true });
    },
    onError: () => menuAlert.showAlert(pinLabel, i18n.t('chat.menu.pinFailed')),
  });

  const messagesKey = SOCIAL_QUERY_KEYS.messages(viewerId, conversationId);
  const historyMutation = useMutation({
    mutationFn: async (action: ConversationHistoryAction) => {
      if (!session)
        throw new Error(i18n.t('ui.incoming.call.overlay.an.authenticated.session.is.required'));
      await changeConversationHistory(session, conversationId, action, (next) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, next),
      );
      return action;
    },
    onSuccess: async (action) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: messagesKey, exact: true }),
        queryClient.cancelQueries({ queryKey: inboxKey, exact: true }),
      ]);
      queryClient.setQueryData<ChatMessage[]>(messagesKey, []);
      queryClient.setQueryData<InboxConversation[]>(inboxKey, (current) =>
        action === 'delete'
          ? current?.filter((chat) => chat.id !== conversationId)
          : current?.map((chat) =>
              chat.id === conversationId ? { ...chat, latestMessage: null, unreadCount: 0 } : chat,
            ),
      );
      closeMenu();
      if (action === 'delete') onChatDeleted?.();
      void queryClient.invalidateQueries({ queryKey: messagesKey, exact: true });
      void queryClient.invalidateQueries({ queryKey: inboxKey, exact: true });
    },
    onError: () => menuAlert.showAlert(participantName, i18n.t('chat.menu.historyFailed')),
  });

  function closeMenu() {
    menuAlert.dismissAlert();
    onDismiss();
  }

  function confirmHistoryAction(action: ConversationHistoryAction) {
    const deleting = action === 'delete';
    menuAlert.showAlert(
      i18n.t(deleting ? 'chat.menu.deleteTitle' : 'chat.menu.clearTitle'),
      i18n.t(deleting ? 'chat.menu.deleteDescription' : 'chat.menu.clearDescription'),
      [
        { text: i18n.t('publicProfile.cancel'), style: 'cancel' },
        {
          text: i18n.t(deleting ? 'chat.menu.delete' : 'chat.menu.clear'),
          onPress: () => historyMutation.mutate(action),
        },
      ],
      { icon: deleting ? Delete02Icon : CancelCircleIcon, destructive: deleting },
    );
  }

  const dismissIfIdle = () => {
    if (blockState.changeBlock.isPending || pinMutation.isPending || historyMutation.isPending)
      return;
    closeMenu();
  };

  const panel = (
    <View style={styles.panel}>
      <Pressable
        accessibilityRole="button"
        disabled={
          historyMutation.isPending ||
          pinMutation.isPending ||
          Boolean(conversationId && !inbox.data && inbox.isPending)
        }
        onPress={() => {
          if (conversationId && !inbox.data) {
            void inbox.refetch();
            return;
          }
          pinMutation.mutate(!pinned);
        }}
        style={styles.row}
      >
        <AppIcon icon={Pin02Icon} color={colors.secondary} size={19} />
        <Text style={styles.label}>
          {conversationId && !inbox.data && inbox.isError ? i18n.t('chat.retry') : pinLabel}
        </Text>
      </Pressable>
      {menuActions.map(({ action, label, icon }) => {
        const color = label === 'chat.menu.clear' ? colors.text : colors.error;
        return (
          <Pressable
            key={label}
            accessibilityRole="button"
            disabled={historyMutation.isPending || pinMutation.isPending}
            onPress={() => {
              if (action === 'block') setShowBlock(true);
              else confirmHistoryAction(action);
            }}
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
  );

  return (
    <Modal animationType="fade" onRequestClose={dismissIfIdle} transparent visible>
      {showBlock ? (
        <BlockUserContent
          name={participant ? getUserDisplayName(participant) : participantName}
          state={blockState}
          onDismiss={closeMenu}
          onSaved={(deleted) => {
            if (deleted) onChatDeleted?.();
          }}
        />
      ) : menuAlert.alert ? (
        <AlertContent alert={menuAlert.alert} onDismiss={closeMenu} />
      ) : (
        <View
          style={[
            styles.overlay,
            listTarget && styles.contextOverlay,
            { paddingTop: listTarget ? contextTop : safeArea.top + spacing['2xl'] },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={i18n.t('chat.closeMenu')}
            onPress={dismissIfIdle}
            style={StyleSheet.absoluteFill}
          />
          {listTarget ? (
            <View
              accessibilityViewIsModal
              pointerEvents="box-none"
              style={[styles.context, { maxHeight: height - contextTop - bottomInset }]}
            >
              <View pointerEvents="none" style={styles.preview}>
                {listTarget.person ? (
                  <ContactPortrait user={listTarget.person} size={44} />
                ) : (
                  <IconBubble size={44} color={colors.secondaryLight}>
                    <CallGlyph name="chat" color={colors.secondary} />
                  </IconBubble>
                )}
                <View style={styles.previewCopy}>
                  <Text numberOfLines={1} style={styles.previewTitle}>
                    {participantName}
                  </Text>
                  {listTarget.preview ? (
                    <Text numberOfLines={2} style={styles.previewMessage}>
                      {listTarget.preview}
                    </Text>
                  ) : null}
                </View>
              </View>
              <ScrollView
                bounces={false}
                showsVerticalScrollIndicator={false}
                style={styles.contextPanel}
              >
                {panel}
              </ScrollView>
            </View>
          ) : (
            <View accessibilityViewIsModal>{panel}</View>
          )}
        </View>
      )}
    </Modal>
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
  contextOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(29, 22, 35, 0.42)',
  },
  context: {
    width: '100%',
    maxWidth: 420,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  contextPanel: {
    width: 252,
    maxWidth: '100%',
    flexGrow: 0,
    alignSelf: 'flex-start',
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.floating,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius['2xl'],
    boxShadow: elevation.raised,
  },
  previewCopy: { flex: 1, minWidth: 0, gap: spacing.xs },
  previewTitle: { ...typography.label, color: colors.text },
  previewMessage: { ...typography.caption, color: colors.textSecondary },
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
