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

import { useCurrentUser } from '@/auth/hooks/useCurrentUser';
import { getAccountDestination } from '@/auth/utils/accountDestination';
import { APP_ROUTES } from '@/routes';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';

import { Button } from '@/shared/components/Button';
import { AppHeader } from '@/shared/components/AppHeader';
import { ConversationMenu } from '@/shared/social/components/ConversationMenu';
import { ContactPortrait } from '@/shared/social/components/ContactPortrait';
import type { ChatMessage } from '@/shared/social/api/chatApi';
import { useContactBlock } from '@/shared/social/hooks/useContactBlock';
import { useConversationData } from '@/shared/social/hooks/useConversationData';
import { i18n } from '@/shared/i18n';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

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
  readOnly = false,
  name,
}: {
  conversationId: string;
  participantId: string;
  readOnly?: boolean;
  name: string;
}) {
  const router = useRouter();
  const { currentUser } = useCurrentUser();
  const destination = getAccountDestination(currentUser.data?.roleCodes ?? []);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const followLatest = useRef(true);
  const [atLatest, setAtLatest] = useState(true);
  const { session, messagesQuery, rtmError, draft, setDraft, sendMutation, isStarting, startCall } =
    useConversationData(conversationId, readOnly ? '' : participantId, atLatest);

  const blockState = useContactBlock(readOnly ? '' : participantId);
  const scope = blockState.blockQuery.data?.scope;
  const callsBlocked = scope === 'both' || scope === 'calls';
  const messagesBlocked = scope === 'both' || scope === 'messages';
  const callDisabled = isStarting || !participantId || callsBlocked;
  const messages = messagesQuery.data;
  const title = name.trim() || i18n.t('calls.unknownCaller');
  const profileRoute =
    !readOnly && participantId && destination
      ? APP_ROUTES.publicProfile(
          destination === APP_ROUTES.creator ? 'creator' : 'client',
          participantId,
        )
      : null;
  const canSend = Boolean(
    !readOnly &&
    session &&
    conversationId &&
    messages &&
    draft.trim() &&
    !sendMutation.isPending &&
    !messagesBlocked,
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
        <AppHeader
          icon="back"
          title={title}
          onTitlePress={profileRoute ? () => router.push(profileRoute) : undefined}
          titleAccessibilityLabel={i18n.t('social.home.viewProfile', { name: title })}
          titleLeading={
            participantId && !readOnly ? (
              <ContactPortrait
                user={{ id: participantId, fullName: title, username: null }}
                size={34}
              />
            ) : undefined
          }
          onBack={() => router.back()}
          style={styles.header}
          right={
            <>
              {!readOnly && (
                <>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={i18n.t('calls.audio')}
                    disabled={callDisabled}
                    onPress={() => startCall(participantId, 'audio', title)}
                    style={[styles.headerAction, callDisabled && styles.disabled]}
                  >
                    <CallGlyph name="phone" />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={i18n.t('calls.video')}
                    disabled={callDisabled}
                    onPress={() => startCall(participantId, 'video', title)}
                    style={[styles.headerAction, callDisabled && styles.disabled]}
                  >
                    <CallGlyph name="video" />
                  </Pressable>
                </>
              )}
              <ConversationMenu
                conversationId={conversationId}
                canBlock={Boolean(participantId)}
                participantId={participantId}
                participantName={title}
                blockState={blockState}
                onChatDeleted={() => router.back()}
                pinOnly={readOnly}
              />
            </>
          }
        />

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

        {messagesBlocked && (
          <Text style={styles.blockedNotice}>{i18n.t('contactBlock.messagesBlocked')}</Text>
        )}
        {!readOnly && (
          <View style={styles.composer}>
            <TextInput
              accessibilityLabel={i18n.t('chat.typeMessage')}
              editable={Boolean(session && messages && !sendMutation.isPending && !messagesBlocked)}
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
        )}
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
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.md,
  },
  headerAction: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.secondaryLight,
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
    backgroundColor: colors.background,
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
    boxShadow: elevation.low,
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
    paddingVertical: spacing.sm,
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.floating,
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
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  disabled: {
    opacity: 0.45,
  },
  blockedNotice: {
    ...typography.caption,
    color: colors.textSecondary,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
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
