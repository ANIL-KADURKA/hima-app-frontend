import { useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import { PROFILE_AVATARS, type AvatarId } from '@/client/profile/profileStorage';
import { ProfileAvatar } from '@/client/profile/components/ProfileAvatar';
import { clientProfileContent } from '@/client/content/profile';
import { AppChevronIcon } from '@/shared/components/AppChevronIcon';
import { colors, radius, spacing, typography } from '@/shared/theme';

type AvatarCarouselProps = {
  avatarId: AvatarId;
  onChange: (avatarId: AvatarId) => void;
};

export function AvatarCarousel({ avatarId, onChange }: AvatarCarouselProps) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [carouselWidth, setCarouselWidth] = useState(0);
  const selectedIndex = Math.max(
    0,
    PROFILE_AVATARS.findIndex((avatar) => avatar.id === avatarId),
  );
  const itemWidth = carouselWidth || 200;

  const move = (offset: number) => {
    const nextIndex = (selectedIndex + offset + PROFILE_AVATARS.length) % PROFILE_AVATARS.length;
    onChange(PROFILE_AVATARS[nextIndex].id);
    scrollRef.current?.scrollTo({ x: nextIndex * itemWidth, animated: true });
  };

  const onLayout = (event: LayoutChangeEvent) => {
    setCarouselWidth(event.nativeEvent.layout.width);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{clientProfileContent.profile.avatarTitle}</Text>
      <View style={styles.carouselRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={clientProfileContent.profile.previousAvatar}
          onPress={() => move(-1)}
          style={styles.arrowButton}
        >
          <AppChevronIcon color={colors.secondary} direction="left" size={26} />
        </Pressable>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={onLayout}
          onMomentumScrollEnd={(event) => {
            if (carouselWidth === 0) return;
            const index = Math.round(event.nativeEvent.contentOffset.x / carouselWidth);
            onChange(PROFILE_AVATARS[index]?.id ?? PROFILE_AVATARS[0].id);
          }}
          style={styles.carousel}
        >
          {PROFILE_AVATARS.map((avatar, index) => (
            <View key={avatar.id} style={[styles.carouselItem, { width: itemWidth }]}>
              <ProfileAvatar
                avatarId={avatar.id}
                size={112}
                selected={avatar.id === avatarId}
                onPress={() => {
                  onChange(avatar.id);
                  scrollRef.current?.scrollTo({ x: index * itemWidth, animated: true });
                }}
              />
            </View>
          ))}
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={clientProfileContent.profile.nextAvatar}
          onPress={() => move(1)}
          style={styles.arrowButton}
        >
          <AppChevronIcon color={colors.secondary} size={26} />
        </Pressable>
      </View>
      <Text style={styles.hint}>{clientProfileContent.profile.avatarHint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1,
  },
  title: { ...typography.label, color: colors.text },
  carouselRow: { width: '100%', flexDirection: 'row', alignItems: 'center' },
  carousel: { flex: 1 },
  carouselItem: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm },
  arrowButton: { width: 28, alignItems: 'center', justifyContent: 'center' },
  hint: { ...typography.caption, color: colors.textMuted },
});
