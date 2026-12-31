import { i18n, useAppLocale } from '@/shared/i18n';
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
      return i18n.t('ui.referral.screen.verify.a.new.kanya.account.and.choose.this.role');
    case 'onboarding':
      return i18n.t('ui.referral.screen.finish.setting.up.a.new.kanya.account');
    case 'purchase':
      return i18n.t('ui.referral.screen.complete.a.verified.coin.purchase');
    case 'calls':
      return i18n.t('ui.referral.screen.complete.requiredcalls.one.to.one.value2.of.at.least', {
        requiredCalls: String(rule.requiredCalls),
        value2: rule.requiredCalls === 1 ? i18n.t('common.call') : i18n.t('common.calls'),
        minimumCallSeconds: String(rule.minimumCallSeconds),
      });
  }
}

function rewardLabel(amount: number, creator: boolean) {
  return creator
    ? new Intl.NumberFormat(i18n.locale, { style: 'currency', currency: 'INR' }).format(
        amount / 100,
      )
    : amount === 1
      ? i18n.t('common.oneCoin', { amount: amount.toLocaleString(i18n.locale) })
      : i18n.t('common.coins', { amount: amount.toLocaleString(i18n.locale) });
}

export function ReferralScreen() {
  useAppLocale();
  const queryClient = useQueryClient();
  const focused = useIsFocused();
  const { data: session } = useAuthSession();
  const showAlert = useAppAlert();
  const summary = useQuery({
    queryKey: ['payments', 'referrals', session?.user.id],
    queryFn: () => {
      if (!session) throw new Error(i18n.t('ui.referral.screen.sign.in.to.view.referrals'));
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
        const audience =
          rule.inviteeRole === 'CREATOR'
            ? i18n.t('ui.ReferralScreen.new.creators')
            : i18n.t('ui.ReferralScreen.new.clients');
        return `${audience}: ${requirement(rule)}`;
      });
    try {
      await Share.share({
        message: [
          i18n.t('referral.shareMessage', { code }),
          ...eligibleRoles,
          ...(link ? [link] : []),
        ].join('\n\n'),
      });
    } catch {
      showAlert(
        i18n.t('ui.referral.screen.could.not.share.invite'),
        i18n.t('ui.referral.screen.you.can.share.the.invite.code.with.your.friend'),
      );
    }
  }

  return (
    <Screen variant="full">
      <AppHeader icon="back" title={i18n.t('profile.shortcut.refer')} />
      <View style={styles.content}>
        {summary.isPending && session ? (
          <LoadingIndicator />
        ) : !data ? (
          <View style={styles.card}>
            <Text style={styles.body}>
              {i18n.t('ui.referral.screen.could.not.load.your.referrals')}
            </Text>
            <Button
              label={i18n.t('account.retry')}
              variant="outline"
              onPress={() => void summary.refetch()}
            />
          </View>
        ) : (
          <>
            <View style={[styles.card, styles.hero]}>
              <IconBubble size={48} color={colors.surface}>
                <ProfileGlyph name="refer" size={24} color={colors.secondary} />
              </IconBubble>
              <Text accessibilityRole="header" style={styles.heroTitle}>
                {hasActiveRule
                  ? i18n.t('ui.ReferralScreen.invite.a.friend.to.kanya')
                  : i18n.t('ui.ReferralScreen.invites.are.paused')}
              </Text>
              <Text style={styles.body}>
                {hasActiveRule
                  ? i18n.t('ui.ReferralScreen.share.your.code.with.a.new.member.your.reward')
                  : i18n.t('ui.ReferralScreen.you.can.still.check.the.progress.of.referrals.you')}
              </Text>
              {code && (
                <>
                  <View style={styles.code}>
                    <Text style={styles.body}>{i18n.t('ui.referral.screen.your.invite.code')}</Text>
                    <Text selectable style={styles.codeText}>
                      {code}
                    </Text>
                  </View>
                  <Button
                    label={i18n.t('ui.referral.screen.share.invite')}
                    onPress={() => void shareInvite(code)}
                  />
                </>
              )}
            </View>

            {hasActiveRule && (
              <View style={styles.card}>
                <Text accessibilityRole="header" style={styles.heading}>
                  {i18n.t('ui.referral.screen.how.you.earn')}
                </Text>
                {data.rules.map((rule) => (
                  <View key={rule.inviteeRole} style={styles.audienceRule}>
                    <View style={styles.row}>
                      <Text style={styles.heading}>
                        {rule.inviteeRole === 'CREATOR'
                          ? i18n.t('ui.ReferralScreen.new.creator')
                          : i18n.t('ui.ReferralScreen.new.client')}
                      </Text>
                      <Text style={styles.total}>
                        {rule.enabled ? reward(rule.rewardAmount) : 'Paused'}
                      </Text>
                    </View>
                    <Text style={styles.body}>
                      {rule.enabled
                        ? requirement(rule)
                        : i18n.t('ui.ReferralScreen.no.reward.for.new.invites.in.this.role')}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.card}>
              <Text accessibilityRole="header" style={styles.heading}>
                {i18n.t('ui.referral.screen.referral.activity')}
              </Text>
              <Text style={styles.body}>
                {data.pendingCount}
                {i18n.t('ui.referral.screen.pending')}
                {data.paidCount}
                {i18n.t('ui.referral.screen.credited')}
              </Text>
              {data.awaitingRoleCount > 0 && (
                <Text style={styles.body}>
                  {data.awaitingRoleCount}
                  {i18n.t('ui.referral.screen.waiting.to.choose.a.role')}
                </Text>
              )}
              <Text style={styles.total}>
                {reward(data.totalEarned)}
                {i18n.t('ui.referral.screen.earned')}
              </Text>
            </View>

            {data.referrals.length === 0 ? (
              <View style={styles.card}>
                <Text style={styles.body}>
                  {data.awaitingRoleCount > 0
                    ? i18n.t('ui.ReferralScreen.you.can.track.each.referral.here.once.your.friend')
                    : i18n.t(
                        'ui.ReferralScreen.your.referrals.will.appear.here.after.a.friend.signs',
                      )}
                </Text>
              </View>
            ) : (
              data.referrals.map((entry) => (
                <View key={entry.id} style={styles.card}>
                  <View style={styles.row}>
                    <Text style={styles.heading}>
                      {new Date(entry.createdAt).toLocaleDateString(i18n.locale)}
                    </Text>
                    <Text style={entry.paidAt ? styles.credited : styles.pending}>
                      {entry.paidAt
                        ? i18n.t('referrals.status.credited')
                        : i18n.t('referrals.status.pending')}
                    </Text>
                  </View>
                  {entry.inviteeRole && (
                    <Text style={styles.heading}>
                      {entry.inviteeRole === 'CREATOR'
                        ? i18n.t('ui.ReferralScreen.new.creator')
                        : i18n.t('ui.ReferralScreen.new.client')}
                    </Text>
                  )}
                  <Text style={styles.body}>
                    {reward(entry.rewardAmount)} · {requirement(entry)}
                  </Text>
                  {!entry.paidAt && entry.milestone === 'calls' && (
                    <Text style={styles.body}>
                      {entry.progress}
                      {i18n.t('ui.referral.screen.of')}
                      {entry.requiredCalls}
                      {i18n.t('ui.referral.screen.calls.completed')}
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
