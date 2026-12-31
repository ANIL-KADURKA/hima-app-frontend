import { i18n, useAppLocale } from '@/shared/i18n';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ProfileLanguage } from '@/shared/profile/api/portraitApi';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

export function ProfileLanguageField({
  title,
  helper,
  languages,
  selectedIds,
  multiple = false,
  disabled,
  onToggle,
}: {
  title: string;
  helper: string;
  languages: ProfileLanguage[];
  selectedIds: string[];
  multiple?: boolean;
  disabled: boolean;
  onToggle: (languageId: string) => void;
}) {
  useAppLocale();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{title}</Text>
      {languages.length ? (
        <View accessibilityRole={multiple ? undefined : 'radiogroup'} style={styles.options}>
          {languages.map((language) => {
            const selected = selectedIds.includes(language.id);
            return (
              <Pressable
                key={language.id}
                accessibilityRole={multiple ? 'checkbox' : 'radio'}
                accessibilityState={
                  multiple ? { checked: selected, disabled } : { selected, disabled }
                }
                disabled={disabled}
                onPress={() => onToggle(language.id)}
                style={[styles.option, selected && styles.selectedOption]}
              >
                <Text style={[styles.name, selected && styles.selectedText]}>
                  {language.nativeName || language.name}
                </Text>
                {language.nativeName && language.nativeName !== language.name ? (
                  <Text style={[styles.englishName, selected && styles.selectedSubtitle]}>
                    {language.name}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Text style={styles.unavailable}>
          {i18n.t('ui.profile.language.field.no.languages.are.available.yet')}
        </Text>
      )}
      <Text style={styles.helper}>{helper}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.md },
  label: { ...typography.body, color: colors.text, fontWeight: '600' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: {
    minHeight: 50,
    minWidth: '30%',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    boxShadow: elevation.low,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  selectedOption: { borderColor: colors.primary, backgroundColor: colors.primary },
  name: { ...typography.label, color: colors.text },
  selectedText: { color: colors.surface },
  englishName: { ...typography.caption, color: colors.textSecondary, fontSize: 11 },
  selectedSubtitle: { color: colors.primaryLight },
  helper: { ...typography.caption, color: colors.textSecondary },
  unavailable: { ...typography.body, color: colors.textSecondary },
});
