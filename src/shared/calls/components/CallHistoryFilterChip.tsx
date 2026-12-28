import { Pressable, StyleSheet, Text } from 'react-native';

import { CallGlyph, type CallGlyphName } from '@/shared/calls/components/CallGlyph';
import { colors, radius, spacing, typography } from '@/shared/theme';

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
      style={[styles.filterChip, selected && styles.filterChipSelected]}
    >
      <CallGlyph name={icon} size={16} color={selected ? colors.surface : colors.textSecondary} />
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
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  filterChipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  filterLabel: {
    ...typography.label,
    fontSize: 13,
    color: colors.textSecondary,
  },
  filterLabelSelected: {
    color: colors.surface,
  },
});
