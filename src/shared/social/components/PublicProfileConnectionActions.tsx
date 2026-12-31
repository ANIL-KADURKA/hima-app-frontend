import { StyleSheet, Text, View } from 'react-native';

import { i18n, useAppLocale } from '@/shared/i18n';
import { Button } from '@/shared/components/Button';
import type { FriendRequest } from '@/shared/social/api/socialApi';
import { publicProfileContent as content } from '@/shared/social/content/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

type PublicProfileConnectionActionsProps = {
  isFriend: boolean;
  incomingRequest?: FriendRequest;
  outgoingRequest?: FriendRequest;
  isLoading: boolean;
  hasLoadError: boolean;
  isRequestPending: boolean;
  hasRequestError: boolean;
  hasFollowError: boolean;
  onRetry: () => void;
  onStartChat: () => void;
  onSendRequest: () => void;
  onAcceptRequest: (requestId: string) => void;
  onDeclineRequest: (requestId: string) => void;
  onCancelRequest: (requestId: string) => void;
};

export function PublicProfileConnectionActions({
  isFriend,
  incomingRequest,
  outgoingRequest,
  isLoading,
  hasLoadError,
  isRequestPending,
  hasRequestError,
  hasFollowError,
  onRetry,
  onStartChat,
  onSendRequest,
  onAcceptRequest,
  onDeclineRequest,
  onCancelRequest,
}: PublicProfileConnectionActionsProps) {
  useAppLocale();
  const primaryLabel = isFriend
    ? i18n.t('calls.chat')
    : incomingRequest
      ? i18n.t('social.friends.accept')
      : outgoingRequest
        ? i18n.t('social.request.withdraw')
        : i18n.t('social.request.send');

  function handlePrimaryAction() {
    if (isFriend) {
      onStartChat();
    } else if (incomingRequest) {
      onAcceptRequest(incomingRequest.id);
    } else if (outgoingRequest) {
      onCancelRequest(outgoingRequest.id);
    } else {
      onSendRequest();
    }
  }

  return (
    <View style={styles.container}>
      {hasLoadError ? (
        <View style={styles.statusError}>
          <Text accessibilityRole="alert" style={styles.inlineError}>
            {content.statusLoadFailed}
          </Text>
          <Button label={content.retry} onPress={onRetry} variant="outline" />
        </View>
      ) : null}
      {hasRequestError ? (
        <Text accessibilityRole="alert" style={styles.inlineError}>
          {content.requestFailed}
        </Text>
      ) : null}
      {hasFollowError ? (
        <Text accessibilityRole="alert" style={styles.inlineError}>
          {content.followFailed}
        </Text>
      ) : null}

      <Button
        disabled={isLoading || hasLoadError || isRequestPending}
        isLoading={isRequestPending}
        label={primaryLabel}
        onPress={handlePrimaryAction}
        style={styles.primaryAction}
        variant={outgoingRequest ? 'outline' : 'primary'}
      />
      {!isFriend && incomingRequest ? (
        <Button
          disabled={isLoading || hasLoadError || isRequestPending}
          label={i18n.t('social.friends.reject')}
          onPress={() => onDeclineRequest(incomingRequest.id)}
          style={styles.secondaryAction}
          variant="outline"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  statusError: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  inlineError: {
    ...typography.caption,
    color: colors.error,
  },
  primaryAction: {
    minHeight: 54,
    borderRadius: radius.lg,
  },
  secondaryAction: {
    minHeight: 52,
    borderRadius: radius.lg,
    borderColor: colors.primary,
  },
});
