import { StyleSheet, Text, View } from 'react-native';

import { clientProfileContent } from '@/client/content/profile';
import type { ClientProfile } from '@/client/profile/profileStorage';
import { colors, radius, spacing, typography } from '@/shared/theme';

type ReadOnlyProfileFieldsProps = {
  profile: ClientProfile;
};

export function ReadOnlyProfileFields({ profile }: ReadOnlyProfileFieldsProps) {
  const content = clientProfileContent.profile;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <ProfileField label={content.gender} value={profile.gender} />
        <View style={styles.verticalDivider} />
        <ProfileField label={content.preferredLanguage} value={profile.preferredLanguage} />
      </View>
      <View style={styles.horizontalDivider} />
      <ProfileField label={content.age} value={profile.age === null ? null : String(profile.age)} />
    </View>
  );
}

function ProfileField({ label, value }: { label: string; value: string | null }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || clientProfileContent.profile.notProvided}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  field: { flex: 1, gap: spacing.xs },
  label: { ...typography.caption, color: colors.textSecondary },
  value: { ...typography.body, color: colors.text, fontWeight: '500' },
  verticalDivider: {
    width: 1,
    height: 38,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  horizontalDivider: { height: 1, backgroundColor: colors.border },
});
