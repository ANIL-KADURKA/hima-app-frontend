import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CallHistoryEntry } from '@/shared/calls/api/callsApi';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { recentCallsContent as content } from '@/shared/calls/content/recentCalls';
import { formatCallDate, getCounterpartyName, getInitials } from '@/shared/calls/utils/callHistory';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function CallHistoryCard({
  entry,
  onCall,
  onChat,
}: {
  entry: CallHistoryEntry;
  onCall: () => void;
  onChat: () => void;
}) {
  const name = getCounterpartyName(entry);
  const callTypeLabel = entry.callType === 'video' ? content.video : content.audio;

  return (
    <View style={styles.callCard}>
      <View style={styles.personDetails}>
        <View style={styles.avatarRing}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitials}>{getInitials(name)}</Text>
          </View>
        </View>
        <View style={styles.callSummary}>
          <Text numberOfLines={1} style={styles.personName}>
            {name}
          </Text>
          <Text style={styles.dateLabel}>{formatCallDate(entry.createdAt)}</Text>
          <View style={styles.durationRow}>
            <CallGlyph name="clock" size={13} />
            <Text style={styles.durationLabel}>
              {entry.callStatus === 'missed'
                ? content.missed
                : content.durationSeconds(entry.durationSeconds)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <View style={styles.actionColumn}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${callTypeLabel} ${name}`}
            onPress={onCall}
            style={styles.actionButton}
          >
            <CallGlyph name="phone" size={19} />
          </Pressable>
          <Text style={styles.actionLabel}>{callTypeLabel}</Text>
        </View>
        <View style={styles.actionDivider} />
        <View style={styles.actionColumn}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${content.chat} ${name}`}
            onPress={onChat}
            style={styles.actionButton}
          >
            <CallGlyph name="chat" size={19} />
          </Pressable>
          <Text style={styles.actionLabel}>{content.chat}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  callCard: {
    minHeight: 118,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    shadowColor: '#29252D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  personDetails: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minWidth: 0,
  },
  avatarRing: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    borderWidth: 3,
    borderColor: '#F56DB7',
    padding: 3,
  },
  avatar: {
    flex: 1,
    borderRadius: radius.full,
    backgroundColor: colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    ...typography.label,
    fontSize: 14,
    color: colors.secondary,
  },
  callSummary: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
    gap: spacing.xs,
  },
  personName: {
    ...typography.label,
    fontSize: 16,
    color: colors.text,
  },
  dateLabel: {
    ...typography.caption,
    alignSelf: 'flex-start',
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    color: colors.textSecondary,
    fontSize: 10,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  durationLabel: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  actions: {
    width: 104,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    position: 'relative',
    paddingBottom: 21,
  },
  actionColumn: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  actionLabel: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textSecondary,
  },
  actionDivider: {
    width: 1,
    height: 39,
    backgroundColor: colors.border,
  },
});
