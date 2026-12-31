import { useAppLocale } from '@/shared/i18n';
import CallIcon from '@hugeicons/core-free-icons/CallIcon';
import FavouriteIcon from '@hugeicons/core-free-icons/FavouriteIcon';
import Infinity01Icon from '@hugeicons/core-free-icons/Infinity01Icon';
import Message02Icon from '@hugeicons/core-free-icons/Message02Icon';
import StarIcon from '@hugeicons/core-free-icons/StarIcon';
import Video01Icon from '@hugeicons/core-free-icons/Video01Icon';
import { AppIcon } from '@/shared/components/AppIcon';
import { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  heroFeatures,
  heroDecorations,
  heroSparkles,
  type HeroIconName,
  type HeroFeature,
} from '@/auth/content/hero';
import { brandContent, symbols } from '@/shared/content/common';
import { KanyaMark } from '@/shared/components/KanyaMark';
import { colors, radius, spacing, typography } from '@/shared/theme';

const featureIcons: Record<HeroIconName, typeof Message02Icon> = {
  chat: Message02Icon,
  video: Video01Icon,
  voice: CallIcon,
  heart: FavouriteIcon,
  star: StarIcon,
  infinity: Infinity01Icon,
};

function FeatureIcon({ name, color, size }: { name: HeroIconName; color: string; size: number }) {
  useAppLocale();
  return <AppIcon icon={featureIcons[name]} color={color} size={size} />;
}

function FeatureTile({ feature, size }: { feature: HeroFeature; size: number }) {
  useAppLocale();
  const gradientId = useId();
  return (
    <View style={styles.feature}>
      <View style={[styles.tile, { width: size, height: size, borderRadius: size * 0.3 }]}>
        <Svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          style={StyleSheet.absoluteFill}
          accessible={false}
        >
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0.7" y2="1">
              <Stop offset="0" stopColor={feature.colors[0]} />
              <Stop offset="1" stopColor={feature.colors[1]} />
            </LinearGradient>
          </Defs>
          <Rect width={64} height={64} rx={19} fill={`url(#${gradientId})`} />
        </Svg>
        <FeatureIcon name={feature.icon} color={colors.surface} size={size * 0.5} />
      </View>
      <Text style={styles.featureLabel}>{feature.label}</Text>
    </View>
  );
}

function Decoration({
  icon,
  color,
  background,
  style,
}: {
  icon: HeroIconName;
  color: string;
  background: string;
  style: { top: number; left?: number; right?: number };
}) {
  useAppLocale();
  return (
    <View style={[styles.decoration, { backgroundColor: background }, style]}>
      <FeatureIcon name={icon} color={color} size={22} />
    </View>
  );
}

export function RegistrationHero({ width }: { width: number }) {
  useAppLocale();
  const scale = width / 390;
  return (
    <View style={[styles.hero, { paddingTop: 52 * scale, paddingBottom: 30 * scale }]}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={StyleSheet.absoluteFill}
      >
        {heroDecorations.map((decoration) => (
          <Decoration
            key={decoration.icon}
            icon={decoration.icon}
            color={decoration.color}
            background={decoration.background}
            style={{
              top: decoration.top * scale,
              left: decoration.left === undefined ? undefined : decoration.left * scale,
              right: decoration.right === undefined ? undefined : decoration.right * scale,
            }}
          />
        ))}
        {heroSparkles.map((sparkle) => (
          <Text
            key={`${sparkle.top}-${sparkle.color}`}
            style={[
              styles.sparkle,
              {
                top: sparkle.top * scale,
                left: 'left' in sparkle ? sparkle.left * scale : undefined,
                right: 'right' in sparkle ? sparkle.right * scale : undefined,
                color: sparkle.color,
              },
            ]}
          >
            {symbols.sparkle}
          </Text>
        ))}
      </View>
      <View
        style={[styles.logo, { width: 72 * scale, height: 72 * scale, borderRadius: 21 * scale }]}
      >
        <KanyaMark size={38 * scale} />
      </View>
      <Text
        accessibilityRole="header"
        style={[styles.brand, { fontSize: 29 * scale, lineHeight: 38 * scale }]}
      >
        {brandContent.name}
      </Text>
      <Text style={styles.tagline}>{brandContent.tagline}</Text>
      <View style={styles.features}>
        {heroFeatures.map((feature) => (
          <FeatureTile key={feature.label} feature={feature} size={48 * scale} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    boxShadow: '0px 5px 12px rgba(57, 0, 82, 0.15)',
  },
  brand: {
    fontWeight: '800',
    color: colors.text,
    marginTop: spacing.md,
    letterSpacing: -1,
  },
  tagline: {
    ...typography.label,
    fontWeight: '400',
    color: colors.textSecondary,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  features: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  feature: { alignItems: 'center', gap: spacing.sm },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 6px rgba(57, 0, 82, 0.1)',
  },
  featureLabel: { ...typography.label, fontWeight: '400', color: colors.text },
  decoration: {
    position: 'absolute',
    width: 40,
    height: 42,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkle: { position: 'absolute', fontSize: 20 },
});
