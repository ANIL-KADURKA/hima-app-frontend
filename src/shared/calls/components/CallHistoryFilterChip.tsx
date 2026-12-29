import { Pressable, StyleSheet, Text } from 'react-native';

import { CallGlyph, type CallGlyphName } from '@/shared/calls/components/CallGlyph';
import { colors, elevation, radius, spacing, typography } from '@/shared/theme';

export function CallHistoryFilterChip({
  label,
  icon,
  selected,
  onPress,
}: {
  label: string;
  icon: Extract<CallGlyphName, 'people' | 'phone' | 'filter' | 'sort'>;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.filterChip,
        selected && styles.filterChipSelected,
        pressed && styles.pressed,
      ]}
    >
      <CallGlyph name={icon} size={16} color={selected ? colors.surface : colors.secondary} />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.filterLabel, selected && styles.filterLabelSelected]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filterChip: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    boxShadow: elevation.low,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  filterChipSelected: {
    backgroundColor: colors.primary,
  },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.82 },
  filterLabel: {
    ...typography.label,
    fontSize: 13,
    color: colors.secondary,
  },
  filterLabelSelected: {
    color: colors.surface,
  },
});
