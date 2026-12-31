import { useAppLocale } from '@/shared/i18n';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/shared/components/AppHeader';
import { IconBubble } from '@/shared/components/IconBubble';
import { Screen } from '@/shared/components/Screen';
import { ProfileGlyph } from '@/shared/profile/components/ProfileGlyph';
import { policies, type PolicyKey } from '@/shared/profile/content/policies';
import { colors, elevation, radius, spacing, typography } from '@/shared/theme';

export function PolicyScreen({ policy }: { policy: PolicyKey }) {
  useAppLocale();
  const document = policies[policy];

  return (
    <Screen variant="full" maxWidth={620}>
      <AppHeader icon="back" title={document.title} />

      <View style={styles.content}>
        <View style={[styles.summary, { backgroundColor: document.tint }]}>
          <IconBubble size={52} color={colors.surface}>
            <ProfileGlyph name={document.icon} size={27} color={document.accent} />
          </IconBubble>
          <Text style={styles.summaryText}>{document.summary}</Text>
        </View>

        {document.sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text accessibilityRole="header" style={styles.heading}>
              {section.title}
            </Text>
            {section.paragraphs.map((paragraph) => (
              <Text key={paragraph} style={styles.paragraph}>
                {paragraph}
              </Text>
            ))}
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  summary: {
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
    boxShadow: elevation.raised,
  },
  summaryText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '500',
  },
  section: {
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.low,
  },
  heading: {
    ...typography.label,
    color: colors.text,
    fontSize: 17,
    lineHeight: 23,
  },
  paragraph: {
    ...typography.body,
    color: '#575363',
  },
});
