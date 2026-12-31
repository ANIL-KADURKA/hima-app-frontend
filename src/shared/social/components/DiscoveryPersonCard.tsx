import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { i18n, useAppLocale } from '@/shared/i18n';
import type { DirectoryRole, DirectoryUser } from '@/shared/social/api/socialApi';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

type DiscoveryPersonCardProps = {
  user: DirectoryUser;
  role: DirectoryRole;
  isFriend: boolean;
  actionLabel: string;
  disabled: boolean;
  onAction: () => void;
};

export function DiscoveryPersonCard({
  user,
  role,
  isFriend,
  actionLabel,
  disabled,
  onAction,
}: DiscoveryPersonCardProps) {
  useAppLocale();
  const router = useRouter();
  const routeRole = role === 'creators' ? 'client' : 'creator';
  const name = getUserDisplayName(user);
  const openProfile = () => router.push(APP_ROUTES.publicProfile(routeRole, user.id));

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={i18n.t('social.home.viewProfile', { name })}
        onPress={openProfile}
        style={({ pressed }) => [styles.identity, pressed && styles.identityPressed]}
      >
        <DirectoryPortrait user={user} />
        <Text numberOfLines={2} style={styles.name}>
          {name}
        </Text>
      </Pressable>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}, ${name}`}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={onAction}
          style={({ pressed }) => [
            styles.action,
            isFriend && styles.chatAction,
            disabled && styles.disabled,
            pressed && styles.actionPressed,
          ]}
        >
          {isFriend ? <CallGlyph name="chat" size={16} color={colors.surface} /> : null}
          <Text style={[styles.actionText, isFriend && styles.chatText]}>{actionLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    maxWidth: '49%',
    borderRadius: radius.xl,
    boxShadow: elevation.raised,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  identity: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  identityPressed: { opacity: 0.75 },
  name: {
    ...typography.label,
    color: colors.text,
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    lineHeight: 18,
  },
  actions: { marginTop: 'auto' },
  action: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.full,
    boxShadow: elevation.low,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.primaryLight,
  },
  chatAction: { backgroundColor: colors.secondary },
  disabled: { backgroundColor: colors.background, boxShadow: 'none' },
  actionPressed: { transform: [{ scale: 0.98 }], boxShadow: 'none' },
  actionText: {
    ...typography.label,
    color: colors.secondary,
    textAlign: 'center',
  },
  chatText: { color: colors.surface },
});
