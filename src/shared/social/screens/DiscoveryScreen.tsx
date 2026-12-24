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

import { useLogoutMutation } from '@/auth/hooks/useLogoutMutation';
import { getAuthErrorMessage } from '@/auth/utils/authErrorMessage';
import { APP_ROUTES } from '@/routes';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { Button } from '@/shared/components/Button';
import { discoveryContent as content } from '@/shared/social/content/discovery';
import { ConversationInbox } from '@/shared/social/components/ConversationInbox';
import { DiscoveryFilterChip } from '@/shared/social/components/DiscoveryFilterChip';
import { DiscoveryPersonCard } from '@/shared/social/components/DiscoveryPersonCard';
import { useDiscoveryData } from '@/shared/social/hooks/useDiscoveryData';
import type { DirectoryRole } from '@/shared/social/api/socialApi';
import { getDirectorySearchText, type DiscoveryFilter } from '@/shared/social/utils/discovery';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function DiscoveryScreen({ role }: { role: DirectoryRole }) {
  const router = useRouter();
  const logout = useLogoutMutation();
  const [activeFilter, setActiveFilter] = useState<DiscoveryFilter>('all');
  const [searchText, setSearchText] = useState('');
  const {
    session,
    categoriesQuery,
    selectedCategoriesQuery,
    friendsQuery,
    outgoingRequestsQuery,
    directoryQuery,
    requestMutation,
  } = useDiscoveryData(role, activeFilter);

  const isChatMode = activeFilter === 'chats';
  const recentCallsRoute = role === 'creators' ? APP_ROUTES.recent : APP_ROUTES.creatorRecent;

  function selectFilter(filter: DiscoveryFilter) {
    setSearchText('');
    setActiveFilter(filter);
  }

  const visibleUsers = useMemo(() => {
    const query = searchText.trim().toLocaleLowerCase();
    return (directoryQuery.data ?? []).filter(
      (user) => !query || getDirectorySearchText(user.fullName, user.username).includes(query),
    );
  }, [directoryQuery.data, searchText]);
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
  const requestSentIds = useMemo(
    () => new Set((outgoingRequestsQuery.data ?? []).map((request) => request.receiver.id)),
    [outgoingRequestsQuery.data],
  );

  const statusLoadFailed = friendsQuery.isError || outgoingRequestsQuery.isError;
  const statusLoadPending = friendsQuery.isPending || outgoingRequestsQuery.isPending;
  const actionFailed = requestMutation.isError;
  const showEmpty = directoryQuery.isPending || directoryQuery.isError || visibleUsers.length === 0;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text accessibilityRole="header" style={styles.title}>
            {content.home}
          </Text>
        </View>
        {session ? (
          <Button
            label={content.logout}
            disabled={logout.isPending}
            onPress={() =>
              logout.mutate(session, {
                onSuccess: () => router.replace(APP_ROUTES.register),
              })
            }
            style={styles.logoutButton}
            variant="outline"
          />
        ) : null}
      </View>
      {logout.error ? (
        <Text accessibilityRole="alert" style={styles.errorText}>
          {getAuthErrorMessage(logout.error)}
        </Text>
      ) : null}

      <View style={styles.shortcuts}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: isChatMode }}
          onPress={() => selectFilter('chats')}
          style={[styles.shortcut, isChatMode && styles.selectedShortcut]}
        >
          <CallGlyph name="chat" size={22} color={isChatMode ? colors.surface : colors.secondary} />
          <Text style={[styles.shortcutLabel, isChatMode && styles.selectedShortcutLabel]}>
            {content.chats}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate(recentCallsRoute)}
          style={styles.shortcut}
        >
          <CallGlyph name="phone" size={22} color={colors.secondary} />
          <Text style={styles.shortcutLabel}>{content.calls}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: !isChatMode }}
          onPress={() => selectFilter('all')}
          style={[styles.shortcut, !isChatMode && styles.selectedShortcut]}
        >
          <CallGlyph
            name="people"
            size={22}
            color={isChatMode ? colors.secondary : colors.surface}
          />
          <Text style={[styles.shortcutLabel, !isChatMode && styles.selectedShortcutLabel]}>
            {content.title}
          </Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeading}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {isChatMode ? content.chats : content.title}
        </Text>
        <Text style={styles.subtitle}>{isChatMode ? content.chatsSubtitle : content.subtitle}</Text>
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
            }}
            variant="outline"
          />
        </View>
      ) : null}

      <View style={styles.searchContainer}>
        <CallGlyph name="search" size={19} color={colors.secondary} />
        <TextInput
          accessibilityLabel={isChatMode ? content.searchChats : content.search}
          autoCapitalize="none"
          onChangeText={setSearchText}
          placeholder={isChatMode ? content.searchChats : content.search}
          placeholderTextColor={colors.textSecondary}
          returnKeyType="search"
          style={styles.searchInput}
          value={searchText}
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
            const requestSent = requestSentIds.has(item.id);
            return (
              <DiscoveryPersonCard
                user={item}
                role={role}
                isFriend={isFriend}
                requestSent={requestSent}
                requestDisabled={
                  requestMutation.isPending ||
                  statusLoadFailed ||
                  statusLoadPending ||
                  isFriend ||
                  requestSent
                }
                onAddFriend={() => requestMutation.mutate(item.id)}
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
              <Text style={styles.emptyText}>
                {searchText.trim() ? content.noResults : content.empty}
              </Text>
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
    backgroundColor: colors.surface,
  },
  header: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    ...typography.heading,
    color: colors.text,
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
    borderRadius: radius.xl,
    backgroundColor: colors.secondaryLight,
  },
  selectedShortcut: {
    backgroundColor: colors.secondary,
  },
  shortcutLabel: {
    ...typography.label,
    color: colors.secondary,
    textAlign: 'center',
  },
  selectedShortcutLabel: {
    color: colors.surface,
  },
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
  logoutButton: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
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
    marginBottom: spacing.sm,
  },
  searchContainer: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSecondary,
  },
  searchInput: {
    ...typography.body,
    flex: 1,
    minHeight: 44,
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
  errorText: {
    ...typography.caption,
    paddingHorizontal: spacing.lg,
    color: colors.error,
  },
});
