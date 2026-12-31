import { useAppLocale } from '@/shared/i18n';
import FavouriteIcon from '@hugeicons/core-free-icons/FavouriteIcon';
import { AppIcon } from '@/shared/components/AppIcon';
import { Pressable, StyleSheet } from 'react-native';

import { publicProfileContent } from '@/shared/social/content/publicProfile';
import { AppHeader } from '@/shared/components/AppHeader';
import { colors, radius } from '@/shared/theme';

type PublicProfileHeaderProps = {
  name: string;
  isFollowing: boolean;
  followDisabled: boolean;
  onBack: () => void;
  onToggleFollow: () => void;
};

export function PublicProfileHeader({
  name,
  isFollowing,
  followDisabled,
  onBack,
  onToggleFollow,
}: PublicProfileHeaderProps) {
  useAppLocale();
  return (
    <AppHeader
      icon="back"
      title={name}
      variant="primary"
      onBack={onBack}
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isFollowing ? publicProfileContent.unfollow : publicProfileContent.follow
          }
          accessibilityState={{ disabled: followDisabled }}
          disabled={followDisabled}
          onPress={onToggleFollow}
          style={styles.headerButton}
        >
          <HeartIcon filled={isFollowing} />
        </Pressable>
      }
    />
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  useAppLocale();
  return (
    <AppIcon icon={FavouriteIcon} color={colors.surface} fill={filled ? colors.surface : 'none'} />
  );
}

const styles = StyleSheet.create({
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
