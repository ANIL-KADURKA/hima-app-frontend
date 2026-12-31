import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { APP_ROUTES } from '@/routes';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { i18n, useAppLocale } from '@/shared/i18n';
import { useConversationInbox } from '@/shared/social/hooks/useConversationInbox';
import { useConfirmFriendRequest } from '@/shared/social/hooks/useConfirmFriendRequest';
import { useOpenFriendChat } from '@/shared/social/hooks/useOpenFriendChat';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { IconBubble } from '@/shared/components/IconBubble';
import { HomeBrandHeader } from '@/shared/components/HomeBrandHeader';
import { Button } from '@/shared/components/Button';
import { SearchField } from '@/shared/components/SearchField';
import { discoveryContent as content } from '@/shared/social/content/discovery';
import { ConversationInbox } from '@/shared/social/components/ConversationInbox';
import { DiscoveryFilterChip } from '@/shared/social/components/DiscoveryFilterChip';
import { DiscoveryPersonCard } from '@/shared/social/components/DiscoveryPersonCard';
import { useDiscoveryData } from '@/shared/social/hooks/useDiscoveryData';
import { getDirectorySearchText, type DiscoveryFilter } from '@/shared/social/utils/discovery';
import { colors, elevation, radius, spacing, typography } from '@/shared/theme';

