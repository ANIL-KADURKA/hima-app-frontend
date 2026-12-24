import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';

import { APP_ROUTES } from '@/routes';
import { Button } from '@/shared/components/Button';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { useMyInterestCategories } from '@/shared/social/hooks/useMyInterestCategories';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function InterestSelectionScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const editing = mode === 'edit';
  const { session, categoriesQuery, selectedQuery, saveMutation } = useMyInterestCategories();
  const [changedSelection, setChangedSelection] = useState<Set<string> | null>(null);
  const savedSelection = useMemo(
    () => new Set((selectedQuery.data ?? []).map((category) => category.id)),
    [selectedQuery.data],
  );
  const selectedIds = changedSelection ?? savedSelection;

  const orderedCategories = useMemo(() => {
    const categories = categoriesQuery.data ?? [];
    return [...categories].sort((left, right) => {
      const selectionDifference =
        Number(selectedIds?.has(right.id)) - Number(selectedIds?.has(left.id));
      return selectionDifference || left.displayOrder - right.displayOrder;
    });
  }, [categoriesQuery.data, selectedIds]);

  if (categoriesQuery.isPending || selectedQuery.isPending) {
    return <LoadingIndicator />;
  }

  const loadFailed = categoriesQuery.isError || selectedQuery.isError;
  const hasSelection = selectedIds.size > 0;

  function toggleCategory(categoryId: string) {
    setChangedSelection((changed) => {
      const current = changed ?? savedSelection;
      const next = new Set(current);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  }

  function save() {
    if (!hasSelection) return;
    saveMutation.mutate([...selectedIds], {
      onSuccess: () => {
        if (editing) router.back();
        else router.replace(APP_ROUTES.home);
      },
    });
  }

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
      footer={
        <View style={styles.footer}>
          <Button
            label={editing ? 'Save interests' : 'Continue'}
            loadingLabel="Saving…"
            isLoading={saveMutation.isPending}
            disabled={!hasSelection || loadFailed}
            onPress={save}
          />
          {!editing ? (
            <Button
              label="Skip for now"
              variant="outline"
              disabled={saveMutation.isPending}
              onPress={() => {
                queryClient.setQueryData(
                  SOCIAL_QUERY_KEYS.interestOnboardingSkipped(session?.session_id),
                  true,
                );
                router.replace(APP_ROUTES.home);
              }}
            />
          ) : null}
        </View>
      }
    >
      <View style={styles.header}>
        {editing ? (
          <Pressable accessibilityRole="button" onPress={() => router.back()}>
            <Text style={styles.back}>‹ Back</Text>
          </Pressable>
        ) : null}
        <Text accessibilityRole="header" style={styles.title}>
          {editing ? 'Edit your interests' : 'What are you interested in?'}
        </Text>
        <Text style={styles.subtitle}>
          Choose at least one. We’ll use these to personalise your Home categories.
        </Text>
      </View>

      {loadFailed ? (
        <View style={styles.errorCard}>
          <Text accessibilityRole="alert" style={styles.errorText}>
            Could not load interests. Please try again.
          </Text>
          <Button
            label="Try again"
            variant="outline"
            onPress={() => {
              void categoriesQuery.refetch();
              void selectedQuery.refetch();
            }}
          />
        </View>
      ) : (
        <View style={styles.grid}>
          {orderedCategories.map((category) => {
            const selected = selectedIds.has(category.id);
            return (
              <Pressable
                key={category.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected, disabled: saveMutation.isPending }}
                disabled={saveMutation.isPending}
                onPress={() => toggleCategory(category.id)}
                style={[styles.category, selected && styles.selectedCategory]}
              >
                <Text style={[styles.categoryName, selected && styles.selectedCategoryName]}>
                  {category.name}
                </Text>
                <Text style={[styles.check, selected && styles.selectedCheck]}>
                  {selected ? '✓' : '+'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {!loadFailed && orderedCategories.length === 0 ? (
        <Text style={styles.empty}>No interests are available yet.</Text>
      ) : null}
      {saveMutation.isError ? (
        <Text accessibilityRole="alert" style={styles.saveError}>
          Could not save your interests. Please try again.
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'stretch', padding: spacing.lg },
  header: { gap: spacing.sm, marginBottom: spacing.xl },
  back: { ...typography.label, color: colors.primary },
  title: { ...typography.heading, color: colors.secondary, fontSize: 28 },
  subtitle: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  category: {
    minWidth: '47%',
    flexGrow: 1,
    flexBasis: 150,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  selectedCategory: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  categoryName: { ...typography.label, flex: 1, color: colors.text },
  selectedCategoryName: { color: colors.primaryDark },
  check: { ...typography.label, color: colors.textMuted, fontSize: 18 },
  selectedCheck: { color: colors.primary },
  footer: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  errorCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  errorText: { ...typography.body, color: colors.error },
  saveError: { ...typography.body, marginTop: spacing.md, color: colors.error },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
