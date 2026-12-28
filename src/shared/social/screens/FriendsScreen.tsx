import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { APP_ROUTES } from '@/routes';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { Button } from '@/shared/components/Button';
import { i18n } from '@/shared/i18n';
import type { DirectoryUser, FriendRequest } from '@/shared/social/api/socialApi';
import { PersonCard, socialPersonActionStyles } from '@/shared/social/components/PersonCard';
import { useConversationInbox } from '@/shared/social/hooks/useConversationInbox';
import { useOpenFriendChat } from '@/shared/social/hooks/useOpenFriendChat';
import { useFriendsData } from '@/shared/social/hooks/useFriendsData';
import { getDirectorySearchText } from '@/shared/social/utils/discovery';
import { getContactDisplayName } from '@/shared/social/utils/publicProfile';
import type { FriendsTab } from '@/shared/social/utils/friends';
import { colors, radius, spacing, typography } from '@/shared/theme';

const tabs: { id: FriendsTab; label: string }[] = [
  { id: 'friends', label: i18n.t('social.friends.friends') },
  { id: 'favourites', label: i18n.t('social.friends.favourites') },
  { id: 'requests', label: i18n.t('social.friends.requests') },
  { id: 'sent', label: i18n.t('social.friends.sent') },
];

const content = {
  title: i18n.t('social.friends.title'),
  subtitle: 'Manage the people you connect with',
  search: i18n.t('social.friends.search'),
  empty: i18n.t('social.friends.empty'),
  emptyFavourites: i18n.t('social.friends.emptyFavourites'),
  emptyRequests: i18n.t('social.friends.emptyRequests'),
  emptySent: i18n.t('social.friends.emptySent'),
  noResults: i18n.t('social.friends.noResults'),
  loadFailed: i18n.t('social.friends.loadFailed'),
  retry: i18n.t('social.friends.retry'),
  accept: i18n.t('social.friends.accept'),
  reject: i18n.t('social.friends.reject'),
  unfollow: i18n.t('social.friends.unfollow'),
  actionFailed: i18n.t('social.actionFailed'),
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
  const router = useRouter();
  const openChat = useOpenFriendChat();
  const [activeTab, setActiveTab] = useState<FriendsTab>('friends');
  const [searchText, setSearchText] = useState('');
  const { query: inbox } = useConversationInbox(activeTab === 'friends');
  const directChats = useMemo(
    () =>
      new Map(
        (inbox.data ?? []).flatMap((chat) => {
          const participant = chat.participants[0];
          return chat.conversationType === 'one_to_one' && participant
            ? [[participant.id, chat] as const]
            : [];
        }),
      ),
    [inbox.data],
  );
  const {
    friendsQuery,
    followingQuery,
    incomingRequestsQuery,
    sentRequestsQuery,
    requestMutation,
    unfollowMutation,
    activeQuery,
  } = useFriendsData(activeTab);
  const tabCounts: Partial<Record<FriendsTab, number>> = {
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
    return people.filter(
      (person) =>
        !query ||
        getContactDisplayName(person.user).toLocaleLowerCase().includes(query) ||
        getDirectorySearchText(person.user.fullName, person.user.username).includes(query),
    );
  }, [people, searchText]);

  function renderPerson({
    item,
  }: {
    item: { user: DirectoryUser; request: FriendRequest | null };
  }) {
    const request = item.request;
    const name = getContactDisplayName(item.user);
    const conversation = directChats.get(item.user.id);
    const unreadCount = conversation?.unreadCount ?? 0;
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
      ) : activeTab === 'friends' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            unreadCount > 0
              ? `${chatLabel}, ${i18n.t('chat.inbox.unread', { count: unreadCount })}`
              : chatLabel
          }
          disabled={openChat.isPending}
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
        actions={actions}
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
        {tabs.map((tab) => {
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
        <TextInput
          accessibilityLabel={content.search}
          autoCapitalize="none"
          onChangeText={setSearchText}
          placeholder={content.search}
          placeholderTextColor={colors.textSecondary}
          returnKeyType="search"
          style={styles.searchInput}
          value={searchText}
        />
      </View>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  unreadBubble: { backgroundColor: colors.primaryDark },
  unreadCount: { ...typography.label, color: colors.textOnPrimary, fontWeight: '800' },
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  headerIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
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
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  selectedTab: {
    borderColor: colors.primary,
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
  searchContainer: {
    minHeight: 44,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  searchInput: {
    ...typography.body,
    height: 42,
    padding: 0,
    color: colors.text,
    fontSize: 14,
  },
  list: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
