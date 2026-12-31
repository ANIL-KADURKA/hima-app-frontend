import { i18n, useAppLocale } from '@/shared/i18n';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/shared/components/AppHeader';
import { Button } from '@/shared/components/Button';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { ProfileLanguageField } from '@/shared/profile/components/ProfileLanguageField';
import { useProfilePortrait } from '@/shared/profile/hooks/useProfilePortrait';
import type { ProfilePortrait } from '@/shared/profile/api/portraitApi';
import { colors, spacing, typography } from '@/shared/theme';

export function AppLanguageScreen() {
  useAppLocale();
  const router = useRouter();
  const { profile, save } = useProfilePortrait();

  if (profile.isPending) return <LoadingIndicator />;
  if (!profile.data) {
    return (
      <Screen variant="full" edges={['top', 'left', 'right']}>
        <AppHeader
          icon="back"
          title={i18n.t('ui.profile.home.app.language')}
          onBack={() => router.back()}
        />
        <View style={styles.message}>
          <Text accessibilityRole="alert" style={styles.error}>
            {i18n.t('ui.app.language.screen.could.not.load.language.settings')}
          </Text>
          <Button label={i18n.t('account.retry')} onPress={() => void profile.refetch()} />
        </View>
      </Screen>
    );
  }

  return (
    <AppLanguageForm
      key={profile.data.preferredLanguage?.id ?? 'none'}
      profile={profile.data}
      isSaving={save.isPending}
      failed={save.isError}
      onBack={() => router.back()}
      onSave={(languageId) =>
        save.mutate(
          {
            update: { preferred_language_id: languageId },
            photoUri: null,
          },
          { onSuccess: () => router.back() },
        )
      }
    />
  );
}

function AppLanguageForm({
  profile,
  isSaving,
  failed,
  onBack,
  onSave,
}: {
  profile: ProfilePortrait;
  isSaving: boolean;
  failed: boolean;
  onBack: () => void;
  onSave: (languageId: string) => void;
}) {
  useAppLocale();
  const [selectedId, setSelectedId] = useState(profile.preferredLanguage?.id ?? null);
  const changed = selectedId !== (profile.preferredLanguage?.id ?? null);

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
      footer={
        <View style={styles.footer}>
          {failed ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {i18n.t('ui.app.language.screen.could.not.save.your.app.language.please.try.again')}
            </Text>
          ) : null}
          <Button
            label={
              isSaving
                ? i18n.t('auth.gender.saving')
                : i18n.t('ui.app.language.screen.save.language')
            }
            disabled={!selectedId || !changed || isSaving}
            onPress={() => selectedId && onSave(selectedId)}
          />
        </View>
      }
    >
      <AppHeader
        icon="back"
        title={i18n.t('ui.profile.home.app.language')}
        onBack={onBack}
        style={styles.header}
      />
      <View style={styles.body}>
        <Text style={styles.description}>
          {i18n.t('ui.app.language.screen.choose.the.language.you.want.kanya.to.use.for')}
        </Text>
        <ProfileLanguageField
          title={i18n.t('ui.app.language.screen.choose.a.language')}
          helper={i18n.t('ui.app.language.screen.you.can.change.this.whenever.you.want')}
          languages={profile.availableLanguages}
          selectedIds={selectedId ? [selectedId] : []}
          disabled={isSaving}
          onToggle={setSelectedId}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'stretch' },
  header: { marginBottom: spacing.lg },
  body: { gap: spacing.xl, paddingHorizontal: spacing.xl },
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 23 },
  message: { gap: spacing.lg, padding: spacing.xl },
  footer: { gap: spacing.sm, padding: spacing.xl },
  error: { ...typography.body, color: colors.error },
});
