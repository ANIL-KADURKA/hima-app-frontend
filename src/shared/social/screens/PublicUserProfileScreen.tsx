import { useAppLocale } from '@/shared/i18n';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/shared/components/Button';
import { publicProfileContent as content } from '@/shared/social/content/publicProfile';
import { PublicProfileConnectionActions } from '@/shared/social/components/PublicProfileConnectionActions';
import { PublicProfileDetails } from '@/shared/social/components/PublicProfileDetails';
import { PublicProfileHeader } from '@/shared/social/components/PublicProfileHeader';
import { PublicProfilePrivateNote } from '@/shared/social/components/PublicProfilePrivateNote';
import { PublicProfileSettings } from '@/shared/social/components/PublicProfileSettings';
import { useConfirmFriendRequest } from '@/shared/social/hooks/useConfirmFriendRequest';
import { usePublicUserProfile } from '@/shared/social/hooks/usePublicUserProfile';
import { useOpenFriendChat } from '@/shared/social/hooks/useOpenFriendChat';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { colors, spacing, typography } from '@/shared/theme';

type PublicUserProfileScreenProps = {
  userId: string;
};

export function PublicUserProfileScreen({ userId }: PublicUserProfileScreenProps) {
  useAppLocale();
  const router = useRouter();
  const openChat = useOpenFriendChat();
  const confirmRequest = useConfirmFriendRequest();
  const profileState = usePublicUserProfile(userId);
  const {
    profileQuery,
    followingQuery,
    noteQuery,
    noteMutation,
    requestMutation,
    followMutation,
    isFriend,
    isFollowing,
    outgoingRequest,
    incomingRequest,
    statusQueryFailed,
    statusQueryPending,
    retryStatusQueries,
  } = profileState;
  const profile = profileQuery.data;

  if (!userId) return <ErrorState message={content.loadFailed} />;

  if (profileQuery.isPending) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (profileQuery.isError || !profile) {
    return <ErrorState message={content.loadFailed} onRetry={() => void profileQuery.refetch()} />;
  }

  const name = getUserDisplayName(profile);

  function startChat() {
    openChat.mutate({ userId, name });
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.safeArea}>
      <PublicProfileHeader
        name={name}
        isFollowing={isFollowing}
        followDisabled={
          followingQuery.isPending || followingQuery.isError || followMutation.isPending
        }
        onBack={() => router.back()}
        onToggleFollow={() => followMutation.mutate(isFollowing)}
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <PublicProfileDetails profile={profile} name={name} />
        <View style={styles.profileInteractions}>
          <PublicProfilePrivateNote
            note={noteQuery.data}
            isLoading={noteQuery.isPending}
            hasLoadError={noteQuery.isError}
            isSaving={noteMutation.isPending}
            hasSaveError={noteMutation.isError}
            onSave={(note, onSuccess) => noteMutation.mutate(note, { onSuccess })}
          />
          <PublicProfileConnectionActions
            isFriend={isFriend}
            incomingRequest={incomingRequest}
            outgoingRequest={outgoingRequest}
            isLoading={statusQueryPending}
            hasLoadError={statusQueryFailed}
            isRequestPending={requestMutation.isPending || openChat.isPending}
            hasRequestError={requestMutation.isError}
            hasFollowError={followMutation.isError}
            onRetry={retryStatusQueries}
            onStartChat={startChat}
            onSendRequest={() =>
              confirmRequest(name, () =>
                requestMutation.mutate({ action: 'send', targetUserId: userId }),
              )
            }
            onAcceptRequest={(requestId) => requestMutation.mutate({ action: 'accept', requestId })}
            onDeclineRequest={(requestId) =>
              requestMutation.mutate({ action: 'reject', requestId })
            }
            onCancelRequest={(requestId) => requestMutation.mutate({ action: 'cancel', requestId })}
          />
          <PublicProfileSettings userId={userId} name={name} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  useAppLocale();
  return (
    <SafeAreaView style={styles.errorScreen}>
      <Text accessibilityRole="alert" style={styles.errorText}>
        {message}
      </Text>
      {onRetry ? <Button label={content.retry} onPress={onRetry} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  errorScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing['2xl'],
    backgroundColor: colors.background,
  },
  errorText: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing['2xl'],
  },
  profileInteractions: {
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
});
