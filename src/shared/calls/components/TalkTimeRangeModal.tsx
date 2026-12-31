import { useAppLocale } from '@/shared/i18n';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';

import { recentCallsContent as content } from '@/shared/calls/content/recentCalls';
import { talkTimeRanges, type TalkTimeRange } from '@/shared/calls/utils/callHistory';
import { colors, elevation, radius, spacing, typography } from '@/shared/theme';

export function TalkTimeRangeModal({
  visible,
  selectedRange,
  onDismiss,
  onSelect,
}: {
  visible: boolean;
  selectedRange: TalkTimeRange;
  onDismiss: () => void;
  onSelect: (range: TalkTimeRange) => void;
}) {
  useAppLocale();
  return (
    <Modal animationType="fade" onRequestClose={onDismiss} transparent visible={visible}>
      <Pressable
        accessibilityLabel={content.dismiss}
        onPress={onDismiss}
        style={styles.modalBackdrop}
      >
        <Pressable onPress={() => undefined} style={styles.rangeDialog}>
          <Text style={styles.rangeTitle}>{content.chooseRange}</Text>
          {talkTimeRanges.map((range) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: selectedRange === range }}
              key={range}
              onPress={() => onSelect(range)}
              style={({ pressed }) => [
                styles.rangeOption,
                selectedRange === range && styles.selectedOption,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.rangeOptionLabel,
                  selectedRange === range && styles.rangeOptionSelected,
                ]}
              >
                {content.lastDays(range)}
              </Text>
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing['3xl'],
    backgroundColor: 'rgba(0, 0, 0, 0.32)',
  },
  rangeDialog: {
    width: '100%',
    maxWidth: 320,
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.floating,
  },
  rangeTitle: {
    ...typography.heading,
    marginBottom: spacing.xs,
    color: colors.text,
    fontSize: 18,
  },
  rangeOption: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    justifyContent: 'center',
  },
  selectedOption: { backgroundColor: colors.primaryLight },
  pressed: { transform: [{ scale: 0.98 }] },
  rangeOptionLabel: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 13,
  },
  rangeOptionSelected: {
    color: colors.primaryDark,
    fontWeight: '600',
  },
});
