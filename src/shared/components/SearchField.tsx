import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { IconBubble } from '@/shared/components/IconBubble';
import { colors, elevation, radius, spacing, typography } from '@/shared/theme';

type SearchFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
};

export function SearchField({ label, value, onChangeText }: SearchFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, focused && styles.focused]}>
      <IconBubble size={34} color={colors.secondaryLight}>
        <CallGlyph name="search" size={19} color={colors.secondary} />
      </IconBubble>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        onBlur={() => setFocused(false)}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        placeholder={label}
        placeholderTextColor={colors.textSecondary}
        returnKeyType="search"
        selectionColor={colors.primary}
        style={styles.input}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    boxShadow: elevation.raised,
  },
  focused: { borderColor: colors.borderFocused },
  input: {
    ...typography.body,
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    padding: 0,
    color: colors.text,
    fontSize: 14,
  },
});
