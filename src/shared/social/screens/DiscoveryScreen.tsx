import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import { Button } from '@/shared/components/Button';
import { discoveryContent as content } from '@/shared/social/content/discovery';
import { DiscoveryFilterChip } from '@/shared/social/components/DiscoveryFilterChip';
import { DiscoveryPersonCard } from '@/shared/social/components/DiscoveryPersonCard';
import { useDiscoveryData } from '@/shared/social/hooks/useDiscoveryData';
import type { DirectoryRole } from '@/shared/social/api/socialApi';
import { getDirectorySearchText, type DiscoveryFilter } from '@/shared/social/utils/discovery';
import { colors, spacing, typography } from '@/shared/theme';

export function DiscoveryScreen({ role }: { role: DirectoryRole }) {
  const router = useRouter();
  const logout = useLogoutMutation();
  const [activeFilter, setActiveFilter] = useState<DiscoveryFilter>('all');
  const [searchText, setSearchText] = useState('');
  const {
    session,
    categoriesQuery,
    followingQuery,
    friendsQuery,
    outgoingRequestsQuery,
    directoryQuery,
    followMutation,
    requestMutation,
  } = useDiscoveryData(role, activeFilter);

  const visibleUsers = useMemo(() => {
    const query = searchText.trim().toLocaleLowerCase();
    return (directoryQuery.data ?? []).filter(
      (user) => !query || getDirectorySearchText(user.fullName, user.username).includes(query),
    );
  }, [directoryQuery.data, searchText]);
  const followingIds = useMemo(
    () => new Set((followingQuery.data ?? []).map((user) => user.id)),
    [followingQuery.data],
  );
  const friendIds = useMemo(
    () => new Set((friendsQuery.data ?? []).map((user) => user.id)),
    [friendsQuery.data],
  );
  const requestSentIds = useMemo(
    () => new Set((outgoingRequestsQuery.data ?? []).map((request) => request.receiver.id)),
    [outgoingRequestsQuery.data],
  );

  const statusLoadFailed =
    followingQuery.isError || friendsQuery.isError || outgoingRequestsQuery.isError;
  const statusLoadPending =
    followingQuery.isPending || friendsQuery.isPending || outgoingRequestsQuery.isPending;
  const actionFailed = followMutation.isError || requestMutation.isError;
  const showEmpty = directoryQuery.isPending || directoryQuery.isError || visibleUsers.length === 0;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text accessibilityRole="header" style={styles.title}>
            {content.title}
          </Text>
          <Text style={styles.subtitle}>{content.subtitle}</Text>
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

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        <DiscoveryFilterChip
          label={content.chats}
          selected={activeFilter === 'chats'}
          onPress={() => setActiveFilter('chats')}
        />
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
        {categoriesQuery.data?.map((category) => (
          <DiscoveryFilterChip
            key={category.id}
            label={category.name}
            selected={typeof activeFilter !== 'string' && activeFilter.category.id === category.id}
            onPress={() => setActiveFilter({ category })}
          />
        ))}
      </ScrollView>

      {categoriesQuery.isError ? (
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
      {statusLoadFailed ? (
        <View style={styles.statusError}>
          <Text accessibilityRole="alert" style={styles.categoryError}>
            {content.statusLoadFailed}
          </Text>
          <Button
            label={content.retry}
            onPress={() => {
              void followingQuery.refetch();
              void friendsQuery.refetch();
              void outgoingRequestsQuery.refetch();
            }}
            variant="outline"
          />
        </View>
      ) : null}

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
        data={visibleUsers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isFollowing = followingIds.has(item.id);
          const isFriend = friendIds.has(item.id);
          const requestSent = requestSentIds.has(item.id);
          return (
            <DiscoveryPersonCard
              user={item}
              role={role}
              activeFilter={activeFilter}
              isFollowing={isFollowing}
              isFriend={isFriend}
              requestSent={requestSent}
              followDisabled={
                followMutation.isPending || followingQuery.isError || followingQuery.isPending
              }
              requestDisabled={
                requestMutation.isPending ||
                statusLoadFailed ||
                statusLoadPending ||
                isFriend ||
                requestSent
              }
              onToggleFollow={() => followMutation.mutate({ userId: item.id, isFollowing })}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    minHeight: 76,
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
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  logoutButton: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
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
    minHeight: 44,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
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
  errorText: {
    ...typography.caption,
    paddingHorizontal: spacing.lg,
    color: colors.error,
  },
});
