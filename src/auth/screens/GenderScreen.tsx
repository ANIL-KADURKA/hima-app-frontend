import { i18n, useAppLocale } from '@/shared/i18n';
import { useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { completeUserOnboarding, type CurrentUser } from '@/auth/api/currentUserApi';
import { AuthenticatedUserBoundary } from '@/auth/components/AuthenticatedUserBoundary';
import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import {
  genderContent as content,
  genderOptions,
  roleOptions,
  type GenderSelection,
  type RoleSelection,
} from '@/auth/content/gender';
import type { AuthSession } from '@/auth/types/session';
import { APP_ROUTES } from '@/routes';
import { Button } from '@/shared/components/Button';
import { Screen } from '@/shared/components/Screen';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

export function GenderScreen() {
  useAppLocale();
  return (
    <AuthenticatedUserBoundary>
      {({ session, currentUser }) =>
        currentUser.onboardingComplete ? (
          <Redirect href={APP_ROUTES.home} />
        ) : (
          <GenderOnboardingForm session={session} />
        )
      }
    </AuthenticatedUserBoundary>
  );
}

function GenderOnboardingForm({ session }: { session: AuthSession }) {
  useAppLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [gender, setGender] = useState<GenderSelection | null>(null);
  const [role, setRole] = useState<RoleSelection | null>(null);

  const saveSelection = useMutation<CurrentUser, Error>({
    mutationFn: async () => {
      const selectedRole = gender === 'male' ? 'CLIENT' : role;
      if (!gender || !selectedRole) {
        throw new Error(i18n.t('ui.gender.screen.select.a.gender.and.role.before.continuing'));
      }

      return completeUserOnboarding(session, gender, selectedRole, (nextSession) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
      );
    },
    onSuccess: (user) => {
      queryClient.setQueryData(['users', 'me', session.session_id], user);
      router.replace(APP_ROUTES.home);
    },
  });

  const selectedGender = genderOptions.find((option) => option.value === gender);
  const canContinue = Boolean(gender && (!selectedGender?.requiresRole || role));
  const errorMessage = saveSelection.isError ? content.saveFailed : '';

  function selectGender(nextGender: GenderSelection) {
    setGender(nextGender);
    setRole(null);
    saveSelection.reset();
  }

  function selectRole(nextRole: RoleSelection) {
    setRole(nextRole);
    saveSelection.reset();
  }

  return (
    <Screen variant="full" maxWidth={480} backgroundColor={colors.background}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>
          {content.title}
        </Text>
        <Text style={styles.subtitle}>{content.subtitle}</Text>
        <View style={styles.cards}>
          {genderOptions.map((option) => (
            <SelectionCard
              key={option.value}
              label={option.label}
              description={option.description}
              selected={gender === option.value}
              disabled={saveSelection.isPending}
              variant="gender"
              onPress={() => selectGender(option.value)}
            />
          ))}
        </View>

        {selectedGender?.requiresRole && (
          <View style={styles.roleSection}>
            <Text style={styles.rolePrompt}>{content.rolePrompt}</Text>
            {roleOptions.map((option) => (
              <SelectionCard
                key={option.value}
                label={option.label}
                description={option.description}
                selected={role === option.value}
                disabled={saveSelection.isPending}
                variant="role"
                onPress={() => selectRole(option.value)}
              />
            ))}
          </View>
        )}

        {errorMessage !== '' && (
          <Text accessibilityRole="alert" style={styles.error}>
            {errorMessage}
          </Text>
        )}
        <Button
          label={saveSelection.isPending ? content.saving : content.continue}
          disabled={!canContinue || saveSelection.isPending}
          isLoading={saveSelection.isPending}
          onPress={() => saveSelection.mutate()}
          style={styles.continueButton}
        />
      </View>
    </Screen>
  );
}

function SelectionCard({
  label,
  description,
  selected,
  disabled,
  variant,
  onPress,
}: {
  label: string;
  description: string;
  selected: boolean;
  disabled: boolean;
  variant: 'gender' | 'role';
  onPress: () => void;
}) {
  useAppLocale();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={[
        variant === 'gender' ? styles.card : styles.roleOption,
        selected && (variant === 'gender' ? styles.cardSelected : styles.roleOptionSelected),
      ]}
    >
      <Text
        style={[
          variant === 'gender' ? styles.cardTitle : styles.roleTitle,
          selected && styles.selectedText,
        ]}
      >
        {label}
      </Text>
      <Text style={styles.cardDescription}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing['2xl'],
    paddingTop: spacing['4xl'],
    paddingBottom: spacing['2xl'],
  },
  title: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.md,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing['2xl'],
  },
  cards: {
    gap: spacing.lg,
  },
  card: {
    minHeight: 112,
    justifyContent: 'center',
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: 'transparent',
    boxShadow: elevation.low,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  cardTitle: {
    ...typography.button,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  cardDescription: {
    ...typography.body,
    color: colors.textSecondary,
  },
  selectedText: {
    color: colors.primaryDark,
  },
  roleSection: {
    marginTop: spacing['2xl'],
    gap: spacing.md,
  },
  rolePrompt: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  roleOption: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'transparent',
    boxShadow: elevation.low,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  roleOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  roleTitle: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  error: {
    ...typography.label,
    color: colors.error,
    marginTop: spacing.lg,
  },
  continueButton: {
    marginTop: spacing['2xl'],
  },
});
