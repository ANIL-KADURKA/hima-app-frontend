import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import type { PublicUserProfile } from '@/shared/social/api/socialApi';
import { publicProfileContent } from '@/shared/social/content/publicProfile';
import { getUserInitials } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function PublicProfileDetails({
  profile,
  name,
}: {
  profile: PublicUserProfile;
  name: string;
}) {
  return (
    <>
      <View style={styles.hero}>
        {profile.photoUrl ? (
          <Image source={{ uri: profile.photoUrl }} resizeMode="cover" style={styles.heroImage} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarInitials}>{getUserInitials(name)}</Text>
          </View>
        )}
        <View style={styles.heroShade} />
        <Text numberOfLines={1} style={styles.heroName}>
          {name}
        </Text>
      </View>

      <View style={styles.profileContent}>
        <InfoCard title={publicProfileContent.languages}>
          <ProfileTags values={profile.languages} emptyLabel={publicProfileContent.noLanguages} />
        </InfoCard>

        <InfoCard title={publicProfileContent.interests}>
          <ProfileTags values={profile.interests} emptyLabel={publicProfileContent.noInterests} />
        </InfoCard>

        <InfoCard title={publicProfileContent.about}>
          <Text style={styles.bodyText}>{profile.bio?.trim() || publicProfileContent.noBio}</Text>
        </InfoCard>
      </View>
    </>
  );
}

function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function ProfileTags({ values, emptyLabel }: { values: string[]; emptyLabel: string }) {
  if (values.length === 0) {
    return <Text style={styles.mutedText}>{emptyLabel}</Text>;
  }
  return (
    <View style={styles.tags}>
      {values.map((value) => (
        <View key={value} style={styles.tag}>
          <Text style={styles.tagLabel}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 205,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#F6DCE8',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: '#F9BCD7',
  },
  avatarInitials: {
    ...typography.heading,
    color: colors.primaryDark,
    fontSize: 42,
  },
  heroShade: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
  },
  heroName: {
    ...typography.heading,
    position: 'absolute',
    left: spacing.lg,
    bottom: spacing.md,
    color: colors.surface,
    fontSize: 24,
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  profileContent: {
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  infoCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    elevation: 1,
  },
  cardTitle: {
    ...typography.label,
    color: colors.text,
    fontSize: 15,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSecondary,
  },
  tagLabel: {
    ...typography.caption,
    color: colors.text,
  },
  mutedText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  bodyText: {
    ...typography.body,
    color: colors.text,
    lineHeight: 22,
  },
});
