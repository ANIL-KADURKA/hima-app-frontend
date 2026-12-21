import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { i18n } from '@/shared/i18n';
import type { DirectoryRole, DirectoryUser } from '@/shared/social/api/socialApi';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { PersonCard, socialPersonActionStyles } from '@/shared/social/components/PersonCard';
import { discoveryContent as content } from '@/shared/social/content/discovery';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

type DiscoveryPersonCardProps = {
  user: DirectoryUser;
  role: DirectoryRole;
  chatMode: boolean;
  isFriend: boolean;
  requestSent: boolean;
  requestDisabled: boolean;
  onAddFriend: () => void;
};

export function DiscoveryPersonCard({
  user,
  role,
  chatMode,
  isFriend,
  requestSent,
  requestDisabled,
  onAddFriend,
}: DiscoveryPersonCardProps) {
  const router = useRouter();
  const routeRole = role === 'creators' ? 'client' : 'creator';
  const name = getUserDisplayName(user);
  const openChat = () => router.push(APP_ROUTES.chat(routeRole, user.id));
  const openProfile = () => router.push(APP_ROUTES.publicProfile(routeRole, user.id));

  if (chatMode) {
    return (
      <PersonCard
        user={user}
        avatar={<DirectoryPortrait user={user} compact />}
        onPress={openChat}
        accessibilityLabel={i18n.t('chat.openConversation')}
        actions={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${i18n.t('chat.openConversation')}, ${name}`}
            onPress={openChat}
            style={socialPersonActionStyles.iconButton}
          >
            <CallGlyph name="chat" />
          </Pressable>
        }
      />
    );
  }

  const actionLabel = isFriend
    ? content.chat
    : requestSent
      ? content.requestSent
      : content.addFriend;
  const disabled = !isFriend && (requestSent || requestDisabled);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={i18n.t('social.home.viewProfile', { name })}
        onPress={openProfile}
        style={styles.identity}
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
          onPress={isFriend ? openChat : onAddFriend}
          style={[styles.action, isFriend && styles.chatAction, disabled && styles.disabled]}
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
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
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
    borderRadius: radius.md,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.primaryLight,
  },
  chatAction: { backgroundColor: colors.secondary },
  disabled: { backgroundColor: colors.background },
  actionText: {
    ...typography.label,
    color: colors.secondary,
    textAlign: 'center',
  },
  chatText: { color: colors.surface },
});
