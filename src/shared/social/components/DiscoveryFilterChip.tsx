import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, elevation, radius, spacing, typography } from '@/shared/theme';

export function DiscoveryFilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selectedChip,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    boxShadow: elevation.low,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  selectedChip: {
    backgroundColor: colors.primary,
  },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.82 },
  label: {
    ...typography.label,
    fontSize: 13,
    color: colors.secondary,
  },
  selectedLabel: {
    color: colors.surface,
  },
});
