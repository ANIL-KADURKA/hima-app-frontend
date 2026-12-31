import Pin02Icon from '@hugeicons/core-free-icons/Pin02Icon';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { APP_ROUTES } from '@/routes';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { Button } from '@/shared/components/Button';
import { AppIcon } from '@/shared/components/AppIcon';
import { SearchField } from '@/shared/components/SearchField';
import { i18n, useAppLocale } from '@/shared/i18n';
import type { DirectoryUser, FriendRequest } from '@/shared/social/api/socialApi';
import { ChatPreviewLine } from '@/shared/social/components/ChatPreviewLine';
import { ConversationInbox } from '@/shared/social/components/ConversationInbox';
import { PersonCard, socialPersonActionStyles } from '@/shared/social/components/PersonCard';
import {
  ConversationListMenu,
  type ConversationListMenuTarget,
} from '@/shared/social/components/ConversationMenu';
import { useConversationInbox } from '@/shared/social/hooks/useConversationInbox';
import { useOpenFriendChat } from '@/shared/social/hooks/useOpenFriendChat';
import { useFriendsData } from '@/shared/social/hooks/useFriendsData';
import { getDirectorySearchText } from '@/shared/social/utils/discovery';
import { getLastMessagePreview } from '@/shared/social/utils/messagePreview';
import { getContactDisplayName } from '@/shared/social/utils/publicProfile';
import type { FriendsTab } from '@/shared/social/utils/friends';
import { colors, elevation, radius, spacing, typography } from '@/shared/theme';

type FriendsScreenTab = FriendsTab | 'chats';

const tabs: { id: FriendsScreenTab; label: string }[] = [
  {
    id: 'friends',
    get label() {
      return i18n.t('social.friends.friends');
    },
  },
  {
    id: 'favourites',
    get label() {
      return i18n.t('social.friends.favourites');
    },
  },
  {
    id: 'requests',
    get label() {
      return i18n.t('social.friends.requests');
    },
  },
  {
    id: 'sent',
    get label() {
      return i18n.t('social.friends.sent');
    },
  },
];

const creatorTabs: typeof tabs = [
  {
    id: 'chats',
    get label() {
      return i18n.t('social.home.chats');
    },
  },
  ...tabs,
];

const content = {
  get title() {
    return i18n.t('social.friends.title');
  },
  get subtitle() {
    return i18n.t('ui.friends.screen.manage.the.people.you.connect.with');
  },
  get search() {
    return i18n.t('social.friends.search');
  },
  get empty() {
    return i18n.t('social.friends.empty');
  },
  get emptyFavourites() {
    return i18n.t('social.friends.emptyFavourites');
  },
  get emptyRequests() {
    return i18n.t('social.friends.emptyRequests');
  },
  get emptySent() {
    return i18n.t('social.friends.emptySent');
  },
  get noResults() {
    return i18n.t('social.friends.noResults');
  },
  get loadFailed() {
    return i18n.t('social.friends.loadFailed');
  },
  get retry() {
    return i18n.t('social.friends.retry');
  },
  get accept() {
    return i18n.t('social.friends.accept');
  },
  get reject() {
    return i18n.t('social.friends.reject');
  },
  get unfollow() {
    return i18n.t('social.friends.unfollow');
  },
  get actionFailed() {
    return i18n.t('social.actionFailed');
  },
} as const;

