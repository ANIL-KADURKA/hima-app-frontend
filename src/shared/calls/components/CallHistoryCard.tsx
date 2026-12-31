import { useAppLocale } from '@/shared/i18n';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { CallHistoryEntry } from '@/shared/calls/api/callsApi';
import { CallGlyph } from '@/shared/calls/components/CallGlyph';
import { recentCallsContent as content } from '@/shared/calls/content/recentCalls';
import { ContactPortrait } from '@/shared/social/components/ContactPortrait';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { formatCallDate, getCounterpartyName } from '@/shared/calls/utils/callHistory';
import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

export function CallHistoryCard({
  entry,
  onCall,
  onChat,
  isStarting,
  isOpeningChat,
}: {
  entry: CallHistoryEntry;
  onCall: () => void;
  onChat: () => void;
  isStarting: boolean;
  isOpeningChat: boolean;
}) {
  useAppLocale();
  const canContact = Boolean(entry.counterparty?.id);
  const name = getCounterpartyName(entry);
  const callTypeLabel = entry.callType === 'video' ? content.video : content.audio;
  const missed = entry.callStatus === 'missed';
  const direction = content.direction[entry.direction];

  return (
    <View style={styles.callCard}>
      <View style={styles.personDetails}>
        <View style={styles.avatarRing}>
          {entry.counterparty ? (
            <ContactPortrait user={entry.counterparty} size={46} />
          ) : (
            <DirectoryPortrait user={{ id: entry.id, fullName: name, username: null }} size={46} />
          )}
        </View>
        <View style={styles.callSummary}>
          <Text numberOfLines={1} style={styles.personName}>
            {name}
          </Text>
          <Text style={styles.dateLabel}>{formatCallDate(entry.createdAt)}</Text>
          <View style={styles.durationRow}>
            <Text style={[styles.durationLabel, missed && styles.missedLabel]}>
              {missed ? content.missed : direction}
              {entry.durationSeconds > 0
                ? ` · ${content.durationSeconds(entry.durationSeconds)}`
                : ''}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <View style={styles.actionColumn}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${callTypeLabel} ${name}`}
            disabled={!canContact || isStarting}
            onPress={onCall}
            style={({ pressed }) => [
              styles.actionButton,
              (!canContact || isStarting) && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <CallGlyph
              name={entry.callType === 'video' ? 'video' : 'phone'}
              size={19}
              color={colors.primaryDark}
            />
          </Pressable>
          <Text style={styles.actionLabel}>{callTypeLabel}</Text>
        </View>
        <View style={styles.actionColumn}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${content.chat} ${name}`}
            disabled={!canContact || isOpeningChat}
            onPress={onChat}
            style={({ pressed }) => [
              styles.actionButton,
              styles.chatButton,
              (!canContact || isOpeningChat) && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <CallGlyph name="chat" size={19} color={colors.secondary} />
          </Pressable>
          <Text style={styles.actionLabel}>{content.chat}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  callCard: {
    boxShadow: elevation.raised,
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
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
    backgroundColor: colors.secondaryLight,
    padding: 2,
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
    color: colors.textSecondary,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  durationLabel: {
    ...typography.caption,
    color: colors.secondary,
  },
  missedLabel: {
    color: colors.error,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionColumn: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    boxShadow: elevation.low,
  },
  chatButton: { backgroundColor: colors.secondaryLight },
  pressed: { transform: [{ scale: 0.98 }], boxShadow: 'none' },
  disabled: { opacity: 0.45, boxShadow: 'none' },
  actionLabel: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textSecondary,
  },
});
