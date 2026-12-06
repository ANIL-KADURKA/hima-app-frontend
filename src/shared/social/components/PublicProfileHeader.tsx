import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { publicProfileContent } from '@/shared/social/content/publicProfile';
import { colors, spacing, typography } from '@/shared/theme';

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
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={publicProfileContent.back}
        onPress={onBack}
        style={styles.headerButton}
      >
        <BackIcon />
      </Pressable>
      <Text numberOfLines={1} style={styles.headerName}>
        {name}
      </Text>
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
    </View>
  );
}

function BackIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path
        d="m15 18-6-6 6-6M9 12h12"
        stroke={colors.surface}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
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
  header: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primary,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerName: {
    ...typography.label,
    flex: 1,
    color: colors.surface,
    fontSize: 17,
    textAlign: 'center',
  },
});
