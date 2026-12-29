import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { Button } from '@/shared/components/Button';
import { IconBubble } from '@/shared/components/IconBubble';
import { i18n } from '@/shared/i18n';
import { useConversationInbox } from '@/shared/social/hooks/useConversationInbox';
import type { InboxConversation } from '@/shared/social/api/chatApi';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

function activityLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function conversationTitle(item: InboxConversation) {
  return item.conversationType === 'group'
    ? item.title?.trim() || i18n.t('chat.inbox.group')
    : getUserDisplayName(item.participants[0]);
}

export function ConversationInbox({ search }: { search: string }) {
  const router = useRouter();
  const { query, viewerId } = useConversationInbox();
  const needle = search.trim().toLocaleLowerCase();
  const conversations = (query.data ?? []).filter((item) => {
    const searchable = [
      conversationTitle(item),
      item.latestMessage?.text,
      ...item.participants.flatMap((person) => [person.fullName, person.username]),
    ];
    return searchable.some((value) => value?.toLocaleLowerCase().includes(needle));
  });

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={[styles.content, conversations.length === 0 && styles.emptyList]}
      data={conversations}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
      onRefresh={() => void query.refetch()}
      refreshing={query.isRefetching}
      ListHeaderComponent={
        query.isRefetchError ? (
          <Text accessibilityRole="alert" style={styles.notice}>
            {i18n.t('chat.inbox.offline')}
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          {query.isPending ? (
            <ActivityIndicator color={colors.primary} />
          ) : query.isLoadingError ? (
            <>
              <Text accessibilityRole="alert" style={styles.notice}>
                {i18n.t('chat.inbox.loadFailed')}
              </Text>
              <Button label={i18n.t('chat.retry')} onPress={() => void query.refetch()} />
            </>
          ) : (
            <>
              <IconBubble size={44} color={colors.primaryLight}>
                <CallGlyph name="chat" size={24} color={colors.primaryDark} />
              </IconBubble>
              <Text style={styles.notice}>
                {i18n.t(needle ? 'chat.inbox.noResults' : 'social.home.emptyChats')}
              </Text>
            </>
          )}
        </View>
      }
      renderItem={({ item }) => {
        const group = item.conversationType === 'group';
        const person = group ? undefined : item.participants[0];
        const title = conversationTitle(item);
        const message = item.latestMessage;
        const summary = message
          ? message.text?.trim() || i18n.t('chat.inbox.media')
          : i18n.t('chat.inbox.preview');
        const preview =
          message && message.senderId === viewerId
            ? i18n.t('chat.inbox.you', { message: summary })
            : summary;
        const unreadLabel = item.unreadCount
          ? i18n.t('chat.inbox.unread', { count: item.unreadCount })
          : '';
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={[title, preview, unreadLabel].filter(Boolean).join(', ')}
            onPress={() =>
              router.push(
                APP_ROUTES.conversation(item.id, person?.id ?? '', title, person?.isDeleted),
              )
            }
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            {person ? (
              <DirectoryPortrait user={person} compact />
            ) : (
              <View style={styles.groupAvatar}>
                {group && item.photoUrl && /^https?:\/\//i.test(item.photoUrl) ? (
                  <Image source={{ uri: item.photoUrl }} style={StyleSheet.absoluteFill} />
                ) : (
                  <CallGlyph name={group ? 'people' : 'chat'} color={colors.secondary} />
                )}
              </View>
            )}
            <View style={styles.copy}>
              <Text numberOfLines={1} style={styles.title}>
                {title}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.preview, item.unreadCount > 0 && styles.unreadPreview]}
              >
                {preview}
              </Text>
            </View>
            <View style={styles.trailing}>
              <Text style={styles.time}>{activityLabel(item.activityAt)}</Text>
              {item.unreadCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {item.unreadCount > 99 ? '99+' : item.unreadCount}
                  </Text>
                </View>
              ) : null}
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  empty: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.low,
  },
  notice: { ...typography.body, color: colors.text, textAlign: 'center' },
  row: {
    boxShadow: elevation.raised,
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius['2xl'],
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  pressed: {
    backgroundColor: colors.primaryLight,
    boxShadow: elevation.low,
    transform: [{ scale: 0.98 }],
  },
  groupAvatar: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: radius.full,
    backgroundColor: colors.secondaryLight,
  },
  copy: { flex: 1, minWidth: 0, gap: spacing.xs },
  title: { ...typography.label, color: colors.text },
  preview: { ...typography.caption, color: colors.textSecondary },
  unreadPreview: { color: colors.text, fontWeight: '600' },
  trailing: { alignItems: 'flex-end', gap: spacing.xs },
  time: { ...typography.caption, color: colors.textSecondary },
  badge: {
    minWidth: 22,
    minHeight: 22,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.secondary,
  },
  badgeText: { ...typography.caption, color: colors.surface },
});
