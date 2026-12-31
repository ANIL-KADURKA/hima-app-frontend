import Pin02Icon from '@hugeicons/core-free-icons/Pin02Icon';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { APP_ROUTES } from '@/routes';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { Button } from '@/shared/components/Button';
import { AppIcon } from '@/shared/components/AppIcon';
import { IconBubble } from '@/shared/components/IconBubble';
import { i18n, useAppLocale } from '@/shared/i18n';
import { useConversationInbox } from '@/shared/social/hooks/useConversationInbox';
import type { InboxConversation } from '@/shared/social/api/chatApi';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import {
  ConversationListMenu,
  type ConversationListMenuTarget,
} from '@/shared/social/components/ConversationMenu';
import { ChatPreviewLine } from '@/shared/social/components/ChatPreviewLine';
import { getLastMessagePreview } from '@/shared/social/utils/messagePreview';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

function activityLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString(i18n.locale, { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString(i18n.locale, { month: 'short', day: 'numeric' });
}

function conversationTitle(item: InboxConversation) {
  return item.conversationType === 'group'
    ? item.title?.trim() || i18n.t('chat.inbox.group')
    : getUserDisplayName(item.participants[0]);
}

export function ConversationInbox({
  search,
  compactUnread = false,
}: {
  search: string;
  compactUnread?: boolean;
}) {
  useAppLocale();
  const router = useRouter();
  const [menuTarget, setMenuTarget] = useState<ConversationListMenuTarget | null>(null);
  const [pullRefreshing, setPullRefreshing] = useState(false);
  const { query, viewerId } = useConversationInbox();
  const needle = search.trim().toLocaleLowerCase();
  const conversations = (query.data ?? [])
    .filter((item) => {
      const searchable = [
        conversationTitle(item),
        item.latestMessage?.text,
        ...item.participants.flatMap((person) => [person.fullName, person.username]),
      ];
      return searchable.some((value) => value?.toLocaleLowerCase().includes(needle));
    })
    .sort((left, right) => Number(right.isPinned) - Number(left.isPinned));

  async function refreshFromPull() {
    if (menuTarget || pullRefreshing) return;
    setPullRefreshing(true);
    try {
      await query.refetch();
    } finally {
      setPullRefreshing(false);
    }
  }

  return (
    <>
      <FlatList
        style={styles.list}
        contentContainerStyle={[styles.content, conversations.length === 0 && styles.emptyList]}
        data={conversations}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        onRefresh={() => void refreshFromPull()}
        refreshing={pullRefreshing}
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
          const ownReceipt =
            !group && item.latestMessage?.senderId === viewerId
              ? item.latestMessage?.receiptStatus
              : undefined;
          const title = conversationTitle(item);
          const preview =
            getLastMessagePreview(item.latestMessage, viewerId) ?? i18n.t('chat.inbox.preview');
          const previewed = menuTarget?.conversationId === item.id;
          const unreadLabel = item.unreadCount
            ? i18n.t('chat.inbox.unread', { count: item.unreadCount })
            : '';
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityElementsHidden={previewed}
              importantForAccessibility={previewed ? 'no-hide-descendants' : 'auto'}
              accessibilityLabel={[
                title,
                preview,
                ownReceipt && Platform.OS === 'android' ? i18n.t(`chat.receipt.${ownReceipt}`) : '',
                item.isPinned ? i18n.t('chat.inbox.pinned') : '',
                unreadLabel,
              ]
                .filter(Boolean)
                .join(', ')}
              onLongPress={({ nativeEvent }) =>
                setMenuTarget({
                  conversationId: item.id,
                  participantId: person?.id ?? '',
                  participantName: title,
                  pressY: nativeEvent.pageY,
                  person,
                  preview,
                  participantDeleted: person?.isDeleted,
                })
              }
              onPress={() =>
                router.push(
                  APP_ROUTES.conversation(item.id, person?.id ?? '', title, person?.isDeleted),
                )
              }
              style={({ pressed }) => [
                styles.row,
                pressed && styles.pressed,
                previewed && styles.previewedRow,
              ]}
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
                <ChatPreviewLine
                  text={preview}
                  receipt={ownReceipt}
                  unread={item.unreadCount > 0}
                />
              </View>
              <View style={styles.trailing}>
                {item.isPinned && <AppIcon icon={Pin02Icon} size={15} color={colors.primaryDark} />}
                <Text style={styles.time}>{activityLabel(item.activityAt)}</Text>
                {item.unreadCount > 0 ? (
                  <View style={styles.badge}>
                    <Text style={[styles.badgeText, compactUnread && styles.compactBadgeText]}>
                      {item.unreadCount > 99 ? '99+' : item.unreadCount}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        }}
      />
      {menuTarget && (
        <ConversationListMenu target={menuTarget} onDismiss={() => setMenuTarget(null)} />
      )}
    </>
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
  previewedRow: { opacity: 0 },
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
  compactBadgeText: { fontSize: 11, lineHeight: 15 },
});
