import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/routes';
import { colors, radius, spacing, typography } from '@/shared/theme';

type PaymentsTab = 'wallet' | 'transactions';

const tabs: { id: PaymentsTab; label: string }[] = [
  { id: 'wallet', label: 'Wallet' },
  { id: 'transactions', label: 'Transactions' },
];

export function PaymentsTabBar({ activeTab }: { activeTab: PaymentsTab }) {
  const router = useRouter();

  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {tabs.map((tab) => {
        const selected = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() =>
              router.replace(tab.id === 'wallet' ? APP_ROUTES.wallet : APP_ROUTES.transactions)
            }
            style={[styles.tab, selected && styles.selectedTab]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={[styles.label, selected && styles.selectedLabel]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 58,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.xs,
    borderRadius: radius.xl,
    backgroundColor: colors.secondaryLight,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
  },
  selectedTab: { backgroundColor: colors.primary },
  label: { ...typography.label, color: colors.secondary, fontSize: 15 },
  selectedLabel: { color: colors.surface },
});
