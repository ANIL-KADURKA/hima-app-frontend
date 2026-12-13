import { Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { PersonCard, socialPersonActionStyles } from '@/shared/social/components/PersonCard';
import { discoveryContent as content } from '@/shared/social/content/discovery';
import type { DirectoryRole, DirectoryUser } from '@/shared/social/api/socialApi';
import type { DiscoveryFilter } from '@/shared/social/utils/discovery';

type DiscoveryPersonCardProps = {
  user: DirectoryUser;
  role: DirectoryRole;
  activeFilter: DiscoveryFilter;
  isFollowing: boolean;
  isFriend: boolean;
  requestSent: boolean;
  followDisabled: boolean;
  requestDisabled: boolean;
  onToggleFollow: () => void;
  onAddFriend: () => void;
};

export function DiscoveryPersonCard({
  user,
  role,
  activeFilter,
  isFollowing,
  isFriend,
  requestSent,
  followDisabled,
  requestDisabled,
  onToggleFollow,
  onAddFriend,
}: DiscoveryPersonCardProps) {
  const router = useRouter();
  const routeRole = role === 'creators' ? 'client' : 'creator';
  const connectionLabel = isFriend
    ? content.alreadyFriends
    : requestSent
      ? content.requestSent
      : content.addFriend;
  const isDisabledConnection = isFriend || requestSent || requestDisabled;

  return (
    <PersonCard
      user={user}
      onPress={() =>
        router.push(
          activeFilter === 'chats'
            ? APP_ROUTES.chat(routeRole, user.id)
            : APP_ROUTES.publicProfile(routeRole, user.id),
        )
      }
      actions={
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${isFollowing ? content.following : content.follow} ${user.fullName ?? user.username ?? ''}`}
            accessibilityState={{ disabled: followDisabled }}
            disabled={followDisabled}
            onPress={onToggleFollow}
            style={[
              socialPersonActionStyles.button,
              isFollowing && socialPersonActionStyles.secondaryButton,
            ]}
          >
            <Text
              style={[
                socialPersonActionStyles.buttonLabel,
                isFollowing && socialPersonActionStyles.secondaryLabel,
              ]}
            >
              {isFollowing ? content.following : content.follow}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${connectionLabel} ${user.fullName ?? user.username ?? ''}`}
            accessibilityState={{ disabled: isDisabledConnection }}
            disabled={isDisabledConnection}
            onPress={onAddFriend}
            style={[
              socialPersonActionStyles.button,
              isDisabledConnection && socialPersonActionStyles.secondaryButton,
            ]}
          >
            <Text
              style={[
                socialPersonActionStyles.buttonLabel,
                isDisabledConnection && socialPersonActionStyles.secondaryLabel,
              ]}
            >
              {connectionLabel}
            </Text>
          </Pressable>
        </>
      }
    />
  );
}
