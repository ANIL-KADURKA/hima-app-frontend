import { i18n, useAppLocale } from '@/shared/i18n';
import Camera01Icon from '@hugeicons/core-free-icons/Camera01Icon';
import Delete02Icon from '@hugeicons/core-free-icons/Delete02Icon';
import Image01Icon from '@hugeicons/core-free-icons/Image01Icon';
import { AppIcon } from '@/shared/components/AppIcon';
import { useRef } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography, elevation } from '@/shared/theme';

const icons = {
  camera: Camera01Icon,
  gallery: Image01Icon,
  remove: Delete02Icon,
};

const choices = [
  {
    id: 'gallery',
    get label() {
      return i18n.t('ui.profile.photo.menu.choose.from.gallery');
    },
  },
  {
    id: 'camera',
    get label() {
      return i18n.t('ui.profile.photo.menu.take.photo');
    },
  },
  {
    id: 'remove',
    get label() {
      return i18n.t('ui.profile.photo.menu.remove.photo');
    },
  },
] as const;

type PhotoAction = keyof typeof icons;

function PhotoIcon({ name, color }: { name: PhotoAction; color: string }) {
  useAppLocale();
  return <AppIcon icon={icons[name]} size={20} color={color} />;
}

export function ProfilePhotoMenu({
  visible,
  onVisibilityChange,
  canRemove,
  disabled,
  onPick,
  onRemove,
}: {
  visible: boolean;
  onVisibilityChange: (visible: boolean) => void;
  canRemove: boolean;
  disabled: boolean;
  onPick: (camera: boolean) => void;
  onRemove: () => void;
}) {
  useAppLocale();
  const pendingPick = useRef<'gallery' | 'camera' | null>(null);

  function onDismiss() {
    const pick = pendingPick.current;
    pendingPick.current = null;
    if (pick) onPick(pick === 'camera');
  }

  function select(action: PhotoAction) {
    if (action === 'remove') {
      onVisibilityChange(false);
      onRemove();
      return;
    }

    if (Platform.OS === 'ios') {
      // Wait for the modal to close before presenting the system picker.
      pendingPick.current = action;
      onVisibilityChange(false);
    } else {
      onVisibilityChange(false);
      onPick(action === 'camera');
    }
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={i18n.t('ui.profile.photo.menu.photo.options')}
        accessibilityState={{ disabled, expanded: visible }}
        disabled={disabled}
        onPress={() => onVisibilityChange(true)}
        style={({ pressed }) => [styles.trigger, (pressed || disabled) && styles.triggerPressed]}
      >
        <PhotoIcon name="camera" color={colors.textOnPrimary} />
      </Pressable>
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onDismiss={onDismiss}
        onRequestClose={() => onVisibilityChange(false)}
      >
        <View style={styles.overlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={i18n.t('ui.profile.photo.menu.dismiss.photo.options')}
            onPress={() => onVisibilityChange(false)}
            style={[StyleSheet.absoluteFill, styles.backdrop]}
          />
          <View accessibilityViewIsModal style={styles.menu}>
            <Text accessibilityRole="header" style={styles.heading}>
              {i18n.t('ui.profile.photo.menu.profile.photo')}
            </Text>
            {choices
              .filter(({ id }) => id !== 'remove' || canRemove)
              .map(({ id, label }) => {
                const color = id === 'remove' ? colors.error : colors.secondary;
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="button"
                    onPress={() => select(id)}
                    style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
                  >
                    <PhotoIcon name={id} color={color} />
                    <Text style={[styles.label, { color }]}>{label}</Text>
                  </Pressable>
                );
              })}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    boxShadow: elevation.low,
    position: 'absolute',
    right: -spacing.xs,
    bottom: -spacing.xs,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
    borderRadius: radius.full,
    backgroundColor: colors.secondary,
  },
  triggerPressed: { opacity: 0.7 },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  backdrop: { backgroundColor: 'rgba(25, 12, 34, 0.38)' },
  menu: {
    boxShadow: elevation.floating,
    width: '100%',
    maxWidth: 280,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius['2xl'],
    borderColor: 'transparent',
    borderWidth: 1,
  },
  heading: {
    ...typography.body,
    color: colors.text,
    fontWeight: '700',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  option: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  optionPressed: { backgroundColor: colors.secondaryLight },
  label: { ...typography.label },
});
