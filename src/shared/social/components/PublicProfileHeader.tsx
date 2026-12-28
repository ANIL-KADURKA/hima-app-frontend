import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { publicProfileContent } from '@/shared/social/content/publicProfile';
import { AppHeader } from '@/shared/components/AppHeader';
import { colors } from '@/shared/theme';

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
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path
        d="M20.8 8.7c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z"
        stroke={colors.surface}
        strokeWidth={1.8}
        fill={filled ? colors.surface : 'none'}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
