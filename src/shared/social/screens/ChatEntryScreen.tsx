import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { APP_ROUTES } from '@/routes';
import { Button } from '@/shared/components/Button';
import { useStartCall } from '@/shared/calls/hooks/useStartCall';
import { i18n } from '@/shared/i18n';
import { getOrCreateConversation } from '@/shared/social/api/chatApi';
import { useChatEntryData } from '@/shared/social/hooks/useChatEntryData';
import { getUserDisplayName, getUserInitials } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

type AppRole = 'client' | 'creator';
type ChatMenuAction = 'addFriend' | 'block' | 'clear' | 'delete';

const content = {
  menuAddFriend: i18n.t('chat.menu.addFriend'),
  menuCancelRequest: i18n.t('chat.menu.cancelRequest'),
  menuBlock: i18n.t('chat.menu.block'),
  menuClear: i18n.t('chat.menu.clear'),
  menuDelete: i18n.t('chat.menu.delete'),
  unavailableTitle: i18n.t('chat.menu.unavailableTitle'),
  unavailable: i18n.t('chat.menu.unavailable'),
  pendingTitle: i18n.t('chat.pending.title'),
  pendingSubtitle: (name: string) => i18n.t('chat.pending.subtitle', { name }),
  emptyTitle: (name: string) => i18n.t('chat.empty.title', { name }),
  emptySubtitle: i18n.t('chat.empty.subtitle'),
  incomingTitle: i18n.t('chat.incoming.title'),
  incomingSubtitle: i18n.t('chat.incoming.subtitle'),
  friendSubtitle: i18n.t('chat.friend.subtitle'),
  requestSent: i18n.t('chat.requestSent'),
  sendRequest: i18n.t('chat.sendRequest'),
  acceptRequest: i18n.t('chat.acceptRequest'),
  viewProfile: i18n.t('chat.viewProfile'),
  loadFailed: i18n.t('chat.loadFailed'),
  statusLoadFailed: i18n.t('chat.statusLoadFailed'),
  requestFailed: i18n.t('chat.requestFailed'),
  retry: i18n.t('chat.retry'),
} as const;

function ChatGlyph({
  name,
  color = colors.textSecondary,
  size = 21,
}: {
  name: 'back' | 'phone' | 'video' | 'more' | 'friend' | 'block' | 'clear' | 'delete';
  color?: string;
  size?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
    >
      {name === 'back' && <Path d="m15 18-6-6 6-6M9 12h12" />}
      {name === 'phone' && (
        <Path d="M7.1 3.8 9.5 7a1.5 1.5 0 0 1-.2 1.9L8 10.2a13.6 13.6 0 0 0 5.8 5.8l1.3-1.3a1.5 1.5 0 0 1 1.9-.2l3.2 2.4a1.5 1.5 0 0 1 .5 1.8l-.7 1.6a2 2 0 0 1-2.1 1.2C9.4 20.2 3.8 14.6 2.5 6.1a2 2 0 0 1 1.2-2.1l1.6-.7a1.5 1.5 0 0 1 1.8.5Z" />
      )}
      {name === 'video' && (
        <>
          <Rect x={3} y={6} width={13} height={12} rx={2} />
          <Path d="m16 10 5-3v10l-5-3" />
        </>
      )}
      {name === 'more' && (
        <>
          <Circle cx={12} cy={5} r={1} fill={color} />
          <Circle cx={12} cy={12} r={1} fill={color} />
          <Circle cx={12} cy={19} r={1} fill={color} />
        </>
      )}
      {name === 'friend' && (
        <>
          <Circle cx={9} cy={8} r={3} />
          <Path d="M3.5 20c.4-3.5 2.3-5.5 5.5-5.5s5.1 2 5.5 5.5M18 8v6m-3-3h6" />
        </>
      )}
      {name === 'block' && (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="m5.6 5.6 12.8 12.8" />
        </>
      )}
      {name === 'clear' && (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="m9 9 6 6m0-6-6 6" />
        </>
      )}
      {name === 'delete' && (
        <>
          <Path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
        </>
      )}
    </Svg>
  );
}

function MenuRow({
  label,
  icon,
  destructive,
  onPress,
}: {
  label: string;
  icon: 'friend' | 'block' | 'clear' | 'delete';
  destructive?: boolean;
  onPress: () => void;
}) {
  const color = destructive ? colors.error : colors.textSecondary;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.menuRow}>
      <ChatGlyph name={icon} color={color} size={19} />
      <Text style={[styles.menuLabel, destructive && styles.destructiveLabel]}>{label}</Text>
    </Pressable>
  );
}

