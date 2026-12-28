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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { useOpenFriendChat } from '@/shared/social/hooks/useOpenFriendChat';
import { Button } from '@/shared/components/Button';
import { useStartCall } from '@/shared/calls/hooks/useStartCall';
import { recentCallsContent as content } from '@/shared/calls/content/recentCalls';
import { CallHistoryCard } from '@/shared/calls/components/CallHistoryCard';
import { CallHistoryFilterChip } from '@/shared/calls/components/CallHistoryFilterChip';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { TalkTimeRangeModal } from '@/shared/calls/components/TalkTimeRangeModal';
import { useRecentCalls } from '@/shared/calls/hooks/useRecentCalls';
import type { CallFilter, TalkTimeRange } from '@/shared/calls/utils/callHistory';
import { filterCallHistory, getCounterpartyName } from '@/shared/calls/utils/callHistory';
import type { CallHistoryCategory } from '@/shared/calls/api/callsApi';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function RecentCallsScreen({ appRole }: { appRole: 'client' | 'creator' }) {
  const router = useRouter();
  const openChat = useOpenFriendChat();
  const { startCall, isStarting } = useStartCall();
  const [activeFilter, setActiveFilter] = useState<CallFilter>('all');
  const [sortAlphabetically, setSortAlphabetically] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [talkTimeRange, setTalkTimeRange] = useState<TalkTimeRange>(7);
  const [rangePickerVisible, setRangePickerVisible] = useState(false);
  const [rangeReferenceTime, setRangeReferenceTime] = useState(0);
  const category: CallHistoryCategory = activeFilter === 'missed' ? 'missed' : 'all';
  const callsQuery = useRecentCalls(category);
  const visibleCalls = useMemo(() => {
    const filtered = filterCallHistory(
      callsQuery.data ?? [],
      activeFilter,
      searchQuery,
      talkTimeRange,
      rangeReferenceTime,
    );
    if (sortAlphabetically) {
      filtered.sort((left, right) =>
        getCounterpartyName(left).localeCompare(getCounterpartyName(right), undefined, {
          sensitivity: 'base',
        }),
      );
    }
    return filtered;
  }, [
    activeFilter,
    callsQuery.data,
    rangeReferenceTime,
    searchQuery,
    sortAlphabetically,
    talkTimeRange,
  ]);
  const emptyMessage =
    searchQuery.trim() || activeFilter !== 'all' ? content.noResults : content.empty;

  const selectTalkTimeRange = (range: TalkTimeRange) => {
    setTalkTimeRange(range);
    setRangeReferenceTime(Date.now());
    setActiveFilter('talkTime');
    setRangePickerVisible(false);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <CallGlyph name="clock" size={23} color={colors.surface} />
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
        style={styles.filterRow}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        <CallHistoryFilterChip
          label={content.all}
          icon="people"
          selected={activeFilter === 'all'}
          onPress={() => setActiveFilter('all')}
        />
        <CallHistoryFilterChip
          label={content.missed}
          icon="phone"
          selected={activeFilter === 'missed'}
          onPress={() => setActiveFilter('missed')}
        />
        <CallHistoryFilterChip
          label={activeFilter === 'talkTime' ? content.lastDays(talkTimeRange) : content.talkTime}
          icon="filter"
          selected={activeFilter === 'talkTime'}
          onPress={() => setRangePickerVisible(true)}
        />
        <CallHistoryFilterChip
          label={content.alphabetical}
          icon="sort"
          selected={sortAlphabetically}
          onPress={() => setSortAlphabetically((current) => !current)}
        />
      </ScrollView>

      <View style={styles.searchContainer}>
        <TextInput
          accessibilityLabel={content.search}
          autoCapitalize="none"
          onChangeText={setSearchQuery}
          placeholder={content.search}
          placeholderTextColor={colors.textSecondary}
          returnKeyType="search"
          style={styles.searchInput}
          value={searchQuery}
        />
        <CallGlyph name="search" size={20} color={colors.text} />
      </View>

      <FlatList
        contentContainerStyle={styles.callList}
        data={visibleCalls}
        keyboardShouldPersistTaps="handled"
        onRefresh={() => void callsQuery.refetch()}
        refreshing={callsQuery.isRefetching}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CallHistoryCard
            entry={item}
            isStarting={isStarting}
            isOpeningChat={openChat.isPending}
            onCall={() => {
              const counterpartyId = item.counterparty?.id;
              if (counterpartyId) {
                startCall(
                  counterpartyId,
                  item.callType === 'video' ? 'video' : 'audio',
                  getCounterpartyName(item),
                );
              }
            }}
            onChat={() => {
              const counterpartyId = item.counterparty?.id;
              if (!counterpartyId) return;
              if (appRole === 'creator') {
                openChat.mutate({ userId: counterpartyId, name: getCounterpartyName(item) });
              } else {
                router.push(APP_ROUTES.clientChat(counterpartyId));
              }
            }}
          />
        )}
        ListEmptyComponent={
          callsQuery.isPending ? (
            <ActivityIndicator color={colors.primary} style={styles.loadingIndicator} />
          ) : callsQuery.error ? (
            <View style={styles.errorState}>
              <Text accessibilityRole="alert" style={styles.emptyMessage}>
                {content.loadFailed}
              </Text>
              <Button label={content.retry} onPress={() => void callsQuery.refetch()} />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <CallGlyph name={searchQuery.trim() ? 'search' : 'clock'} size={26} />
              </View>
              <Text style={styles.emptyMessage}>{emptyMessage}</Text>
            </View>
          )
        }
        showsVerticalScrollIndicator={false}
        style={styles.list}
      />

      <TalkTimeRangeModal
        visible={rangePickerVisible}
        selectedRange={talkTimeRange}
        onDismiss={() => setRangePickerVisible(false)}
        onSelect={selectTalkTimeRange}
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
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
  subtitle: {
    ...typography.caption,
    fontSize: 13,
    color: colors.textSecondary,
  },
  filterRow: { flexGrow: 0 },
  filters: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  searchContainer: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSecondary,
  },
  searchInput: {
    ...typography.body,
    flex: 1,
    height: 42,
    padding: 0,
    color: colors.text,
    fontSize: 14,
  },
  list: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopColor: colors.border,
    borderTopWidth: 1,
  },
  callList: {
    flexGrow: 1,
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  loadingIndicator: {
    marginTop: spacing['3xl'],
  },
  errorState: {
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing['3xl'],
  },
  emptyIcon: {
    borderRadius: radius.full,
    padding: spacing.md,
    backgroundColor: colors.primaryLight,
  },
  emptyMessage: {
    ...typography.body,
    paddingHorizontal: spacing['2xl'],
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
