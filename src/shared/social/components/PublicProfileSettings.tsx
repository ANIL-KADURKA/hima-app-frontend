import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { useContactBlock } from '@/shared/social/hooks/useContactBlock';
import { BlockUserContent } from '@/shared/social/components/BlockUserContent';
import { i18n } from '@/shared/i18n';
import { useAppAlert } from '@/shared/AlertProvider';
import { publicProfileContent as content } from '@/shared/social/content/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function PublicProfileSettings({ userId, name }: { userId: string; name: string }) {
  const showAlert = useAppAlert();
  const [notifyOnline, setNotifyOnline] = useState(false);
  const [showBlock, setShowBlock] = useState(false);
  const blockState = useContactBlock(userId);

  function showUnavailableMessage() {
    showAlert(content.unavailableTitle, content.unavailable);
  }

  return (
    <>
      <View style={styles.notifyCard}>
        <View style={styles.settingCopy}>
          <Text style={styles.cardTitle}>{content.notifyTitle}</Text>
          <Text style={styles.noteHint}>{content.notifyDescription}</Text>
          <Text style={styles.notifyToggleLabel}>{content.enableNotifications}</Text>
        </View>
        <Switch
          accessibilityLabel={content.enableNotifications}
          onValueChange={setNotifyOnline}
          trackColor={{ false: '#D5D5DA', true: colors.primary }}
          thumbColor={colors.surface}
          value={notifyOnline}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={showUnavailableMessage}
        style={styles.actionRow}
      >
        <Text style={styles.reportIcon}>!</Text>
        <Text style={styles.actionText}>{content.report}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => setShowBlock(true)}
        style={styles.actionRow}
      >
        <View style={styles.blockIcon}>
          <Text style={styles.blockGlyph}>×</Text>
        </View>
        <View style={styles.settingCopy}>
          <Text style={styles.actionText}>
            {blockState.blockQuery.data?.scope ? i18n.t('contactBlock.edit') : content.block}
          </Text>
          <Text style={styles.noteHint}>{content.blockDescription}</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
      <Modal
        transparent
        animationType="fade"
        visible={showBlock}
        onRequestClose={() => {
          if (!blockState.changeBlock.isPending) setShowBlock(false);
        }}
      >
        {showBlock && (
          <BlockUserContent name={name} state={blockState} onDismiss={() => setShowBlock(false)} />
        )}
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  notifyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    elevation: 1,
  },
  settingCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  cardTitle: {
    ...typography.label,
    color: colors.text,
    fontSize: 15,
  },
  noteHint: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 13,
  },
  notifyToggleLabel: {
    ...typography.caption,
    marginTop: spacing.sm,
    color: colors.textSecondary,
  },
  actionRow: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    elevation: 1,
  },
  reportIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    overflow: 'hidden',
    backgroundColor: '#FFF1E4',
    color: '#F36B00',
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 28,
  },
  actionText: {
    ...typography.label,
    color: colors.text,
  },
  blockIcon: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  blockGlyph: {
    color: colors.error,
    fontSize: 24,
    lineHeight: 28,
  },
  chevron: {
    color: '#C6C6CD',
    fontSize: 23,
  },
});
