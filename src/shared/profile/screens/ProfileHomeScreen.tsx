import { i18n, useAppLocale } from '@/shared/i18n';
import type { ReactNode } from 'react';
import { useRouter } from 'expo-router';

import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { useAppAlert } from '@/shared/AlertProvider';
import { Button } from '@/shared/components/Button';
import { AppChevronIcon } from '@/shared/components/AppChevronIcon';
import { Screen } from '@/shared/components/Screen';
import { ProfileGlyph } from '@/shared/profile/components/ProfileGlyph';
import {
  profileHomeContent as content,
  settings,
  shortcuts,
} from '@/shared/profile/content/profileHome';
import type { ProfileAction, Shortcut } from '@/shared/profile/content/profileHome';
import { useProfilePreferences } from '@/shared/profile/hooks/useProfilePreferences';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

function ShortcutTile({ shortcut, onPress }: { shortcut: Shortcut; onPress: () => void }) {
  useAppLocale();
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
      <Text numberOfLines={2} style={styles.shortcutLabel}>
        {shortcut.title}
      </Text>
    </Pressable>
  );
}

function SettingIcon({ name }: { name: ProfileAction['icon'] }) {
  useAppLocale();
  const colorsByIcon: Record<ProfileAction['icon'], { icon: string; background: string }> = {
    support: { icon: '#1659A1', background: '#EAF4FF' },
    terms: { icon: '#D98900', background: '#FFF3C7' },
    language: { icon: '#5D45C7', background: '#F0EDFF' },
    account: { icon: '#D84055', background: '#FFF0F2' },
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
  useAppLocale();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.settingRow}>
      <SettingIcon name={item.icon} />
      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{item.title}</Text>
        <Text numberOfLines={1} style={styles.settingSubtitle}>
          {item.subtitle}
        </Text>
      </View>
      <AppChevronIcon color={colors.textMuted} />
    </Pressable>
  );
}

export function ProfileHomeScreen({
  avatar,
  username,
  onManageProfile,
  onManageInterests,
  onManageAppLanguage,
  onManageAccount,
}: {
  avatar?: ReactNode;
  username?: string | null;
  onManageProfile?: () => void;
  onManageInterests?: () => void;
  onManageAppLanguage?: () => void;
  onManageAccount?: () => void;
}) {
  useAppLocale();
  const router = useRouter();
  const showAlert = useAppAlert();
  const { user, preferencesQuery, dndMutation, dndSaveError, dndEnabled, toggleDnd } =
    useProfilePreferences();
  const accountContact = user?.email?.trim() || user?.phone_number?.trim();
  const accountName = user?.full_name?.trim() || accountContact || content.title;
  const showUnavailable = (title: string) => showAlert(title, content.unavailable);

  return (
    <Screen
      backgroundColor={colors.surface}
      variant="full"
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.intro}>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={styles.title}
        >
          {content.title}
        </Text>
        <View style={styles.header}>
          {avatar ?? (
            <View style={styles.profileIcon}>
              <ProfileGlyph name="person" color={colors.surface} size={30} />
            </View>
          )}
          <View style={styles.headerText}>
            <Text numberOfLines={2} style={styles.accountName}>
              {accountName}
            </Text>
            {username ? (
              <Text numberOfLines={1} style={styles.subtitle}>
                @{username}
              </Text>
            ) : null}
            {accountContact && accountContact !== accountName ? (
              <Text numberOfLines={1} style={styles.subtitle}>
                {accountContact}
              </Text>
            ) : null}
          </View>
          {onManageProfile ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={content.manageProfile}
              onPress={onManageProfile}
              style={styles.editButton}
            >
              <Text style={styles.editLabel}>{content.editProfile}</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.shortcutsCard}>
          {shortcuts.map((shortcut) => (
            <ShortcutTile
              key={shortcut.icon}
              shortcut={shortcut}
              onPress={() => {
                if (shortcut.route) router.push(shortcut.route);
                else showUnavailable(shortcut.title);
              }}
            />
          ))}
        </View>
        {onManageInterests ? (
          <Pressable
            accessibilityRole="button"
            onPress={onManageInterests}
            style={styles.interestsButton}
          >
            <View style={styles.interestsCopy}>
              <Text style={styles.interestsTitle}>
                {i18n.t('ui.profile.home.screen.my.interests')}
              </Text>
              <Text style={styles.interestsSubtitle}>
                {i18n.t('ui.profile.home.screen.choose.what.you.want.to.see.on.home')}
              </Text>
            </View>
            <AppChevronIcon color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.settingsSection}>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={styles.sectionTitle}
        >
          {content.settingsTitle}
        </Text>
        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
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
          {onManageAppLanguage ? (
            <>
              <View style={styles.separator} />
              <SettingRow
                item={{
                  title: content.appLanguage,
                  subtitle: content.appLanguageDescription,
                  icon: 'language',
                }}
                onPress={onManageAppLanguage}
              />
            </>
          ) : null}
          {settings.map((item) => (
            <View key={item.icon}>
              <View style={styles.separator} />
              <SettingRow
                item={item}
                onPress={() => {
                  if (item.route) router.push(item.route);
                  else showUnavailable(item.title);
                }}
              />
            </View>
          ))}
          {onManageAccount ? (
            <>
              <View style={styles.separator} />
              <SettingRow
                item={{
                  title: content.accountManagement,
                  subtitle: content.accountManagementDescription,
                  icon: 'account',
                }}
                onPress={onManageAccount}
              />
            </>
          ) : null}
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
    boxShadow: elevation.raised,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
  },
  interestsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
  },
  interestsCopy: { flex: 1, gap: 2 },
  interestsTitle: { ...typography.label, color: colors.secondary },
  interestsSubtitle: { ...typography.caption, color: colors.textSecondary },
  header: {
    boxShadow: elevation.raised,
    minHeight: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radius['2xl'],
    backgroundColor: colors.secondary,
  },
  profileIcon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: '#694277',
  },
  headerText: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.md,
  },
  accountName: {
    ...typography.label,
    fontSize: 17,
    color: colors.surface,
  },
  subtitle: {
    ...typography.caption,
    marginTop: spacing.xs,
    color: colors.secondaryLight,
  },
  editButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  editLabel: {
    ...typography.label,
    color: colors.secondary,
  },
  shortcutsCard: {
    boxShadow: elevation.raised,
    minHeight: 84,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surfaceSecondary,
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
    fontSize: 11,
    textAlign: 'center',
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
    boxShadow: elevation.raised,
    overflow: 'hidden',
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
  },
  settingRow: {
    minHeight: 64,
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
    fontSize: 14,
    color: colors.text,
  },
  settingSubtitle: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing.md + 36 + spacing.md,
    backgroundColor: colors.border,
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