function FilterTab({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  useAppLocale();
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.tab, selected && styles.selectedTab]}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.tabLabel, selected && styles.selectedTabLabel]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function FriendsScreen({ appRole }: { appRole: 'client' | 'creator' }) {
  useAppLocale();
  const router = useRouter();
  const openChat = useOpenFriendChat();
  const isCreator = appRole === 'creator';
  const [activeTab, setActiveTab] = useState<FriendsScreenTab>(isCreator ? 'chats' : 'friends');
  const isChatsTab = activeTab === 'chats';
  const [searchText, setSearchText] = useState('');
  const [menuTarget, setMenuTarget] = useState<ConversationListMenuTarget | null>(null);
  const { query: inbox, viewerId } = useConversationInbox(!isCreator && activeTab === 'friends');
  const directInbox = isCreator ? undefined : inbox.data;
  const directChats = useMemo(
    () =>
      new Map(
        (directInbox ?? []).flatMap((chat) => {
          const participant = chat.participants[0];
          return chat.conversationType === 'one_to_one' && participant
            ? [[participant.id, chat] as const]
            : [];
        }),
      ),
    [directInbox],
  );
  const {
    friendsQuery,
    followingQuery,
    incomingRequestsQuery,
    sentRequestsQuery,
    requestMutation,
    unfollowMutation,
    activeQuery,
  } = useFriendsData(isChatsTab ? 'friends' : activeTab);
  const tabCounts: Partial<Record<FriendsScreenTab, number>> = {
    friends: friendsQuery.data?.length,
    requests: incomingRequestsQuery.data?.length,
    sent: sentRequestsQuery.data?.length,
  };

  const people = useMemo(() => {
    if (activeTab === 'requests') {
      return (incomingRequestsQuery.data ?? []).map((request) => ({
        user: request.sender,
        request,
      }));
    }
    if (activeTab === 'sent') {
      return (sentRequestsQuery.data ?? []).map((request) => ({
        user: request.receiver,
        request,
      }));
    }
    const users = activeTab === 'friends' ? (friendsQuery.data ?? []) : (followingQuery.data ?? []);
    return users.map((user) => ({ user, request: null }));
  }, [
    activeTab,
    friendsQuery.data,
    followingQuery.data,
    incomingRequestsQuery.data,
    sentRequestsQuery.data,
  ]);
  const visiblePeople = useMemo(() => {
    const query = searchText.trim().toLocaleLowerCase();
    const matches = people.filter(
      (person) =>
        !query ||
        getContactDisplayName(person.user).toLocaleLowerCase().includes(query) ||
        getDirectorySearchText(person.user.fullName, person.user.username).includes(query),
    );
    if (activeTab === 'friends') {
      matches.sort(
        (left, right) =>
          Number(directChats.get(right.user.id)?.isPinned ?? false) -
          Number(directChats.get(left.user.id)?.isPinned ?? false),
      );
    }
    return matches;
  }, [activeTab, directChats, people, searchText]);

  function renderPerson({
    item,
  }: {
    item: { user: DirectoryUser; request: FriendRequest | null };
  }) {
    const request = item.request;
    const name = getContactDisplayName(item.user);
    const conversation = directChats.get(item.user.id);
    const unreadCount = conversation?.unreadCount ?? 0;
    const latest = activeTab === 'friends' ? conversation?.latestMessage : undefined;
    const lastMessage = getLastMessagePreview(latest, viewerId);
    const receipt = latest?.senderId === viewerId ? latest?.receiptStatus : undefined;
    const openMenu = ({ nativeEvent }: GestureResponderEvent) =>
      setMenuTarget({
        conversationId: conversation?.id ?? '',
        participantId: item.user.id,
        participantName: name,
        pressY: nativeEvent.pageY,
        person: item.user,
        participantDeleted: item.user.isDeleted,
        preview: lastMessage,
      });
    const chatLabel = `${i18n.t('calls.chat')}, ${name}`;
    const actions =
      activeTab === 'requests' && request !== null ? (
        <View style={styles.requestActions}>
          <Pressable
            accessibilityRole="button"
            disabled={requestMutation.isPending}
            onPress={() => requestMutation.mutate({ requestId: request.id, action: 'accept' })}
            style={socialPersonActionStyles.button}
          >
            <Text style={socialPersonActionStyles.buttonLabel}>{content.accept}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={requestMutation.isPending}
            onPress={() => requestMutation.mutate({ requestId: request.id, action: 'reject' })}
            style={[socialPersonActionStyles.button, socialPersonActionStyles.secondaryButton]}
          >
            <Text
              style={[
                socialPersonActionStyles.buttonLabel,
                socialPersonActionStyles.secondaryLabel,
              ]}
            >
              {content.reject}
            </Text>
          </Pressable>
        </View>
      ) : activeTab === 'sent' && request ? (
        <Pressable
          accessibilityRole="button"
          disabled={requestMutation.isPending}
          onPress={() => requestMutation.mutate({ action: 'cancel', requestId: request.id })}
          style={[socialPersonActionStyles.button, socialPersonActionStyles.secondaryButton]}
        >
          <Text
            style={[socialPersonActionStyles.buttonLabel, socialPersonActionStyles.secondaryLabel]}
          >
            {i18n.t('social.request.withdraw')}
          </Text>
        </Pressable>
      ) : activeTab === 'favourites' ? (
        <Pressable
          accessibilityRole="button"
          disabled={unfollowMutation.isPending}
          onPress={() => unfollowMutation.mutate(item.user.id)}
          style={[socialPersonActionStyles.button, socialPersonActionStyles.secondaryButton]}
        >
          <Text
            style={[socialPersonActionStyles.buttonLabel, socialPersonActionStyles.secondaryLabel]}
          >
            {content.unfollow}
          </Text>
        </Pressable>
      ) : !isCreator && activeTab === 'friends' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            unreadCount > 0
              ? `${chatLabel}, ${i18n.t('chat.inbox.unread', { count: unreadCount })}`
              : chatLabel
          }
          disabled={openChat.isPending}
          onLongPress={openMenu}
          onPress={() => {
            if (conversation) {
              router.push(APP_ROUTES.conversation(conversation.id, item.user.id, name));
            } else {
              openChat.mutate({ userId: item.user.id, name });
            }
          }}
          style={[socialPersonActionStyles.iconButton, unreadCount > 0 && styles.unreadBubble]}
        >
          {unreadCount > 0 ? (
            <Text style={styles.unreadCount}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
          ) : (
            <CallGlyph name="chat" size={21} color={colors.primaryDark} />
          )}
        </Pressable>
      ) : null;

    return (
      <PersonCard
        actions={
          conversation?.isPinned ? (
            <>
              <View accessible accessibilityLabel={i18n.t('chat.inbox.pinned')}>
                <AppIcon icon={Pin02Icon} size={16} color={colors.primaryDark} />
              </View>
              {actions}
            </>
          ) : (
            actions
          )
        }
        preview={
          lastMessage && (
            <ChatPreviewLine text={lastMessage} receipt={receipt} unread={unreadCount > 0} />
          )
        }
        previewed={menuTarget?.participantId === item.user.id}
        onLongPress={!isCreator && activeTab === 'friends' ? openMenu : undefined}
        onPress={() => router.push(APP_ROUTES.publicProfile(appRole, item.user.id))}
        user={item.user}
      />
    );
  }

  const emptyMessage =
    activeTab === 'friends'
      ? content.empty
      : activeTab === 'favourites'
        ? content.emptyFavourites
        : activeTab === 'requests'
          ? content.emptyRequests
          : content.emptySent;
  const actionFailed = requestMutation.isError || unfollowMutation.isError;
  const showEmpty = activeQuery.isPending || activeQuery.isError || visiblePeople.length === 0;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <CallGlyph name="people" size={23} color={colors.surface} />
        </View>
        <View style={styles.headerText}>
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={styles.title}
          >
            {content.title}
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={styles.subtitle}
          >
            {content.subtitle}
          </Text>
        </View>
      </View>
      <ScrollView
        horizontal
        accessibilityRole="tablist"
        showsHorizontalScrollIndicator={false}
        style={styles.tabRow}
        contentContainerStyle={styles.tabs}
      >
        {(isCreator ? creatorTabs : tabs).map((tab) => {
          const count = tabCounts[tab.id];
          return (
            <FilterTab
              key={tab.id}
              label={count === undefined ? tab.label : `${tab.label} (${count})`}
              selected={activeTab === tab.id}
              onPress={() => {
                setActiveTab(tab.id);
                setSearchText('');
              }}
            />
          );
        })}
      </ScrollView>
      <View style={styles.searchContainer}>
        <SearchField
          label={isChatsTab ? i18n.t('social.home.searchChats') : content.search}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>
      {isChatsTab ? (
        <ConversationInbox search={searchText} compactUnread />
      ) : (
        <>
          {actionFailed ? (
            <Text accessibilityRole="alert" style={styles.actionError}>
              {content.actionFailed}
            </Text>
          ) : null}
          <FlatList
            contentContainerStyle={[styles.listContent, showEmpty && styles.emptyList]}
            data={visiblePeople}
            keyExtractor={(item) => item.request?.id ?? item.user.id}
            renderItem={renderPerson}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              activeQuery.isPending ? (
                <ActivityIndicator color={colors.primary} />
              ) : activeQuery.isError ? (
                <View style={styles.emptyState}>
                  <Text accessibilityRole="alert" style={styles.emptyText}>
                    {content.loadFailed}
                  </Text>
                  <Button label={content.retry} onPress={() => activeQuery.refetch()} />
                </View>
              ) : (
                <Text style={styles.emptyText}>
                  {searchText.trim() ? content.noResults : emptyMessage}
                </Text>
              )
            }
            showsVerticalScrollIndicator={false}
            style={styles.list}
          />
          {menuTarget && (
            <ConversationListMenu target={menuTarget} onDismiss={() => setMenuTarget(null)} />
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  unreadBubble: { backgroundColor: colors.primaryDark },
  unreadCount: { ...typography.label, color: colors.textOnPrimary, fontWeight: '800' },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.raised,
  },
  headerIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.secondary,
  },
  headerText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  title: {
    ...typography.heading,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: colors.text,
  },
  subtitle: { ...typography.caption, fontSize: 13, color: colors.textSecondary },
  tabRow: { flexGrow: 0 },
  tabs: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  tab: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    boxShadow: elevation.low,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  selectedTab: {
    backgroundColor: colors.primary,
  },
  tabLabel: {
    ...typography.label,
    fontSize: 13,
    color: colors.textSecondary,
  },
  selectedTabLabel: {
    color: colors.surface,
    fontWeight: '700',
  },
  searchContainer: { marginHorizontal: spacing.lg, marginBottom: spacing.md },
  list: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  separator: {
    height: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  actionError: {
    ...typography.caption,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    color: colors.error,
  },
  requestActions: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
});
