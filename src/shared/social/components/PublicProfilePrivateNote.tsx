import { useAppLocale } from '@/shared/i18n';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/shared/components/Button';
import { publicProfileContent as content } from '@/shared/social/content/publicProfile';
import { colors, radius, spacing, typography } from '@/shared/theme';

type PublicProfilePrivateNoteProps = {
  note: string | null | undefined;
  isLoading: boolean;
  hasLoadError: boolean;
  isSaving: boolean;
  hasSaveError: boolean;
  onSave: (note: string, onSuccess: () => void) => void;
};

export function PublicProfilePrivateNote({
  note,
  isLoading,
  hasLoadError,
  isSaving,
  hasSaveError,
  onSave,
}: PublicProfilePrivateNoteProps) {
  useAppLocale();
  const [modalVisible, setModalVisible] = useState(false);
  const [draft, setDraft] = useState('');

  function openEditor() {
    setDraft(note ?? '');
    setModalVisible(true);
  }

  return (
    <>
      <View style={styles.card}>
        <View style={styles.heading}>
          <Text style={styles.title}>{content.notes}</Text>
          <Text style={styles.privateLabel}>🔒 {content.private}</Text>
        </View>
        <Text style={styles.hint}>{content.notePrompt}</Text>
        {hasLoadError ? (
          <Text accessibilityRole="alert" style={styles.inlineError}>
            {content.noteLoadFailed}
          </Text>
        ) : note ? (
          <Text style={styles.bodyText}>{note}</Text>
        ) : (
          <Text style={styles.hint}>{content.notesHint}</Text>
        )}
        <Pressable
          accessibilityRole="button"
          disabled={isLoading}
          onPress={openEditor}
          style={styles.noteButton}
        >
          <Text style={styles.noteButtonLabel}>{note ? content.editNote : content.addNote}</Text>
        </Pressable>
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
        transparent
        visible={modalVisible}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>{content.notes}</Text>
            <TextInput
              accessibilityLabel={content.notePlaceholder}
              maxLength={500}
              multiline
              onChangeText={setDraft}
              placeholder={content.notePlaceholder}
              style={styles.noteInput}
              textAlignVertical="top"
              value={draft}
            />
            {hasSaveError ? (
              <Text accessibilityRole="alert" style={styles.inlineError}>
                {content.noteSaveFailed}
              </Text>
            ) : null}
            <View style={styles.dialogActions}>
              <Button
                label={content.cancel}
                onPress={() => setModalVisible(false)}
                variant="outline"
              />
              <Button
                disabled={!draft.trim() || isSaving}
                isLoading={isSaving}
                label={content.saveNote}
                onPress={() => onSave(draft.trim(), () => setModalVisible(false))}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    elevation: 1,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.label,
    color: colors.text,
    fontSize: 15,
  },
  privateLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  hint: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 13,
  },
  bodyText: {
    ...typography.body,
    color: colors.text,
    lineHeight: 22,
  },
  noteButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
  },
  noteButtonLabel: {
    ...typography.label,
    color: colors.primary,
  },
  inlineError: {
    ...typography.caption,
    color: colors.error,
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  dialog: {
    width: '100%',
    maxWidth: 440,
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  dialogTitle: {
    ...typography.heading,
    color: colors.text,
    fontSize: 19,
  },
  noteInput: {
    minHeight: 130,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
});
