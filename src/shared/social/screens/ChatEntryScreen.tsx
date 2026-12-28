import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import BanIcon from '@hugeicons/core-free-icons/BanIcon';
import CancelCircleIcon from '@hugeicons/core-free-icons/CancelCircleIcon';
import Delete02Icon from '@hugeicons/core-free-icons/Delete02Icon';
import MoreVerticalIcon from '@hugeicons/core-free-icons/MoreVerticalIcon';
import { AppIcon } from '@/shared/components/AppIcon';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AlertContent } from '@/shared/ConfirmationModal';
import { useAlertDialog } from '@/shared/AlertProvider';
import { APP_ROUTES } from '@/routes';
import { Button } from '@/shared/components/Button';
import { AppHeader } from '@/shared/components/AppHeader';
import { useStartCall } from '@/shared/calls/hooks/useStartCall';
import { i18n } from '@/shared/i18n';
import { useConfirmFriendRequest } from '@/shared/social/hooks/useConfirmFriendRequest';
import { useChatEntryData } from '@/shared/social/hooks/useChatEntryData';
import { useOpenFriendChat } from '@/shared/social/hooks/useOpenFriendChat';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

const content = {
  menuBlock: i18n.t('chat.menu.block'),
  menuClear: i18n.t('chat.menu.clear'),
  menuDelete: i18n.t('chat.menu.delete'),
  unavailableTitle: i18n.t('chat.menu.unavailableTitle'),
  unavailable: i18n.t('chat.menu.unavailable'),
  pendingTitle: i18n.t('chat.pending.title'),
  pendingSubtitle: (name: string) => i18n.t('chat.pending.subtitle', { name }),
  emptyTitle: (name: string) => i18n.t('chat.empty.title', { name }),
  emptySubtitle: i18n.t('chat.empty.subtitle'),
  incomingSubtitle: i18n.t('chat.incoming.subtitle'),
  friendSubtitle: i18n.t('chat.friend.subtitle'),
  viewProfile: i18n.t('chat.viewProfile'),
  loadFailed: i18n.t('chat.loadFailed'),
  statusLoadFailed: i18n.t('chat.statusLoadFailed'),
  requestFailed: i18n.t('chat.requestFailed'),
  retry: i18n.t('chat.retry'),
} as const;

const menuIcons = { block: BanIcon, clear: CancelCircleIcon, delete: Delete02Icon };

function MenuRow({
  label,
  icon,
  destructive,
  onPress,
}: {
  label: string;
  icon: 'block' | 'clear' | 'delete';
  destructive?: boolean;
  onPress: () => void;
}) {
  const color = destructive ? colors.error : colors.textSecondary;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.menuRow}>
      <AppIcon icon={menuIcons[icon]} color={color} size={19} />
      <Text style={[styles.menuLabel, destructive && styles.destructiveLabel]}>{label}</Text>
    </Pressable>
  );
}

