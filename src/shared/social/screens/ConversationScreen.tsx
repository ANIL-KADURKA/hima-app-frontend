import Flag01Icon from '@hugeicons/core-free-icons/Flag01Icon';
import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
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
import { useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCurrentUser } from '@/auth/hooks/useCurrentUser';
import { getAccountDestination } from '@/auth/utils/accountDestination';
import { APP_ROUTES } from '@/routes';
import { useAppAlert } from '@/shared/AlertProvider';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';

import { Button } from '@/shared/components/Button';
import { MessageReceipt } from '@/shared/social/components/MessageReceipt';
import { AppHeader } from '@/shared/components/AppHeader';
import { AppIcon } from '@/shared/components/AppIcon';
import { ConversationMenu } from '@/shared/social/components/ConversationMenu';
import { ContactPortrait } from '@/shared/social/components/ContactPortrait';
import type { ChatMessage, InboxConversation } from '@/shared/social/api/chatApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';
import { useContactBlock } from '@/shared/social/hooks/useContactBlock';
import { useConversationData } from '@/shared/social/hooks/useConversationData';
import { i18n, useAppLocale } from '@/shared/i18n';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

function messageTime(sentAt: string) {
  const date = new Date(sentAt);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(i18n.locale, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function messageDayLabel(sentAt: string, previousSentAt?: string) {
  const date = new Date(sentAt);
  const day = date.toDateString();
  if (previousSentAt && new Date(previousSentAt).toDateString() === day) return null;

  const today = new Date();
  if (day === today.toDateString()) return i18n.t('chat.date.today');

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (day === yesterday.toDateString()) return i18n.t('chat.date.yesterday');

  return new Intl.DateTimeFormat(i18n.locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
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
  useAppLocale();
  const router = useRouter();
  const showAlert = useAppAlert();
  const queryClient = useQueryClient();
  const { currentUser } = useCurrentUser();
  const destination = getAccountDestination(currentUser.data?.roleCodes ?? []);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const followLatest = useRef(true);
  const jumpAfterSend = useRef(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    void AccessibilityInfo.isReduceMotionEnabled().then(
      (enabled) => {
        if (active) setReduceMotion(enabled);
      },
      () => {},
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  const [atLatest, setAtLatest] = useState(true);
  const [lastSeenBeforeScroll, setLastSeenBeforeScroll] = useState<string>();
  const { session, messagesQuery, draft, setDraft, sendMutation, isStarting, startCall } =
    useConversationData(conversationId, readOnly ? '' : participantId, atLatest);

  const [cachedPortrait] = useState(() =>
    queryClient
      .getQueryData<InboxConversation[]>(SOCIAL_QUERY_KEYS.inbox(session?.user.id))
      ?.find((chat) => chat.id === conversationId)
      ?.participants.find((person) => person.id === participantId),
  );

  const blockState = useContactBlock(readOnly ? '' : participantId);
  const scope = blockState.blockQuery.data?.scope;
  const callsBlocked = scope === 'both' || scope === 'calls';
  const messagesBlocked = scope === 'both' || scope === 'messages';
  const callDisabled = isStarting || !participantId || callsBlocked;
  const messages = messagesQuery.data;
  const newestFirst = useMemo(() => (messages ? [...messages].reverse() : []), [messages]);
  const hasMessages = newestFirst.length > 0;
  const visibleMessagePosition = useMemo(
    () =>
      hasMessages
        ? { minIndexForVisible: 0, autoscrollToTopThreshold: reduceMotion ? undefined : 96 }
        : undefined,
    [hasMessages, reduceMotion],
  );
  const lastSeenIndex = lastSeenBeforeScroll
    ? newestFirst.findIndex((message) => message.id === lastSeenBeforeScroll)
    : 0;
  const newWhileScrolled = newestFirst
    .slice(0, lastSeenIndex === -1 ? newestFirst.length : lastSeenIndex)
    .filter((message) => message.senderId !== session?.user.id).length;

  function jumpToLatest() {
    listRef.current?.scrollToOffset({ offset: 0, animated: !reduceMotion });
  }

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
    jumpAfterSend.current = true;
    setAtLatest(true);
    const submittedDraft = draft;
    setDraft('');
    sendMutation.mutate(submittedDraft.trim(), {
      onError: () => {
        jumpAfterSend.current = false;
        setDraft((current) =>
          current
            ? `${submittedDraft}
${current}`
            : submittedDraft,
        );
      },
    });
  }

  const renderMessage = ({ item, index }: { item: ChatMessage; index: number }) => {
    const dayLabel = messageDayLabel(item.sentAt, newestFirst[index + 1]?.sentAt);
    const isOwnMessage = item.senderId === session?.user.id;
    return (
      <>
        {dayLabel && (
          <View style={styles.dateSeparator}>
            <Text accessibilityRole="header" style={styles.dateLabel}>
              {dayLabel}
            </Text>
          </View>
        )}
        <View style={[styles.messageRow, isOwnMessage && styles.ownMessageRow]}>
          <Pressable
            onLongPress={
              isOwnMessage
                ? undefined
                : () =>
                    showAlert(
                      i18n.t('ui.conversation.screen.message.options'),
                      undefined,
                      [
                        { text: i18n.t('publicProfile.cancel'), style: 'cancel' },
                        {
                          text: i18n.t('ui.conversation.screen.report.message'),
                          onPress: () => router.push(APP_ROUTES.report('message', item.id)),
                        },
                      ],
                      { icon: Flag01Icon },
                    )
            }
            style={[styles.messageBubble, isOwnMessage ? styles.ownMessage : styles.otherMessage]}
          >
            {!participantId && !isOwnMessage && item.senderName ? (
              <Text style={styles.senderName}>{item.senderName}</Text>
            ) : null}
            <Text style={[styles.messageText, isOwnMessage && styles.ownMessageText]}>
              {item.messageText}
            </Text>
            <View style={styles.messageMetadata}>
              <Text style={[styles.messageTime, isOwnMessage && styles.ownMessageTime]}>
                {messageTime(item.sentAt)}
              </Text>
              {participantId && isOwnMessage ? (
                <MessageReceipt status={item.receiptStatus} onDark />
              ) : null}
            </View>
          </Pressable>
        </View>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'web' ? undefined : 'padding'}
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
                user={cachedPortrait ?? { id: participantId, fullName: title, username: null }}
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
                canBlock={Boolean(participantId) && !readOnly}
                participantId={participantId}
                participantName={title}
                blockState={blockState}
                onChatDeleted={() => router.back()}
              />
            </>
          }
        />

        <View style={styles.timeline}>
          <FlatList
            ref={listRef}
            style={styles.messageViewport}
            contentContainerStyle={styles.messageList}
            data={newestFirst}
            inverted
            maintainVisibleContentPosition={visibleMessagePosition}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              messagesQuery.isPending ? (
                <ActivityIndicator color={colors.primary} style={styles.loader} />
              ) : messagesQuery.isError && !messages ? (
                <View style={styles.errorState}>
                  <Text accessibilityRole="alert" style={styles.errorText}>
                    {i18n.t('chat.threadFailed')}
                  </Text>
                  <Button label={i18n.t('chat.retry')} onPress={() => messagesQuery.refetch()} />
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <View style={styles.emptyIcon}>
                    <CallGlyph name="chat" size={28} />
                  </View>
                  <Text style={styles.emptyTitle}>{i18n.t('chat.noMessages')}</Text>
                  <Text style={styles.emptyText}>{i18n.t('chat.startConversation')}</Text>
                </View>
              )
            }
            onContentSizeChange={() => {
              if (jumpAfterSend.current || (reduceMotion && followLatest.current)) {
                listRef.current?.scrollToOffset({ offset: 0, animated: !reduceMotion });
              }
            }}
            onScrollBeginDrag={() => {
              jumpAfterSend.current = false;
            }}
            onScroll={({ nativeEvent: { contentOffset } }) => {
              const nearLatest = contentOffset.y < 96;
              if (followLatest.current && !nearLatest) {
                setLastSeenBeforeScroll(newestFirst[0]?.id);
              } else if (!followLatest.current && nearLatest) {
                setLastSeenBeforeScroll(undefined);
              }
              followLatest.current = nearLatest;
              if (contentOffset.y <= 2) jumpAfterSend.current = false;
              setAtLatest(nearLatest);
            }}
            scrollEventThrottle={32}
            renderItem={renderMessage}
            showsVerticalScrollIndicator={false}
          />
          {!atLatest && newestFirst.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                newWhileScrolled
                  ? `${i18n.t('chat.jumpToLatest')}, ${i18n.t('chat.inbox.unread', { count: newWhileScrolled })}`
                  : i18n.t('chat.jumpToLatest')
              }
              onPress={jumpToLatest}
              style={styles.jumpToLatest}
            >
              <AppIcon icon={ArrowDown01Icon} size={22} color={colors.secondary} />
              {newWhileScrolled > 0 && (
                <View style={styles.jumpBadge}>
                  <Text style={styles.jumpBadgeText}>
                    {newWhileScrolled > 99 ? '99+' : newWhileScrolled}
                  </Text>
                </View>
              )}
            </Pressable>
          )}
        </View>

        {messagesBlocked && (
          <Text style={styles.blockedNotice}>{i18n.t('contactBlock.messagesBlocked')}</Text>
        )}
        {!readOnly && (
          <View style={styles.composer}>
            <TextInput
              accessibilityLabel={i18n.t('chat.typeMessage')}
              editable={Boolean(session && messages && !messagesBlocked)}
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
  timeline: { flex: 1, minHeight: 0 },
  messageViewport: { flex: 1, minHeight: 0 },
  jumpToLatest: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.md,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    boxShadow: elevation.raised,
  },
  jumpBadge: {
    position: 'absolute',
    top: -spacing.xs,
    right: -spacing.xs,
    minWidth: 20,
    minHeight: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.primaryDark,
  },
  jumpBadgeText: { ...typography.caption, fontWeight: '700', color: colors.surface },
  messageList: {
    flexGrow: 1,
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
  dateSeparator: {
    alignSelf: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.secondaryLight,
  },
  dateLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.secondary,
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
  messageMetadata: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  messageTime: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 10,
  },
  ownMessageTime: {
    color: 'rgba(255,255,255,0.75)',
  },
  composer: {
    flexShrink: 0,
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
