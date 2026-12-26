import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/shared/components/Button';
import { AppHeader } from '@/shared/components/AppHeader';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { useCoinPackages } from '@/shared/wallet/hooks/useWalletData';
import { colors, radius, spacing, typography } from '@/shared/theme';

export function CoinPackagesScreen() {
  const router = useRouter();
  const packages = useCoinPackages();
  if (packages.isPending) return <LoadingIndicator />;

  return (
    <Screen
      variant="full"
      edges={['top', 'left', 'right']}
      backgroundColor={colors.background}
      contentContainerStyle={styles.content}
    >
      <AppHeader
        icon="back"
        title="Choose your coins"
        subtitle="Pick a package that works for you. Bonus coins are included automatically."
        onBack={() => router.back()}
        style={styles.appHeader}
      />
      {packages.isError ? (
        <View style={styles.errorCard}>
          <Text style={styles.error}>Could not load coin packages.</Text>
          <Button label="Try again" onPress={() => void packages.refetch()} />
        </View>
      ) : (
        <View style={styles.packageList}>
          {packages.data?.map((item, index) => (
            <View key={item.id} style={[styles.packageCard, index === 1 && styles.featuredCard]}>
              {index === 1 ? <Text style={styles.popular}>MOST POPULAR</Text> : null}
              <View style={styles.packageTop}>
                <View>
                  <Text style={styles.packageName}>{item.name}</Text>
                  <Text style={styles.totalCoins}>{item.totalCoins} coins</Text>
                </View>
                <Text style={styles.price}>₹{item.priceInr}</Text>
              </View>
              <View style={styles.divider} />
              <Text style={styles.breakdown}>
                {item.baseCoins} base coins
                {item.bonusCoins ? `  +  ${item.bonusCoins} bonus coins` : ''}
              </Text>
              <Button label="Payments coming soon" disabled />
            </View>
          ))}
        </View>
      )}
      <Text style={styles.note}>
        Secure coin purchases will be enabled after the payment provider is connected.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'stretch',
    gap: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  appHeader: { marginHorizontal: -spacing.lg, marginTop: -spacing.xl },
  packageList: { gap: spacing.lg },
  packageCard: {
    gap: spacing.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  featuredCard: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  popular: {
    ...typography.caption,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    color: colors.surface,
    backgroundColor: colors.primary,
    fontWeight: '700',
  },
  packageTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  packageName: { ...typography.label, color: colors.secondary, fontSize: 18 },
  totalCoins: { ...typography.heading, marginTop: spacing.xs, color: colors.text, fontSize: 25 },
  price: { ...typography.heading, color: colors.primary, fontSize: 22 },
  divider: { height: 1, backgroundColor: colors.border },
  breakdown: { ...typography.body, color: colors.textSecondary },
  note: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', lineHeight: 18 },
  errorCard: {
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  error: { ...typography.body, color: colors.error },
});
