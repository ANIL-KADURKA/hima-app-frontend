import { i18n, useAppLocale } from '@/shared/i18n';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type PressableProps } from 'react-native';

import type { DirectoryUser } from '@/shared/social/api/socialApi';
import { ContactPortrait } from '@/shared/social/components/ContactPortrait';
import { getContactDisplayName } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

export function PersonCard({
  user,
  actions,
  status,
  preview,
  onPress,
  onLongPress,
  accessibilityLabel,
  previewed = false,
}: {
  user: DirectoryUser;
  actions?: ReactNode;
  status?: string;
  preview?: ReactNode;
  onPress?: () => void;
  onLongPress?: PressableProps['onLongPress'];
  accessibilityLabel?: string;
  previewed?: boolean;
}) {
  useAppLocale();
  const displayName = getContactDisplayName(user);
  const identityLabel = accessibilityLabel
    ? `${accessibilityLabel}, ${displayName}`
    : i18n.t('social.home.viewProfile', { name: displayName });
  const identity = (
    <>
      <ContactPortrait user={user} compact />
      <View style={styles.identityCopy}>
        <Text numberOfLines={1} style={styles.name}>
          {displayName}
        </Text>
        {preview}
      </View>
    </>
  );

  if (onPress && !actions && !status) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={identityLabel}
        accessibilityElementsHidden={previewed}
        importantForAccessibility={previewed ? 'no-hide-descendants' : 'auto'}
        onPress={onPress}
        onLongPress={onLongPress}
        style={[styles.card, previewed && styles.previewedCard]}
      >
        {identity}
      </Pressable>
    );
  }

  return (
    <View
      accessibilityElementsHidden={previewed}
      importantForAccessibility={previewed ? 'no-hide-descendants' : 'auto'}
      style={[styles.card, previewed && styles.previewedCard]}
    >
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={identityLabel}
          onPress={onPress}
          onLongPress={onLongPress}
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
    boxShadow: elevation.raised,
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
  },
  previewedCard: { opacity: 0 },
  details: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  identityCopy: { flex: 1, minWidth: 0, gap: spacing.xs },
  name: {
    ...typography.label,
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