export function ChatEntryScreen({ userId }: { userId: string }) {
  const confirmRequest = useConfirmFriendRequest();
  const menuAlert = useAlertDialog();
  const router = useRouter();
  const openChat = useOpenFriendChat();
  const { startCall, isStarting } = useStartCall();
  const [menuVisible, setMenuVisible] = useState(false);
  const { profileQuery, friendsQuery, outgoingQuery, incomingQuery, requestMutation } =
    useChatEntryData(userId);

  const profile = profileQuery.data;
  const name = getUserDisplayName(profile);
  const isFriend = (friendsQuery.data ?? []).some((friend) => friend.id === userId);
  const outgoingRequest = outgoingQuery.data?.find((request) => request.receiver.id === userId);
  const incomingRequest = incomingQuery.data?.find((request) => request.sender.id === userId);
  const statusQueryFailed = friendsQuery.isError || outgoingQuery.isError || incomingQuery.isError;
  const statusQueryPending =
    friendsQuery.isPending || outgoingQuery.isPending || incomingQuery.isPending;
  if (!userId || profileQuery.isPending) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }
  if (profileQuery.isError || !profile) {
    return (
      <SafeAreaView style={styles.errorScreen}>
        <Text accessibilityRole="alert" style={styles.stateText}>
          {content.loadFailed}
        </Text>
        <Button label={content.retry} onPress={() => profileQuery.refetch()} />
      </SafeAreaView>
    );
  }

  const handleMenuAction = () => {
    menuAlert.showAlert(content.unavailableTitle, content.unavailable);
  };
  const closeMenu = () => {
    menuAlert.dismissAlert();
    setMenuVisible(false);
  };
  const chatStatus = isFriend
    ? 'friend'
    : incomingRequest
      ? 'incoming'
      : outgoingRequest
        ? 'pending'
        : 'new';
  const showProfile = () => router.push(APP_ROUTES.publicProfile('client', userId));

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.safeArea}>
      <AppHeader
        icon="back"
        title={name}
        subtitle={profile.username ? `@${profile.username}` : undefined}
        onBack={() => router.back()}
        style={styles.header}
        right={
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={i18n.t('calls.audio')}
              disabled={!isFriend || isStarting}
              onPress={() => startCall(userId, 'audio', name)}
              style={styles.headerAction}
            >
              <CallGlyph
                name="phone"
                color={isFriend ? colors.textSecondary : colors.border}
                size={18}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={i18n.t('calls.video')}
              disabled={!isFriend || isStarting}
              onPress={() => startCall(userId, 'video', name)}
              style={styles.headerAction}
            >
              <CallGlyph name="video" color={isFriend ? colors.primary : colors.border} size={18} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={i18n.t('chat.openMenu')}
              onPress={() => setMenuVisible(true)}
              style={styles.headerAction}
            >
              <AppIcon icon={MoreVerticalIcon} color={colors.textSecondary} size={21} />
            </Pressable>
          </>
        }
      />

      <View style={styles.chatBody}>
        {statusQueryFailed ? (
          <View style={styles.centerState}>
            <Text accessibilityRole="alert" style={styles.stateText}>
              {content.statusLoadFailed}
            </Text>
            <Button
              label={content.retry}
              onPress={() => {
                void friendsQuery.refetch();
                void outgoingQuery.refetch();
                void incomingQuery.refetch();
              }}
              variant="outline"
            />
          </View>
        ) : statusQueryPending ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <View style={styles.emptyState}>
            <Text accessibilityRole="header" style={styles.emptyTitle}>
              {chatStatus === 'friend'
                ? i18n.t('chat.friend.title', { name })
                : chatStatus === 'incoming'
                  ? i18n.t('chat.incoming.title')
                  : chatStatus === 'pending'
                    ? content.pendingTitle
                    : content.emptyTitle(name)}
            </Text>
            <Text style={styles.emptySubtitle}>
              {chatStatus === 'friend'
                ? content.friendSubtitle
                : chatStatus === 'incoming'
                  ? content.incomingSubtitle
                  : chatStatus === 'pending'
                    ? content.pendingSubtitle(name)
                    : content.emptySubtitle}
            </Text>
          </View>
        )}
      </View>

      {!statusQueryFailed && !statusQueryPending ? (
        <View style={styles.footer}>
          {requestMutation.isError ? (
            <Text accessibilityRole="alert" style={styles.requestError}>
              {content.requestFailed}
            </Text>
          ) : null}
          {chatStatus === 'friend' ? (
            <Button
              disabled={openChat.isPending}
              isLoading={openChat.isPending}
              label={i18n.t('calls.chat')}
              onPress={() => openChat.mutate({ userId, name })}
              style={styles.primaryButton}
            />
          ) : (
            <Button
              disabled={requestMutation.isPending}
              isLoading={requestMutation.isPending}
              label={
                chatStatus === 'pending'
                  ? i18n.t('social.request.withdraw')
                  : chatStatus === 'incoming'
                    ? i18n.t('social.friends.accept')
                    : i18n.t('social.request.send')
              }
              onPress={() => {
                if (incomingRequest) {
                  requestMutation.mutate({
                    action: 'accept',
                    requestId: incomingRequest.id,
                  });
                } else if (outgoingRequest) {
                  requestMutation.mutate({ action: 'cancel', requestId: outgoingRequest.id });
                } else {
                  confirmRequest(name, () =>
                    requestMutation.mutate({ action: 'send', targetUserId: userId }),
                  );
                }
              }}
              style={styles.primaryButton}
            />
          )}
          {chatStatus === 'incoming' && incomingRequest && (
            <Button
              disabled={requestMutation.isPending}
              label={i18n.t('social.friends.reject')}
              onPress={() =>
                requestMutation.mutate({ action: 'reject', requestId: incomingRequest.id })
              }
              style={styles.secondaryButton}
              variant="outline"
            />
          )}
          <Button
            label={content.viewProfile}
            onPress={showProfile}
            style={styles.secondaryButton}
            variant="outline"
          />
        </View>
      ) : null}

      <Modal animationType="fade" onRequestClose={closeMenu} transparent visible={menuVisible}>
        {menuAlert.alert ? (
          <AlertContent alert={menuAlert.alert} onDismiss={closeMenu} />
        ) : (
          <View style={styles.menuOverlay}>
            <Pressable
              accessibilityLabel={i18n.t('chat.closeMenu')}
              onPress={() => setMenuVisible(false)}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.menuPanel}>
              <MenuRow label={content.menuBlock} icon="block" onPress={handleMenuAction} />
              <MenuRow label={content.menuClear} icon="clear" onPress={handleMenuAction} />
              <MenuRow
                label={content.menuDelete}
                icon="delete"
                destructive
                onPress={handleMenuAction}
              />
            </View>
          </View>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  errorScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing['2xl'],
    backgroundColor: colors.surface,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerAction: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.secondaryLight,
  },
  chatBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  centerState: {
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.label,
    color: colors.text,
    textAlign: 'center',
    fontSize: 16,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    fontSize: 13,
  },
  stateText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  footer: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  requestError: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
  },
  friendStatus: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  primaryButton: {
    minHeight: 54,
    borderRadius: radius.lg,
  },
  secondaryButton: {
    minHeight: 52,
    borderColor: colors.primary,
    borderRadius: radius.lg,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
  },
  menuPanel: {
    position: 'absolute',
    top: 62,
    right: spacing.md,
    width: 214,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    shadowColor: '#29252D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
  },
  menuRow: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
  },
  menuLabel: {
    ...typography.body,
    color: colors.text,
    fontSize: 14,
  },
  destructiveLabel: {
    color: colors.error,
  },
});
