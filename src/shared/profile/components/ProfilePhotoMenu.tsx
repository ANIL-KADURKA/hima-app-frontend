import { useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, radius, spacing, typography } from '@/shared/theme';

const paths = {
  camera:
    'M8 5l2-2h4l2 2h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm7.5 8a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0Z',
  gallery: 'M4 4h16v16H4Zm0 13 5-5 3 3 3-3 5 5m-5-8h.01',
  remove: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7',
};

const choices = [
  { id: 'gallery', label: 'Choose from gallery' },
  { id: 'camera', label: 'Take photo' },
  { id: 'remove', label: 'Remove photo' },
] as const;

type PhotoAction = keyof typeof paths;

function PhotoIcon({ name, color }: { name: PhotoAction; color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={paths[name]}
        fill="none"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ProfilePhotoMenu({
  canRemove,
  disabled,
  onPick,
  onRemove,
}: {
  canRemove: boolean;
  disabled: boolean;
  onPick: (camera: boolean) => void;
  onRemove: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const pendingPick = useRef<'gallery' | 'camera' | null>(null);

  function onDismiss() {
    const pick = pendingPick.current;
    pendingPick.current = null;
    if (pick) onPick(pick === 'camera');
  }

  function select(action: PhotoAction) {
    if (action === 'remove') {
      setVisible(false);
      onRemove();
      return;
    }

    if (Platform.OS === 'ios') {
      // Wait for the modal to close before presenting the system picker.
      pendingPick.current = action;
      setVisible(false);
    } else {
      setVisible(false);
      onPick(action === 'camera');
    }
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Photo options"
        accessibilityState={{ disabled, expanded: visible }}
        disabled={disabled}
        onPress={() => setVisible(true)}
        style={({ pressed }) => [styles.trigger, (pressed || disabled) && styles.triggerPressed]}
      >
        <PhotoIcon name="camera" color={colors.textOnPrimary} />
      </Pressable>
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onDismiss={onDismiss}
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss photo options"
            onPress={() => setVisible(false)}
            style={[StyleSheet.absoluteFill, styles.backdrop]}
          />
          <View accessibilityViewIsModal style={styles.menu}>
            <Text accessibilityRole="header" style={styles.heading}>
              Profile photo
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
    width: '100%',
    maxWidth: 280,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderColor: colors.border,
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
