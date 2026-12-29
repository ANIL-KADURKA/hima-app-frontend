import { memo, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

type AvatarTile<Value> = { value: Value; label: string; color?: string };

export function AvatarPicker<Category extends string, Value extends string | number>({
  categories,
  category,
  tiles,
  activeValue,
  renderPreview,
  onCategoryChange,
  onSelect,
  disabled,
}: {
  categories: readonly { key: Category; label: string }[];
  category: Category;
  tiles: readonly AvatarTile<Value>[];
  activeValue: Value;
  renderPreview: (value: Value) => string | null;
  onCategoryChange: (category: Category) => void;
  onSelect: (value: Value) => void;
  disabled: boolean;
}) {
  return (
    <View style={styles.editor}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
      >
        {categories.map(({ key, label }) => (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: key === category, disabled }}
            disabled={disabled}
            onPress={() => onCategoryChange(key)}
            style={[styles.category, key === category && styles.activeCategory]}
          >
            <Text style={[styles.categoryLabel, key === category && styles.activeLabel]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <TileGrid
        key={category}
        tiles={tiles}
        activeValue={activeValue}
        renderPreview={renderPreview}
        onSelect={onSelect}
        disabled={disabled}
      />
    </View>
  );
}

const previewBatchSize = 12;

function TileGrid<Value extends string | number>({
  tiles,
  activeValue,
  renderPreview,
  onSelect,
  disabled,
}: {
  tiles: readonly AvatarTile<Value>[];
  activeValue: Value;
  renderPreview: (value: Value) => string | null;
  onSelect: (value: Value) => void;
  disabled: boolean;
}) {
  const [limit, setLimit] = useState(previewBatchSize);
  useEffect(() => {
    if (limit >= tiles.length) return;
    const frame = requestAnimationFrame(() => setLimit(limit + previewBatchSize));
    return () => cancelAnimationFrame(frame);
  }, [limit, tiles.length]);

  return (
    <View style={styles.grid}>
      {tiles.slice(0, limit).map(({ value, label, color }) => {
        const selected = activeValue === value;
        return (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => onSelect(value)}
            style={({ pressed }) => [
              styles.tile,
              selected && styles.activeTile,
              pressed && styles.pressed,
            ]}
          >
            <TileArtwork value={value} label={label} color={color} renderPreview={renderPreview} />
            {selected && <Text style={styles.check}>✓</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

function AvatarTileArtwork<Value extends string | number>({
  value,
  label,
  color,
  renderPreview,
}: AvatarTile<Value> & {
  renderPreview: (value: Value) => string | null;
}) {
  if (color) return <View style={[styles.swatch, { backgroundColor: color }]} />;
  const xml = renderPreview(value);
  return xml ? (
    <SvgXml xml={xml} width="100%" height="100%" />
  ) : (
    <Text style={styles.categoryLabel}>{label}</Text>
  );
}

const TileArtwork = memo(AvatarTileArtwork) as typeof AvatarTileArtwork;

const styles = StyleSheet.create({
  editor: {
    boxShadow: elevation.raised,
    gap: spacing.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
  },
  categories: { gap: spacing.sm },
  category: {
    boxShadow: elevation.low,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeCategory: { backgroundColor: colors.secondaryLight, borderColor: colors.secondary },
  categoryLabel: { ...typography.label, color: colors.secondary },
  activeLabel: { color: colors.secondary, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    boxShadow: elevation.low,
    flexBasis: '22%',
    flexGrow: 0,
    aspectRatio: 1,
    padding: spacing.xs,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderRadius: radius['2xl'],
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  activeTile: { borderColor: colors.primaryDark, backgroundColor: colors.primaryLight },
  pressed: { opacity: 0.7 },
  swatch: {
    width: '65%',
    aspectRatio: 1,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  check: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 18,
    height: 18,
    textAlign: 'center',
    color: colors.surface,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.full,
    fontWeight: '700',
  },
});
