import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PROFILE_AVATARS, type AvatarId } from '@/client/profile/profileStorage';
import { clientProfileContent } from '@/client/content/profile';
import { colors, radius } from '@/shared/theme';

type ProfileAvatarProps = {
  avatarId: AvatarId;
  size: number;
  selected?: boolean;
  onPress?: () => void;
};

export function ProfileAvatar({ avatarId, size, selected = false, onPress }: ProfileAvatarProps) {
  const avatar = PROFILE_AVATARS.find((item) => item.id === avatarId) ?? PROFILE_AVATARS[0];
  const portrait = (
    <View
      style={[
        styles.portrait,
        {
          width: size,
          height: size,
          borderRadius: radius.full,
          backgroundColor: avatar.backgroundColor,
        },
        selected && styles.selected,
      ]}
    >
      <Text style={{ fontSize: size * 0.58 }}>{avatar.emoji}</Text>
      {selected && (
        <View style={styles.checkmark}>
          <Text style={styles.checkmarkText}>✓</Text>
        </View>
      )}
    </View>
  );

  if (!onPress) return portrait;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={clientProfileContent.profile.chooseAvatar(
        PROFILE_AVATARS.indexOf(avatar) + 1,
      )}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.pressable}
    >
      {portrait}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { alignItems: 'center', justifyContent: 'center' },
  portrait: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  selected: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  checkmark: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 25,
    height: 25,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  checkmarkText: { color: colors.textOnPrimary, fontSize: 14, fontWeight: '700' },
});
