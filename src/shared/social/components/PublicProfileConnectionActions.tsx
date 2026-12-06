import { StyleSheet, Text, View } from 'react-native';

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
  onCancelRequest,
}: PublicProfileConnectionActionsProps) {
  const primaryLabel = isFriend
    ? content.startChat
    : incomingRequest
      ? content.acceptRequest
      : outgoingRequest
        ? content.requestSent
        : content.sendRequest;

  function handlePrimaryAction() {
    if (isFriend) {
      onStartChat();
    } else if (incomingRequest) {
      onAcceptRequest(incomingRequest.id);
    } else if (!outgoingRequest) {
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
        disabled={isLoading || hasLoadError || isRequestPending || Boolean(outgoingRequest)}
        isLoading={isRequestPending}
        label={primaryLabel}
        loadingLabel={content.sendRequest}
        onPress={handlePrimaryAction}
        style={styles.primaryAction}
        variant={outgoingRequest ? 'outline' : 'primary'}
      />
      {outgoingRequest ? (
        <Button
          disabled={isRequestPending}
          isLoading={isRequestPending}
          label={content.cancelRequest}
          onPress={() => onCancelRequest(outgoingRequest.id)}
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
