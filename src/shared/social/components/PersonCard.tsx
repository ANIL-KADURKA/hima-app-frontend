import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DirectoryUser } from '@/shared/social/api/socialApi';
import { ContactPortrait } from '@/shared/social/components/ContactPortrait';
import { getContactDisplayName } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function PersonCard({
  user,
  actions,
  status,
  onPress,
  accessibilityLabel,
}: {
  user: DirectoryUser;
  actions?: ReactNode;
  status?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const displayName = getContactDisplayName(user);
  const identity = (
    <>
      <ContactPortrait user={user} compact />
      <Text numberOfLines={1} style={styles.name}>
        {displayName}
      </Text>
    </>
  );

  return (
    <View style={styles.card}>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            accessibilityLabel
              ? `${accessibilityLabel}, ${displayName}`
              : `View profile of ${displayName}`
          }
          onPress={onPress}
          style={styles.details}
        >
          {identity}
        </Pressable>
      ) : (
        <View style={styles.details}>{identity}</View>
      )}
      {status ? <Text style={styles.status}>{status}</Text> : null}
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}

export const socialPersonActionStyles = StyleSheet.create({
  button: {
    minHeight: 40,
    minWidth: 76,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
  },
  buttonLabel: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryLabel: {
    color: colors.textSecondary,
  },
});

const styles = StyleSheet.create({
  card: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  details: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  name: {
    ...typography.label,
    flex: 1,
    color: colors.text,
  },
  status: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
