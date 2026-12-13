import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Button } from '@/shared/components/Button';
import { Screen } from '@/shared/components/Screen';
import { ProfileGlyph } from '@/shared/profile/components/ProfileGlyph';
import {
  profileHomeContent as content,
  settings,
  shortcuts,
} from '@/shared/profile/content/profileHome';
import type { ProfileAction, Shortcut } from '@/shared/profile/content/profileHome';
import { useProfilePreferences } from '@/shared/profile/hooks/useProfilePreferences';
import { colors, radius, spacing, typography } from '@/shared/theme';

function ShortcutTile({ shortcut, onPress }: { shortcut: Shortcut; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={shortcut.title}
      onPress={onPress}
      style={styles.shortcut}
    >
      <View style={[styles.shortcutIcon, { backgroundColor: shortcut.backgroundColor }]}>
        <ProfileGlyph name={shortcut.icon} color={shortcut.color} size={21} />
      </View>
      <Text numberOfLines={1} style={styles.shortcutLabel}>
        {shortcut.title}
      </Text>
    </Pressable>
  );
}

function SettingIcon({ name }: { name: ProfileAction['icon'] }) {
  const colorsByIcon: Record<ProfileAction['icon'], { icon: string; background: string }> = {
    terms: { icon: '#D98900', background: '#FFF3C7' },
    refund: { icon: '#08A879', background: '#E8FBF5' },
    community: { icon: '#0875D1', background: '#EAF4FF' },
    warning: { icon: '#F36B00', background: '#FFF1E4' },
    block: { icon: '#F04457', background: '#FFF0F2' },
    notifications: { icon: '#F00087', background: '#FFF0F7' },
  };
  const palette = colorsByIcon[name];

  return (
    <View style={[styles.settingIcon, { backgroundColor: palette.background }]}>
      <ProfileGlyph name={name} color={palette.icon} size={20} />
    </View>
  );
}

function SettingRow({ item, onPress }: { item: ProfileAction; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.settingRow}>
      <SettingIcon name={item.icon} />
      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{item.title}</Text>
        <Text numberOfLines={1} style={styles.settingSubtitle}>
          {item.subtitle}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export function ProfileHomeScreen({ onManageProfile }: { onManageProfile?: () => void }) {
  const { preferencesQuery, dndMutation, dndSaveError, dndEnabled, toggleDnd } =
    useProfilePreferences();
  const showUnavailable = (title: string) => Alert.alert(title, content.unavailable);

  return (
    <Screen
      backgroundColor={colors.background}
      variant="full"
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.intro}>
        <View style={styles.header}>
          <View style={styles.profileIcon}>
            <ProfileGlyph name="person" color={colors.surface} size={22} />
          </View>
          {onManageProfile ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={content.manageProfile}
              onPress={onManageProfile}
              style={styles.headerText}
            >
              <Text accessibilityRole="header" style={styles.title}>
                {content.title}
              </Text>
              <Text style={styles.subtitle}>{content.subtitle}</Text>
            </Pressable>
          ) : (
            <View style={styles.headerText}>
              <Text accessibilityRole="header" style={styles.title}>
                {content.title}
              </Text>
              <Text style={styles.subtitle}>{content.subtitle}</Text>
            </View>
          )}
        </View>

        <View style={styles.shortcutsCard}>
          {shortcuts.map((shortcut) => (
            <ShortcutTile
              key={shortcut.icon}
              shortcut={shortcut}
              onPress={() => showUnavailable(shortcut.title)}
            />
          ))}
        </View>
      </View>

      <View style={styles.settingsSection}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {content.settingsTitle}
        </Text>
        <View style={styles.settingsCard}>
          {settings.slice(0, 5).map((item, index) => (
            <View key={item.icon}>
              {index > 0 ? <View style={styles.separator} /> : null}
              <SettingRow item={item} onPress={() => showUnavailable(item.title)} />
            </View>
          ))}
          <View style={styles.separator} />
          <View style={styles.dndRow}>
            <SettingIcon name="notifications" />
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>{content.dnd}</Text>
              <Text numberOfLines={1} style={styles.settingSubtitle}>
                {content.dndDescription}
              </Text>
            </View>
            <Switch
              accessibilityLabel={content.dnd}
              disabled={
                preferencesQuery.isPending || preferencesQuery.isError || dndMutation.isPending
              }
              onValueChange={toggleDnd}
              trackColor={{ false: '#D8D8DE', true: colors.primary }}
              thumbColor={colors.surface}
              value={dndEnabled}
            />
          </View>
          {preferencesQuery.isError || dndSaveError ? (
            <View style={styles.preferenceError}>
              <Text accessibilityRole="alert" style={styles.errorText}>
                {preferencesQuery.isError ? content.loadFailed : content.saveFailed}
              </Text>
              {preferencesQuery.isError ? (
                <Button
                  label={content.retry}
                  onPress={() => preferencesQuery.refetch()}
                  variant="outline"
                  style={styles.retryButton}
                />
              ) : null}
            </View>
          ) : null}
          <View style={styles.separator} />
          <SettingRow item={settings[5]} onPress={() => showUnavailable(settings[5].title)} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    paddingBottom: spacing.lg,
  },
  intro: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
  },
  header: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  profileIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  headerText: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    ...typography.heading,
    fontSize: 18,
    lineHeight: 23,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
  },
  shortcutsCard: {
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: colors.primary,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  shortcut: {
    flex: 1,
    minWidth: 0,
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  shortcutIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  shortcutLabel: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '600',
    color: colors.text,
  },
  settingsSection: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  sectionTitle: {
    ...typography.label,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.md,
  },
  settingsCard: {
    overflow: 'hidden',
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  settingRow: {
    minHeight: 57,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  settingIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  settingText: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 2,
  },
  settingTitle: {
    ...typography.label,
    fontSize: 12,
    color: colors.text,
  },
  settingSubtitle: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textSecondary,
  },
  chevron: {
    color: '#C6C6CD',
    fontSize: 23,
    lineHeight: 25,
    marginLeft: spacing.xs,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing.md + 36 + spacing.md,
    backgroundColor: colors.border,
  },
  dndRow: {
    minHeight: 57,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
  },
  preferenceError: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
  },
  retryButton: {
    minHeight: 40,
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    paddingVertical: spacing.xs,
  },
});
