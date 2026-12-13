import { useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/shared/components/Button';
import type { ChatMessage } from '@/shared/social/api/chatApi';
import { useConversationData } from '@/shared/social/hooks/useConversationData';
import { i18n } from '@/shared/i18n';
import { colors, radius, spacing, typography } from '@/shared/theme';

function messageTime(sentAt: string) {
  return new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(sentAt));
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
  const { session, messagesQuery, rtmError, draft, setDraft, sendMutation, isStarting, startCall } =
    useConversationData(conversationId, participantId);

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isOwnMessage = item.senderId === session?.user.id;
    return (
      <View style={[styles.messageRow, isOwnMessage && styles.ownMessageRow]}>
        <View
          style={[styles.messageBubble, isOwnMessage ? styles.ownMessage : styles.otherMessage]}
        >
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
            <Text style={styles.backText}>‹</Text>
          </Pressable>
          <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
            {name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={i18n.t('calls.audio')}
            disabled={isStarting || !participantId}
            onPress={() => startCall(participantId, 'audio')}
            style={styles.headerAction}
          >
            <Text style={styles.actionIcon}>☎</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={i18n.t('calls.video')}
            disabled={isStarting || !participantId}
            onPress={() => startCall(participantId, 'video')}
            style={styles.headerAction}
          >
            <Text style={styles.actionIcon}>▣</Text>
          </Pressable>
        </View>

        {rtmError ? (
          <Text accessibilityRole="alert" style={styles.liveError}>
            {i18n.t('chat.liveError')}
          </Text>
        ) : null}
        {messagesQuery.isError ? (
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
            data={messagesQuery.data ?? []}
            keyExtractor={(item) => item.id}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
            renderItem={renderMessage}
            showsVerticalScrollIndicator={false}
          />
        )}

        <View style={styles.composer}>
          <TextInput
            accessibilityLabel={i18n.t('chat.typeMessage')}
            editable={!sendMutation.isPending}
            multiline
            onChangeText={setDraft}
            onSubmitEditing={() => {
              const message = draft.trim();
              if (message) sendMutation.mutate(message);
            }}
            placeholder={i18n.t('chat.typeMessage')}
            placeholderTextColor={colors.textSecondary}
            style={styles.input}
            value={draft}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={i18n.t('chat.send')}
            disabled={!draft.trim() || sendMutation.isPending}
            onPress={() => sendMutation.mutate(draft.trim())}
            style={[
              styles.sendButton,
              (!draft.trim() || sendMutation.isPending) && styles.disabled,
            ]}
          >
            <Text style={styles.sendLabel}>{i18n.t('chat.send')}</Text>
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
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 30,
    alignItems: 'center',
  },
  backText: {
    color: colors.primary,
    fontSize: 32,
    lineHeight: 36,
  },
  title: {
    ...typography.label,
    flex: 1,
    color: colors.text,
    fontSize: 17,
  },
  headerAction: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.background,
  },
  actionIcon: {
    color: colors.primary,
    fontSize: 20,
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
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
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
    backgroundColor: colors.primary,
  },
  otherMessage: {
    borderBottomLeftRadius: radius.sm,
    backgroundColor: colors.background,
  },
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
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
  },
  disabled: {
    opacity: 0.45,
  },
  sendLabel: {
    ...typography.label,
    color: colors.surface,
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
