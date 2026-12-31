import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { useEffect } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { useAppAlert } from '@/shared/AlertProvider';
import { AppHeader } from '@/shared/components/AppHeader';
import { Button } from '@/shared/components/Button';
import { IconBubble } from '@/shared/components/IconBubble';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { ProfileGlyph } from '@/shared/profile/components/ProfileGlyph';
import { colors, elevation, radius, spacing, typography } from '@/shared/theme';
import { getReferralSummary, type ReferralMilestone } from './referralApi';

function requirement(rule: ReferralMilestone) {
  switch (rule.milestone) {
    case 'signup':
      return 'Verify a new Kanya account and choose this role.';
    case 'onboarding':
      return 'Finish setting up a new Kanya account.';
    case 'purchase':
      return 'Complete a verified coin purchase.';
    case 'calls':
      return `Complete ${rule.requiredCalls} one-to-one ${rule.requiredCalls === 1 ? 'call' : 'calls'} of at least ${rule.minimumCallSeconds} seconds each.`;
  }
}

function rewardLabel(amount: number, creator: boolean) {
  return creator
    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount / 100)
    : `${amount.toLocaleString('en-IN')} ${amount === 1 ? 'coin' : 'coins'}`;
}

export function ReferralScreen() {
  const queryClient = useQueryClient();
  const focused = useIsFocused();
  const { data: session } = useAuthSession();
  const showAlert = useAppAlert();
  const summary = useQuery({
    queryKey: ['payments', 'referrals', session?.user.id],
    queryFn: () => {
      if (!session) throw new Error('Sign in to view referrals.');
      return getReferralSummary(session, (next) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, next),
      );
    },
    enabled: Boolean(session && focused),
    refetchInterval: 15_000,
  });
  const data = summary.data;
  const code = data?.code;
  const userId = session?.user.id;
  const paidCount = data?.paidCount ?? 0;
  useEffect(() => {
    if (!userId || !paidCount) return;
    for (const key of ['wallet', 'transactions', 'creator-earnings']) {
      void queryClient.invalidateQueries({ queryKey: ['payments', key, userId], exact: true });
    }
  }, [paidCount, queryClient, userId]);
  const creator = data?.role === 'CREATOR';
  const hasActiveRule = data?.rules.some((rule) => rule.enabled);
  const reward = (amount: number) => rewardLabel(amount, creator);

  async function shareInvite(code: string) {
    const link = data?.shareUrl;
    const eligibleRoles = (data?.rules ?? [])
      .filter((rule) => rule.enabled)
      .map((rule) => {
        const audience = rule.inviteeRole === 'CREATOR' ? 'New creators' : 'New clients';
        return `${audience}: ${requirement(rule)}`;
      });
    try {
      await Share.share({
        message: [
          `Join me on Kanya and enter my invite code ${code} when you sign up.`,
          ...eligibleRoles,
          ...(link ? [link] : []),
        ].join('\n\n'),
      });
    } catch {
      showAlert(
        'Could not share invite',
        'You can share the invite code with your friend directly.',
      );
    }
  }

  return (
    <Screen variant="full">
      <AppHeader icon="back" title="Refer & Earn" />
      <View style={styles.content}>
        {summary.isPending && session ? (
          <LoadingIndicator />
        ) : !data ? (
          <View style={styles.card}>
            <Text style={styles.body}>Could not load your referrals.</Text>
            <Button label="Try again" variant="outline" onPress={() => void summary.refetch()} />
          </View>
        ) : (
          <>
            <View style={[styles.card, styles.hero]}>
              <IconBubble size={48} color={colors.surface}>
                <ProfileGlyph name="refer" size={24} color={colors.secondary} />
              </IconBubble>
              <Text accessibilityRole="header" style={styles.heroTitle}>
                {hasActiveRule ? 'Invite a friend to Kanya' : 'Invites are paused'}
              </Text>
              <Text style={styles.body}>
                {hasActiveRule
                  ? 'Share your code with a new member. Your reward depends on the role they choose and the requirement below.'
                  : 'You can still check the progress of referrals you already started.'}
              </Text>
              {code && (
                <>
                  <View style={styles.code}>
                    <Text style={styles.body}>Your invite code</Text>
                    <Text selectable style={styles.codeText}>
                      {code}
                    </Text>
                  </View>
                  <Button label="Share invite" onPress={() => void shareInvite(code)} />
                </>
              )}
            </View>

            {hasActiveRule && (
              <View style={styles.card}>
                <Text accessibilityRole="header" style={styles.heading}>
                  How you earn
                </Text>
                {data.rules.map((rule) => (
                  <View key={rule.inviteeRole} style={styles.audienceRule}>
                    <View style={styles.row}>
                      <Text style={styles.heading}>
                        {rule.inviteeRole === 'CREATOR' ? 'New creator' : 'New client'}
                      </Text>
                      <Text style={styles.total}>
                        {rule.enabled ? reward(rule.rewardAmount) : 'Paused'}
                      </Text>
                    </View>
                    <Text style={styles.body}>
                      {rule.enabled ? requirement(rule) : 'No reward for new invites in this role.'}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.card}>
              <Text accessibilityRole="header" style={styles.heading}>
                Referral activity
              </Text>
              <Text style={styles.body}>
                {data.pendingCount} pending · {data.paidCount} credited
              </Text>
              {data.awaitingRoleCount > 0 && (
                <Text style={styles.body}>{data.awaitingRoleCount} waiting to choose a role</Text>
              )}
              <Text style={styles.total}>{reward(data.totalEarned)} earned</Text>
            </View>

            {data.referrals.length === 0 ? (
              <View style={styles.card}>
                <Text style={styles.body}>
                  {data.awaitingRoleCount > 0
                    ? 'You can track each referral here once your friend chooses a role.'
                    : 'Your referrals will appear here after a friend signs up with your code and chooses an eligible role.'}
                </Text>
              </View>
            ) : (
              data.referrals.map((entry) => (
                <View key={entry.id} style={styles.card}>
                  <View style={styles.row}>
                    <Text style={styles.heading}>
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </Text>
                    <Text style={entry.paidAt ? styles.credited : styles.pending}>
                      {entry.paidAt ? 'Credited' : 'Pending'}
                    </Text>
                  </View>
                  {entry.inviteeRole && (
                    <Text style={styles.heading}>
                      {entry.inviteeRole === 'CREATOR' ? 'New creator' : 'New client'}
                    </Text>
                  )}
                  <Text style={styles.body}>
                    {reward(entry.rewardAmount)} · {requirement(entry)}
                  </Text>
                  {!entry.paidAt && entry.milestone === 'calls' && (
                    <Text style={styles.body}>
                      {entry.progress} of {entry.requiredCalls} calls completed
                    </Text>
                  )}
                </View>
              ))
            )}
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
  card: {
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.raised,
  },
  hero: { backgroundColor: colors.secondaryLight },
  audienceRule: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  heroTitle: { ...typography.heading, color: colors.secondary },
  heading: { ...typography.label, color: colors.text },
  body: { ...typography.body, color: '#575363' },
  code: { padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface },
  codeText: { ...typography.heading, fontSize: 20, color: colors.secondary },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  total: { ...typography.label, color: colors.secondary },
  credited: { ...typography.label, color: '#087650' },
  pending: { ...typography.label, color: '#875209' },
});