export function ChatEntryScreen({ userId, appRole }: { userId: string; appRole: AppRole }) {
  const router = useRouter();
  const { startCall, isStarting } = useStartCall();
  const [menuVisible, setMenuVisible] = useState(false);
  const {
    session,
    updateSession,
    profileQuery,
    friendsQuery,
    outgoingQuery,
    incomingQuery,
    requestMutation,
  } = useChatEntryData(userId, () => setMenuVisible(false));

  const profile = profileQuery.data;
  const name = getUserDisplayName(profile);
  const isFriend = (friendsQuery.data ?? []).some((friend) => friend.id === userId);
  const outgoingRequest = outgoingQuery.data?.find((request) => request.receiver.id === userId);
  const incomingRequest = incomingQuery.data?.find((request) => request.sender.id === userId);
  const statusQueryFailed = friendsQuery.isError || outgoingQuery.isError || incomingQuery.isError;
  const statusQueryPending =
    friendsQuery.isPending || outgoingQuery.isPending || incomingQuery.isPending;
  const conversationMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error('An authenticated session is required.');
      return getOrCreateConversation(session, userId, updateSession);
    },
    onSuccess: (conversation) => {
      router.push(APP_ROUTES.conversation(conversation.id, userId, name));
    },
    onError: () => Alert.alert(content.unavailableTitle, i18n.t('chat.threadFailed')),
  });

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

  const handleMenuAction = (action: ChatMenuAction) => {
    setMenuVisible(false);
    if (action === 'addFriend') {
      if (outgoingRequest) {
        requestMutation.mutate({ action: 'cancel', requestId: outgoingRequest.id });
      } else if (incomingRequest) {
        requestMutation.mutate({ action: 'accept', requestId: incomingRequest.id });
      } else if (!isFriend) {
        requestMutation.mutate({ action: 'send' });
      }
      return;
    }
    Alert.alert(content.unavailableTitle, content.unavailable);
  };
  const chatStatus = isFriend
    ? 'friend'
    : incomingRequest
      ? 'incoming'
      : outgoingRequest
        ? 'pending'
        : 'new';
  const showProfile = () => router.push(APP_ROUTES.publicProfile(appRole, userId));

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={i18n.t('publicProfile.back')}
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ChatGlyph name="back" color={colors.primary} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={content.viewProfile}
          onPress={showProfile}
          style={styles.identity}
        >
          <View style={styles.avatarRing}>
            {profile.photoUrl ? (
              <Image source={{ uri: profile.photoUrl }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{getUserInitials(name)}</Text>
            )}
          </View>
          <View style={styles.identityText}>
            <Text numberOfLines={1} style={styles.name}>
              {name}
            </Text>
            {profile.username ? (
              <Text numberOfLines={1} style={styles.username}>
                @{profile.username}
              </Text>
            ) : null}
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={i18n.t('calls.audio')}
          disabled={!isFriend || isStarting}
          onPress={() => startCall(userId, 'audio', name)}
          style={styles.headerAction}
        >
          <ChatGlyph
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
          <ChatGlyph name="video" color={isFriend ? colors.primary : colors.border} size={18} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={i18n.t('chat.openMenu')}
          onPress={() => setMenuVisible(true)}
          style={styles.headerAction}
        >
          <ChatGlyph name="more" />
        </Pressable>
      </View>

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
              disabled={conversationMutation.isPending}
              isLoading={conversationMutation.isPending}
              label={i18n.t('chat.openConversation')}
              onPress={() => conversationMutation.mutate()}
              style={styles.primaryButton}
            />
          ) : (
            <Button
              disabled={chatStatus === 'pending' || requestMutation.isPending}
              isLoading={requestMutation.isPending}
              label={
                chatStatus === 'pending'
                  ? content.requestSent
                  : chatStatus === 'incoming'
                    ? content.acceptRequest
                    : content.sendRequest
              }
              onPress={() => {
                if (incomingRequest) {
                  requestMutation.mutate({
                    action: 'accept',
                    requestId: incomingRequest.id,
                  });
                } else {
                  requestMutation.mutate({ action: 'send' });
                }
              }}
              style={styles.primaryButton}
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

      <Modal
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
        transparent
        visible={menuVisible}
      >
        <View style={styles.menuOverlay}>
          <Pressable
            accessibilityLabel={i18n.t('chat.closeMenu')}
            onPress={() => setMenuVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.menuPanel}>
            <MenuRow
              label={outgoingRequest ? content.menuCancelRequest : content.menuAddFriend}
              icon="friend"
              onPress={() => handleMenuAction('addFriend')}
            />
            <MenuRow
              label={content.menuBlock}
              icon="block"
              onPress={() => handleMenuAction('block')}
            />
            <MenuRow
              label={content.menuClear}
              icon="clear"
              onPress={() => handleMenuAction('clear')}
            />
            <MenuRow
              label={content.menuDelete}
              icon="delete"
              destructive
              onPress={() => handleMenuAction('delete')}
            />
          </View>
        </View>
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
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 38,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identity: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatarRing: {
    width: 42,
    height: 42,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  identityText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  name: {
    ...typography.label,
    color: colors.text,
    fontSize: 15,
  },
  username: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 11,
  },
  headerAction: {
    width: 32,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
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
