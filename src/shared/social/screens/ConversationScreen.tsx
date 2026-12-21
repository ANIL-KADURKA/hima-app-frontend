import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CallGlyph } from '@/shared/calls/components/CallGlyph';

import { Button } from '@/shared/components/Button';
import type { ChatMessage } from '@/shared/social/api/chatApi';
import { useConversationData } from '@/shared/social/hooks/useConversationData';
import { i18n } from '@/shared/i18n';
import { colors, radius, spacing, typography } from '@/shared/theme';

function messageTime(sentAt: string) {
  const date = new Date(sentAt);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function ConversationScreen({
  conversationId,
  participantId,
  name,
}: {
  conversationId: string;
  participantId: string;
  name: string;
}) {
  const router = useRouter();
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const followLatest = useRef(true);
  const [atLatest, setAtLatest] = useState(true);
  const { session, messagesQuery, rtmError, draft, setDraft, sendMutation, isStarting, startCall } =
    useConversationData(conversationId, participantId, atLatest);

  const messages = messagesQuery.data;
  const title = name.trim() || i18n.t('calls.unknownCaller');
  const canSend = Boolean(
    session && conversationId && messages && draft.trim() && !sendMutation.isPending,
  );

  function sendMessage() {
    if (!canSend) return;
    followLatest.current = true;
    setAtLatest(true);
    sendMutation.mutate(draft.trim());
  }

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isOwnMessage = item.senderId === session?.user.id;
    return (
      <View style={[styles.messageRow, isOwnMessage && styles.ownMessageRow]}>
        <View
          style={[styles.messageBubble, isOwnMessage ? styles.ownMessage : styles.otherMessage]}
        >
          {!participantId && !isOwnMessage && item.senderName ? (
            <Text style={styles.senderName}>{item.senderName}</Text>
          ) : null}
          <Text style={[styles.messageText, isOwnMessage && styles.ownMessageText]}>
            {item.messageText}
          </Text>
          <Text style={[styles.messageTime, isOwnMessage && styles.ownMessageTime]}>
            {messageTime(item.sentAt)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={i18n.t('publicProfile.back')}
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <CallGlyph name="back" size={24} />
          </Pressable>
          <View style={styles.avatar} accessible={false}>
            <Text style={styles.avatarInitial}>{Array.from(title)[0]?.toUpperCase()}</Text>
          </View>
          <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={i18n.t('calls.audio')}
            disabled={isStarting || !participantId}
            onPress={() => startCall(participantId, 'audio', title)}
            style={[styles.headerAction, (isStarting || !participantId) && styles.disabled]}
          >
            <CallGlyph name="phone" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={i18n.t('calls.video')}
            disabled={isStarting || !participantId}
            onPress={() => startCall(participantId, 'video', title)}
            style={[styles.headerAction, (isStarting || !participantId) && styles.disabled]}
          >
            <CallGlyph name="video" />
          </Pressable>
        </View>

        {rtmError ? (
          <Text accessibilityRole="alert" style={styles.liveError}>
            {i18n.t('chat.liveError')}
          </Text>
        ) : null}
        {messagesQuery.isError && !messages ? (
          <View style={styles.errorState}>
            <Text accessibilityRole="alert" style={styles.errorText}>
              {i18n.t('chat.threadFailed')}
            </Text>
            <Button label={i18n.t('chat.retry')} onPress={() => messagesQuery.refetch()} />
          </View>
        ) : messagesQuery.isPending ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : (
          <FlatList
            ref={listRef}
            contentContainerStyle={styles.messageList}
            data={messages ?? []}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <View style={styles.emptyIcon}>
                  <CallGlyph name="chat" size={28} />
                </View>
                <Text style={styles.emptyTitle}>{i18n.t('chat.noMessages')}</Text>
                <Text style={styles.emptyText}>{i18n.t('chat.startConversation')}</Text>
              </View>
            }
            onContentSizeChange={() => {
              if (followLatest.current) listRef.current?.scrollToEnd({ animated: false });
            }}
            onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
              followLatest.current =
                contentSize.height - layoutMeasurement.height - contentOffset.y < 96;
              setAtLatest(followLatest.current);
            }}
            scrollEventThrottle={32}
            renderItem={renderMessage}
            showsVerticalScrollIndicator={false}
          />
        )}

        <View style={styles.composer}>
          <TextInput
            accessibilityLabel={i18n.t('chat.typeMessage')}
            editable={Boolean(session && messages && !sendMutation.isPending)}
            multiline
            onChangeText={setDraft}
            placeholder={i18n.t('chat.typeMessage')}
            placeholderTextColor={colors.textSecondary}
            style={styles.input}
            value={draft}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={i18n.t('chat.send')}
            disabled={!canSend}
            onPress={sendMessage}
            style={[styles.sendButton, !canSend && styles.disabled]}
          >
            {sendMutation.isPending ? (
              <ActivityIndicator color={colors.surface} />
            ) : (
              <CallGlyph name="send" color={colors.surface} />
            )}
          </Pressable>
        </View>
        {sendMutation.isError ? (
          <Text accessibilityRole="alert" style={styles.sendError}>
            {i18n.t('chat.sendFailed')}
          </Text>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.secondaryLight,
  },
  avatarInitial: {
    ...typography.label,
    color: colors.secondary,
  },
  title: {
    ...typography.label,
    flex: 1,
    color: colors.text,
    fontSize: 17,
  },
  headerAction: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.background,
  },
  liveError: {
    ...typography.caption,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    color: colors.warning,
  },
  messageList: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.surfaceSecondary,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
  },
  emptyIcon: {
    padding: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
  },
  emptyTitle: {
    ...typography.label,
    color: colors.text,
  },
  emptyText: {
    ...typography.body,
    color: colors.text,
    textAlign: 'center',
  },
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  ownMessageRow: {
    justifyContent: 'flex-end',
  },
  messageBubble: {
    maxWidth: '82%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  ownMessage: {
    borderBottomRightRadius: radius.sm,
    backgroundColor: colors.secondary,
  },
  otherMessage: {
    borderBottomLeftRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  senderName: { ...typography.caption, color: colors.secondary, fontWeight: '700' },
  messageText: {
    ...typography.body,
    color: colors.text,
  },
  ownMessageText: {
    color: colors.surface,
  },
  messageTime: {
    ...typography.caption,
    alignSelf: 'flex-end',
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: 10,
  },
  ownMessageTime: {
    color: 'rgba(255,255,255,0.75)',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    ...typography.body,
    flex: 1,
    maxHeight: 110,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.xl,
    backgroundColor: colors.background,
    color: colors.text,
  },
  sendButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
  },
  disabled: {
    opacity: 0.45,
  },
  sendError: {
    ...typography.caption,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
    color: colors.error,
  },
  loader: {
    flex: 1,
  },
  errorState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  errorText: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
  },
});
