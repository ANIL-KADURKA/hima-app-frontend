import { useAppLocale } from '@/shared/i18n';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { PublicUserProfile } from '@/shared/social/api/socialApi';
import { publicProfileContent } from '@/shared/social/content/publicProfile';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

export function PublicProfileDetails({
  profile,
  name,
}: {
  profile: PublicUserProfile;
  name: string;
}) {
  useAppLocale();
  return (
    <>
      <View style={styles.hero}>
        <DirectoryPortrait user={profile} size={140} />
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
  useAppLocale();
  return (
    <View style={styles.infoCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function ProfileTags({ values, emptyLabel }: { values: string[]; emptyLabel: string }) {
  useAppLocale();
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
    boxShadow: elevation.raised,
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius['2xl'],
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
