import { Modal, Pressable, StyleSheet, Text } from 'react-native';

import { recentCallsContent as content } from '@/shared/calls/content/recentCalls';
import { talkTimeRanges, type TalkTimeRange } from '@/shared/calls/utils/callHistory';
import { colors, spacing, typography } from '@/shared/theme';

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
              style={styles.rangeOption}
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    borderRadius: 4,
    backgroundColor: colors.surface,
    elevation: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  rangeTitle: {
    ...typography.body,
    marginBottom: spacing.xs,
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  rangeOption: {
    minHeight: 38,
    justifyContent: 'center',
  },
  rangeOptionLabel: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 13,
  },
  rangeOptionSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
});
