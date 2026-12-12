import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DirectoryUser } from '@/shared/social/api/socialApi';
import { getUserDisplayName, getUserInitials } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function PersonCard({
  user,
  actions,
  status,
  onPress,
  accessibilityLabel,
  avatar,
}: {
  user: DirectoryUser;
  actions?: ReactNode;
  status?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  avatar?: ReactNode;
}) {
  const displayName = getUserDisplayName(user);

  return (
    <View style={styles.card}>
      {avatar ?? (
        <View style={styles.avatar}>
          <Text style={styles.initials}>{getUserInitials(displayName)}</Text>
        </View>
      )}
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
          <Text numberOfLines={1} style={styles.name}>
            {displayName}
          </Text>
          {user.username ? (
            <Text numberOfLines={1} style={styles.username}>
              @{user.username}
            </Text>
          ) : null}
        </Pressable>
      ) : (
        <View style={styles.details}>
          <Text numberOfLines={1} style={styles.name}>
            {displayName}
          </Text>
          {user.username ? (
            <Text numberOfLines={1} style={styles.username}>
              @{user.username}
            </Text>
          ) : null}
        </View>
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
  avatar: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.secondaryLight,
  },
  initials: {
    ...typography.label,
    color: colors.secondary,
  },
  details: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  name: {
    ...typography.label,
    color: colors.text,
  },
  username: {
    ...typography.caption,
    color: colors.textSecondary,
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
