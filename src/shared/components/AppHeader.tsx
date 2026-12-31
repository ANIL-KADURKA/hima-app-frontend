import { i18n, useAppLocale } from '@/shared/i18n';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';

import { colors, radius, spacing, typography, elevation } from '@/shared/theme';
import { AppBackIcon } from '@/shared/components/AppBackIcon';

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  icon: 'back' | ReactNode;
  onBack?: () => void;
  onTitlePress?: () => void;
  titleAccessibilityLabel?: string;
  titleLeading?: ReactNode;
  backDisabled?: boolean;
  right?: ReactNode;
  variant?: 'default' | 'primary';
  style?: StyleProp<ViewStyle>;
};

export function AppHeader({
  title,
  subtitle,
  icon,
  onBack,
  onTitlePress,
  titleAccessibilityLabel,
  titleLeading,
  backDisabled = false,
  right,
  variant = 'default',
  style,
}: AppHeaderProps) {
  useAppLocale();
  const router = useRouter();
  const onPrimary = variant === 'primary';
  const iconColor = onPrimary ? colors.surface : colors.secondary;
  const iconContent = icon === 'back' ? <AppBackIcon color={iconColor} /> : icon;

  const copy = (
    <>
      <Text
        accessibilityRole={onTitlePress ? undefined : 'header'}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.title, onPrimary && styles.primaryText]}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={[styles.subtitle, onPrimary && styles.primarySubtitle]}
        >
          {subtitle}
        </Text>
      ) : null}
    </>
  );
  const titleContent = titleLeading ? (
    <View style={styles.titleRow}>
      {titleLeading}
      <View style={styles.titleCopy}>{copy}</View>
    </View>
  ) : (
    copy
  );

  return (
    <View style={[styles.header, onPrimary && styles.primaryHeader, style]}>
      {icon === 'back' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={i18n.t('ui.app.header.back')}
          accessibilityState={{ disabled: backDisabled }}
          disabled={backDisabled}
          hitSlop={4}
          onPress={onBack ?? (() => router.back())}
          style={({ pressed }) => [
            styles.iconContainer,
            onPrimary ? styles.primaryIcon : styles.backIcon,
            (pressed || backDisabled) && styles.pressed,
          ]}
        >
          {iconContent}
        </Pressable>
      ) : (
        <View style={[styles.iconContainer, onPrimary ? styles.primaryIcon : styles.normalIcon]}>
          {iconContent}
        </View>
      )}
      {onTitlePress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={titleAccessibilityLabel ?? title}
          onPress={onTitlePress}
          style={({ pressed }) => [styles.copy, styles.titleButton, pressed && styles.pressed]}
        >
          {titleContent}
        </Pressable>
      ) : (
        <View style={styles.copy}>{titleContent}</View>
      )}
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    borderRadius: radius['2xl'],
    boxShadow: elevation.raised,
    backgroundColor: colors.surface,
  },
  primaryHeader: { backgroundColor: colors.primary },
  iconContainer: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  backIcon: { backgroundColor: colors.secondaryLight },
  normalIcon: { backgroundColor: colors.secondary },
  primaryIcon: { backgroundColor: 'rgba(255, 255, 255, 0.16)' },
  pressed: { opacity: 0.55 },
  copy: { flex: 1, gap: 1, marginLeft: spacing.md },
  titleButton: { minHeight: 44, justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  titleCopy: { flex: 1, minWidth: 0 },
  title: { ...typography.heading, color: colors.text, fontSize: 20, lineHeight: 26 },
  subtitle: { ...typography.caption, color: colors.textSecondary, fontSize: 13 },
  primaryText: { color: colors.surface },
  primarySubtitle: { color: colors.primaryLight },
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginLeft: spacing.sm },
});