export function DiscoveryScreen() {
  useAppLocale();
  const router = useRouter();
  const openChat = useOpenFriendChat();
  const confirmRequest = useConfirmFriendRequest();
  const [activeFilter, setActiveFilter] = useState<DiscoveryFilter>('all');
  const [searchText, setSearchText] = useState('');
  const {
    categoriesQuery,
    selectedCategoriesQuery,
    friendsQuery,
    incomingQuery,
    outgoingRequestsQuery,
    directoryQuery,
    requestMutation,
  } = useDiscoveryData('creators', activeFilter);

  const isChatMode = activeFilter === 'chats';
  const { unreadChats } = useConversationInbox(false);

  function selectFilter(filter: DiscoveryFilter) {
    setSearchText('');
    setActiveFilter(filter);
  }

  const orderedCategories = useMemo(() => {
    const selectedIds = new Set(
      (selectedCategoriesQuery.data ?? []).map((category) => category.id),
    );
    return [...(categoriesQuery.data ?? [])].sort((left, right) => {
      const selectionDifference =
        Number(selectedIds.has(right.id)) - Number(selectedIds.has(left.id));
      return selectionDifference || left.displayOrder - right.displayOrder;
    });
  }, [categoriesQuery.data, selectedCategoriesQuery.data]);
  const friendIds = useMemo(
    () => new Set((friendsQuery.data ?? []).map((user) => user.id)),
    [friendsQuery.data],
  );
  const outgoingByUser = useMemo(
    () =>
      new Map((outgoingRequestsQuery.data ?? []).map((request) => [request.receiver.id, request])),
    [outgoingRequestsQuery.data],
  );
  const incomingIds = useMemo(
    () => new Set((incomingQuery.data ?? []).map((request) => request.sender.id)),
    [incomingQuery.data],
  );
  const visibleUsers = useMemo(() => {
    const query = searchText.trim().toLocaleLowerCase();
    return (directoryQuery.data ?? []).filter(
      (user) => !query || getDirectorySearchText(user.fullName, user.username).includes(query),
    );
  }, [directoryQuery.data, searchText]);

  const statusLoadFailed =
    friendsQuery.isError || outgoingRequestsQuery.isError || incomingQuery.isError;
  const statusLoadPending =
    friendsQuery.isPending || outgoingRequestsQuery.isPending || incomingQuery.isPending;
  const actionFailed = requestMutation.isError;
  const showEmpty = directoryQuery.isPending || directoryQuery.isError || visibleUsers.length === 0;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <HomeBrandHeader />

      <View style={styles.shortcuts}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: isChatMode }}
          accessibilityLabel={
            unreadChats > 0
              ? `${content.chats}, ${i18n.t('chat.inbox.unreadChats', { count: unreadChats })}`
              : content.chats
          }
          onPress={() => selectFilter('chats')}
          style={({ pressed }) => [
            styles.shortcut,
            isChatMode && styles.selectedShortcut,
            pressed && styles.pressed,
          ]}
        >
          <View>
            <IconBubble size={34} color={isChatMode ? '#F8CDE4' : '#FCE3EF'}>
              <CallGlyph name="chat" size={20} color="#B51D63" />
            </IconBubble>
            {unreadChats > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeLabel}>
                  {unreadChats > 99 ? '99+' : unreadChats}
                </Text>
              </View>
            )}
          </View>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={[styles.shortcutLabel, isChatMode && styles.selectedShortcutLabel]}
          >
            {content.chats}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate(APP_ROUTES.recent)}
          style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
        >
          <IconBubble size={34} color="#E4EEFF">
            <CallGlyph name="phone" size={20} color="#365EAC" />
          </IconBubble>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={styles.shortcutLabel}
          >
            {content.calls}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: !isChatMode }}
          onPress={() => selectFilter('all')}
          style={({ pressed }) => [
            styles.shortcut,
            !isChatMode && styles.selectedShortcut,
            pressed && styles.pressed,
          ]}
        >
          <IconBubble size={34} color="#E1F3EB">
            <CallGlyph name="people" size={20} color="#1F7258" />
          </IconBubble>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={[styles.shortcutLabel, !isChatMode && styles.selectedShortcutLabel]}
          >
            {content.title}
          </Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeading}>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={styles.sectionTitle}
        >
          {isChatMode ? content.chats : content.title}
        </Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.subtitle}>
          {isChatMode ? content.chatsSubtitle : content.subtitle}
        </Text>
      </View>

      {!isChatMode && (
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
          style={styles.filterRow}
        >
          <DiscoveryFilterChip
            label={content.all}
            selected={activeFilter === 'all'}
            onPress={() => setActiveFilter('all')}
          />
          <DiscoveryFilterChip
            label={content.new}
            selected={activeFilter === 'new'}
            onPress={() => setActiveFilter('new')}
          />
          {orderedCategories.map((category) => (
            <DiscoveryFilterChip
              key={category.id}
              label={category.name}
              selected={
                typeof activeFilter !== 'string' && activeFilter.category.id === category.id
              }
              onPress={() => setActiveFilter({ category })}
            />
          ))}
        </ScrollView>
      )}

      {!isChatMode && categoriesQuery.isError ? (
        <View style={styles.statusError}>
          <Text accessibilityRole="alert" style={styles.categoryError}>
            {content.categoriesFailed}
          </Text>
          <Button
            label={content.retry}
            onPress={() => void categoriesQuery.refetch()}
            variant="outline"
          />
        </View>
      ) : null}
      {!isChatMode && statusLoadFailed ? (
        <View style={styles.statusError}>
          <Text accessibilityRole="alert" style={styles.categoryError}>
            {content.statusLoadFailed}
          </Text>
          <Button
            label={content.retry}
            onPress={() => {
              void friendsQuery.refetch();
              void outgoingRequestsQuery.refetch();
              void incomingQuery.refetch();
            }}
            variant="outline"
          />
        </View>
      ) : null}

      <View style={styles.searchContainer}>
        <SearchField
          label={isChatMode ? content.searchChats : content.search}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {!isChatMode && actionFailed ? (
        <Text accessibilityRole="alert" style={styles.actionError}>
          {content.actionFailed}
        </Text>
      ) : null}
      {isChatMode ? (
        <ConversationInbox search={searchText} />
      ) : (
        <FlatList
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={[styles.listContent, showEmpty && styles.emptyList]}
          data={visibleUsers}
          keyboardShouldPersistTaps="handled"
          onRefresh={() => void directoryQuery.refetch()}
          refreshing={directoryQuery.isRefetching}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isFriend = friendIds.has(item.id);
            const outgoing = outgoingByUser.get(item.id);
            const incoming = incomingIds.has(item.id);
            const actionLabel = isFriend
              ? content.chat
              : outgoing
                ? i18n.t('social.request.withdraw')
                : incoming
                  ? i18n.t('social.request.review')
                  : i18n.t('social.request.send');
            return (
              <DiscoveryPersonCard
                user={item}
                role="creators"
                isFriend={isFriend}
                actionLabel={actionLabel}
                disabled={
                  isFriend
                    ? openChat.isPending
                    : requestMutation.isPending || statusLoadFailed || statusLoadPending
                }
                onAction={() => {
                  if (isFriend) {
                    openChat.mutate({ userId: item.id, name: getUserDisplayName(item) });
                  } else if (outgoing) {
                    requestMutation.mutate({ action: 'cancel', requestId: outgoing.id });
                  } else if (incoming) {
                    router.push(APP_ROUTES.publicProfile('client', item.id));
                  } else {
                    confirmRequest(getUserDisplayName(item), () =>
                      requestMutation.mutate({ action: 'send', targetUserId: item.id }),
                    );
                  }
                }}
              />
            );
          }}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            directoryQuery.isPending ? (
              <ActivityIndicator color={colors.primary} />
            ) : directoryQuery.isError ? (
              <View style={styles.emptyState}>
                <Text accessibilityRole="alert" style={styles.emptyText}>
                  {content.loadFailed}
                </Text>
                <Button label={content.retry} onPress={() => void directoryQuery.refetch()} />
              </View>
            ) : (
              <View style={styles.emptyState}>
                <IconBubble size={40} color={colors.secondaryLight}>
                  <CallGlyph
                    name={searchText.trim() ? 'search' : 'people'}
                    color={colors.secondary}
                  />
                </IconBubble>
                <Text style={styles.emptyText}>
                  {searchText.trim() ? content.noResults : content.empty}
                </Text>
              </View>
            )
          }
          showsVerticalScrollIndicator={false}
          style={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  shortcuts: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  shortcut: {
    flex: 1,
    minHeight: 70,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.raised,
  },
  selectedShortcut: { backgroundColor: colors.primaryLight },
  pressed: { transform: [{ scale: 0.98 }], boxShadow: elevation.low },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    left: 23,
    minWidth: 18,
    minHeight: 18,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.primaryDark,
  },
  unreadBadgeLabel: {
    ...typography.caption,
    fontSize: 10,
    color: colors.surface,
    fontWeight: '700',
  },
  shortcutLabel: {
    ...typography.label,
    color: colors.secondary,
    textAlign: 'center',
  },
  selectedShortcutLabel: { color: colors.primaryDark },
  sectionHeading: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.label,
    fontSize: 20,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  filterRow: { flexGrow: 0 },
  filters: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  categoryError: {
    ...typography.caption,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    color: colors.error,
  },
  statusError: {
    gap: spacing.xs,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.low,
  },
  searchContainer: { marginHorizontal: spacing.lg, marginBottom: spacing.md },
  list: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  gridRow: { gap: spacing.md },
  separator: {
    height: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.low,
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
  errorText: {
    ...typography.caption,
    paddingHorizontal: spacing.lg,
    color: colors.error,
  },
});
