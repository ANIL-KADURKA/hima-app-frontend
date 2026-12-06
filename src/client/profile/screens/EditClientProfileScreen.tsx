import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { clientProfileFormFields } from '@/client/profile/config/profileForm';
import { AvatarCarousel } from '@/client/profile/components/AvatarCarousel';
import { ReadOnlyProfileFields } from '@/client/profile/components/ReadOnlyProfileFields';
import { useClientProfile } from '@/client/profile/hooks/useClientProfile';
import { isValidUsername } from '@/client/profile/profileStorage';
import type { AvatarId, ClientProfile } from '@/client/profile/profileStorage';
import { clientProfileContent } from '@/client/content/profile';
import { APP_ROUTES } from '@/routes';
import { Button } from '@/shared/components/Button';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { TextField } from '@/shared/components/TextField';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function EditClientProfileScreen() {
  const router = useRouter();
  const { data: session } = useAuthSession();
  const { profile, save } = useClientProfile(session?.user.id ?? '');
  const content = clientProfileContent.profile;

  if (!session || profile.isPending) return <LoadingIndicator />;

  if (profile.isError || !profile.data) {
    return (
      <Screen variant="full" edges={['top', 'left', 'right']}>
        <View style={styles.errorState}>
          <Text accessibilityRole="alert" style={styles.saveError}>
            {content.loadFailed}
          </Text>
          <Button label={content.retry} onPress={() => profile.refetch()} />
        </View>
      </Screen>
    );
  }

  return (
    <EditProfileForm
      initialProfile={profile.data}
      isSaving={save.isPending}
      hasSaveError={save.isError}
      onBack={() => router.back()}
      onSave={(nextProfile) =>
        save.mutate(nextProfile, {
          onSuccess: () => router.replace(APP_ROUTES.profile),
        })
      }
    />
  );
}

function EditProfileForm({
  initialProfile,
  isSaving,
  hasSaveError,
  onBack,
  onSave,
}: {
  initialProfile: ClientProfile;
  isSaving: boolean;
  hasSaveError: boolean;
  onBack: () => void;
  onSave: (profile: ClientProfile) => void;
}) {
  const [values, setValues] = useState({ username: initialProfile.username });
  const [avatarId, setAvatarId] = useState<AvatarId>(initialProfile.avatarId);
  const content = clientProfileContent.profile;
  const trimmedUsername = values.username.trim();
  const usernameValid = isValidUsername(trimmedUsername);

  const updateProfile = () => {
    if (!usernameValid) return;
    onSave({ ...initialProfile, username: trimmedUsername, avatarId });
  };

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
      footer={
        <Button
          label={isSaving ? content.updating : content.update}
          disabled={!usernameValid || isSaving}
          onPress={updateProfile}
          style={styles.updateButton}
        />
      }
    >
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={content.back}
          onPress={onBack}
          style={styles.backButton}
        >
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.headerTitle}>
          {content.editTitle}
        </Text>
      </View>

      <AvatarCarousel avatarId={avatarId} onChange={setAvatarId} />

      {clientProfileFormFields.map((field) => (
        <View key={field.name} style={styles.usernameCard}>
          <TextField
            label={field.label}
            value={values[field.name]}
            onChangeText={(value) =>
              setValues((currentValues) => ({ ...currentValues, [field.name]: value }))
            }
            placeholder={field.placeholder}
            autoCapitalize={field.autoCapitalize}
            autoCorrect={field.autoCorrect}
            maxLength={field.maxLength}
            helper={field.helper}
            returnKeyType={field.returnKeyType}
          />
          {values[field.name].length > 0 && !usernameValid && (
            <Text accessibilityRole="alert" style={styles.validationError}>
              {content.usernameInvalid}
            </Text>
          )}
        </View>
      ))}

      <ReadOnlyProfileFields profile={initialProfile} />

      {hasSaveError && (
        <Text accessibilityRole="alert" style={styles.saveError}>
          {content.saveFailed}
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  header: {
    width: '100%',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  backArrow: { color: colors.primary, fontSize: 30, lineHeight: 34 },
  headerTitle: { ...typography.label, color: colors.text, fontSize: 17 },
  usernameCard: {
    width: '100%',
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1,
  },
  validationError: { ...typography.caption, color: colors.error, marginTop: spacing.sm },
  saveError: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  errorState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing['2xl'],
  },
  updateButton: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
});
