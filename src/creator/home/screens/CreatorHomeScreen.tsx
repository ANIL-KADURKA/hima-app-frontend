import { i18n, useAppLocale } from '@/shared/i18n';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  formatCreatorEarnings,
  useCreatorEarnings,
} from '@/creator/earnings/hooks/useCreatorEarnings';
import { useRecentCreators } from '@/creator/home/hooks/useRecentCreators';
import { APP_ROUTES } from '@/routes';
import { useRecentCalls } from '@/shared/calls/hooks/useRecentCalls';
import { HomeBrandHeader } from '@/shared/components/HomeBrandHeader';
import { useProfilePreferences } from '@/shared/profile/hooks/useProfilePreferences';
import { DirectoryPortrait } from '@/shared/social/components/DirectoryPortrait';
import { getUserDisplayName } from '@/shared/social/utils/publicProfile';
import { elevation } from '@/shared/theme';
import { CreatorDashboardIcon } from '../components/CreatorDashboardIcon';

const pink = '#F80082';
const purple = '#9823AE';
const green = '#058662';
const ink = '#111114';
const muted = '#707176';
const tiers = [
  { hours: 3, amount: 50, medal: '🥉', color: '#996126' },
  { hours: 4, amount: 150, medal: '🥈', color: '#657387' },
  { hours: 6, amount: 300, medal: '🥇', color: '#94710A' },
] as const;

function joinedLabel(joinedAt: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(joinedAt)) / 60_000));
  if (minutes < 1) return i18n.t('ui.CreatorHomeScreen.just.now');
  if (minutes < 60) return i18n.t('creator.joined.minutesAgo', { count: minutes });
  if (minutes < 1_440)
    return i18n.t('creator.joined.hoursAgo', { count: Math.floor(minutes / 60) });
  return i18n.t('creator.joined.daysAgo', { count: Math.floor(minutes / 1_440) });
}

function ProgressRow({
  label,
  value,
  progress,
}: {
  label: string;
  value: string;
  progress: number;
}) {
  useAppLocale();
  return (
    <View style={styles.progressRow}>
      <View style={styles.spaceBetween}>
        <View style={styles.progressLabel}>
          <View style={[styles.dot, progress > 0 && styles.activeDot]} />
          <Text style={styles.progressTitle}>{label}</Text>
        </View>
        <Text style={styles.progressValue}>{value}</Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(1, progress) * 100) }}
        style={styles.progressTrack}
      >
        <View style={[styles.progressFill, { width: `${Math.min(progress, 1) * 100}%` }]} />
      </View>
    </View>
  );
}

export function CreatorHomeScreen() {
  useAppLocale();
  const router = useRouter();
  const earnings = useCreatorEarnings();
  const history = useRecentCalls('all');
  const creators = useRecentCreators();
  const { preferencesQuery, availabilityMutation } = useProfilePreferences();
  const [refreshing, setRefreshing] = useState(false);

  const startOfToday = new Date().setHours(0, 0, 0, 0);
  const now = new Date();
  const bonusStart = new Date(now);
  bonusStart.setHours(3, 0, 0, 0);
  if (now < bonusStart) bonusStart.setDate(bonusStart.getDate() - 1);
  const completed = (history.data ?? []).filter((call) => call.durationSeconds > 0);
  const sessionsToday = completed.filter((call) => Date.parse(call.createdAt) >= startOfToday);
  const bonusCalls = completed.filter((call) => Date.parse(call.createdAt) >= bonusStart.getTime());
  const qualifying = bonusCalls.filter((call) => call.durationSeconds > 120);
  const minutes = Math.floor(qualifying.reduce((sum, call) => sum + call.durationSeconds, 0) / 60);
  const quality = bonusCalls.length ? qualifying.length / bonusCalls.length : 0;
  const target = tiers.find(({ hours }) => minutes < hours * 60) ?? tiers[tiers.length - 1];
  const balancePaise = earnings.data?.balancePaise;
  const balanceText = balancePaise === undefined ? undefined : formatCreatorEarnings(balancePaise);

  async function refresh() {
    setRefreshing(true);
    try {
      await Promise.all([
        earnings.refetch(),
        history.refetch(),
        creators.refetch(),
        preferencesQuery.refetch(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <HomeBrandHeader
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              balanceText === undefined
                ? i18n.t('ui.creator.earnings.screen.earnings')
                : i18n.t('ui.creator.home.screen.earnings.balancetext', {
                    balanceText: String(balanceText),
                  })
            }
            onPress={() => router.push(APP_ROUTES.creatorEarnings)}
            style={styles.balance}
          >
            <Text style={styles.balanceText}>{balanceText ?? '—'}</Text>
          </Pressable>
        }
      />

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            tintColor={pink}
          />
        }
      >
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            {i18n.t('ui.creator.home.screen.availability.status')}
          </Text>
          <Text style={styles.subtitle}>
            {i18n.t('ui.creator.home.screen.set.your.call.availability')}
          </Text>
          <View style={styles.availabilityRows}>
            {(['audio', 'video'] as const).map((type) => {
              const audio = type === 'audio';
              const label = audio ? i18n.t('calls.audio') : i18n.t('calls.video');
              const saved = audio
                ? preferencesQuery.data?.audioCallsEnabled
                : preferencesQuery.data?.videoCallsEnabled;
              const pending =
                availabilityMutation.isPending && availabilityMutation.variables.type === type;
              return (
                <View key={type} style={styles.availabilityRow}>
                  <View
                    style={[styles.availabilityIcon, audio ? styles.pinkIcon : styles.purpleIcon]}
                  >
                    <CreatorDashboardIcon name={type} color={audio ? pink : purple} size={25} />
                  </View>
                  <View style={styles.rowCopy}>
                    <Text style={styles.rowTitle}>{label}</Text>
                    <Text style={styles.subtitle}>
                      {i18n.t('ui.creator.home.screen.toggle')}
                      {type}
                      {i18n.t('ui.creator.home.screen.call.availability')}
                    </Text>
                  </View>
                  <Switch
                    accessibilityLabel={i18n.t('ui.creator.home.screen.label.call.availability', {
                      label: String(label),
                    })}
                    disabled={saved == null || availabilityMutation.isPending}
                    onValueChange={(enabled) => availabilityMutation.mutate({ type, enabled })}
                    thumbColor="#FFFFFF"
                    trackColor={{ false: '#DAD8DF', true: audio ? pink : purple }}
                    ios_backgroundColor="#DAD8DF"
                    value={pending ? availabilityMutation.variables.enabled : Boolean(saved)}
                  />
                </View>
              );
            })}
          </View>
          {(preferencesQuery.isError ||
            (preferencesQuery.data && preferencesQuery.data.audioCallsEnabled === null)) && (
            <Text accessibilityRole="alert" style={styles.error}>
              {i18n.t('ui.creator.home.screen.call.availability.could.not.be.loaded')}
            </Text>
          )}
          {availabilityMutation.isError && (
            <Text accessibilityRole="alert" style={styles.error}>
              {i18n.t('ui.creator.home.screen.could.not.update.call.availability.try.again')}
            </Text>
          )}
        </View>

        <View style={styles.tip}>
          <CreatorDashboardIcon name="tip" color="#A97018" size={23} />
          <Text style={styles.tipText}>
            {i18n.t('ui.creator.home.screen.if.you.are.not.available.please.disable.audio.or')}
          </Text>
        </View>

        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>
            {i18n.t('ui.creator.home.screen.today.apos.s.activity')}
          </Text>
          <Text style={styles.subtitle}>
            {i18n.t('ui.creator.home.screen.your.performance.summary.for.today')}
          </Text>
          <View style={styles.activityRows}>
            <View style={styles.activityRow}>
              <View style={[styles.activityIcon, styles.greenIcon]}>
                <CreatorDashboardIcon name="wallet" color={green} />
              </View>
              <Text style={styles.activityLabel}>
                {i18n.t('ui.creator.home.screen.call.earnings')}
              </Text>
              <Text
                accessibilityLabel={i18n.t('ui.creator.home.screen.call.earnings.unavailable')}
                style={[styles.activityValue, { color: green }]}
              >
                —
              </Text>
            </View>
            <View style={styles.activityRow}>
              <View style={[styles.activityIcon, styles.pinkIcon]}>
                <CreatorDashboardIcon name="audio" color={pink} />
              </View>
              <Text style={styles.activityLabel}>
                {i18n.t('ui.creator.home.screen.total.sessions')}
              </Text>
              <Text style={[styles.activityValue, { color: pink }]}>
                {history.data ? sessionsToday.length : '—'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.spaceBetween}>
            <Text accessibilityRole="header" style={styles.heading}>
              {i18n.t('ui.creator.home.screen.daily.bonus')}
            </Text>
            <Text style={styles.bonusBadge}>{i18n.t('ui.creator.home.screen.preview')}</Text>
          </View>
          <View style={[styles.spaceBetween, styles.bonusSummary]}>
            <View style={styles.rowCopy}>
              <Text style={styles.bonusMinutes}>{history.data ? `${minutes}m` : '—'}</Text>
              <Text style={styles.smallMuted}>
                {i18n.t('ui.creator.home.screen.talk.time.calls.over.2.min.only')}
              </Text>
            </View>
            <Text style={styles.targetBadge}>
              {target.hours * 60}
              {i18n.t('ui.creator.home.screen.min')}
              {target.medal} ₹{target.amount}
            </Text>
          </View>
          <View style={styles.tierRow}>
            {tiers.map(({ hours, amount, medal, color }) => (
              <View key={hours} style={styles.tier}>
                <Text style={styles.medal}>{medal}</Text>
                <Text style={styles.tierHours}>
                  {hours}
                  {i18n.t('ui.creator.home.screen.hrs')}
                </Text>
                <Text style={[styles.tierAmount, { color }]}>₹{amount}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.smallMuted, styles.centered]}>
            {i18n.t('ui.creator.home.screen.every.tier.also.needs.60.quality')}
          </Text>
          <View style={styles.progressCard}>
            <ProgressRow
              label={i18n.t('ui.creator.home.screen.talk.time')}
              value={`${history.data ? `${minutes}m` : '—'} of ${target.hours}h`}
              progress={minutes / (target.hours * 60)}
            />
            <ProgressRow
              label={i18n.t('ui.creator.home.screen.calls.over.2.min')}
              value={`${bonusCalls.length ? `${Math.round(quality * 100)}%` : '—'} · need 60%`}
              progress={quality / 0.6}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate(APP_ROUTES.creatorRecent)}
              style={[styles.spaceBetween, styles.progressLink]}
            >
              <Text style={styles.progressTitle}>
                {qualifying.length
                  ? i18n.t('ui.CreatorHomeScreen.view.recent.calls')
                  : i18n.t('ui.CreatorHomeScreen.take.your.first.call.past.2.min.to.start')}
              </Text>
              <CreatorDashboardIcon name="arrow" color="#8290A2" size={16} />
            </Pressable>
          </View>
          <Text style={[styles.smallMuted, styles.bonusFootnote]}>
            {i18n.t('ui.creator.home.screen.resets.at.3.am.bonus.payouts.are.unavailable')}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.spaceBetween}>
            <Text accessibilityRole="header" style={styles.heading}>
              {i18n.t('ui.creator.home.screen.creators.joining.now')}
            </Text>
            {Boolean(creators.data?.length) && (
              <Text style={styles.joinBadge}>
                {creators.data?.length}
                {i18n.t('ui.creator.home.screen.recent')}
              </Text>
            )}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}
          >
            {creators.data?.map((creator) => {
              const name = getUserDisplayName(creator);
              return (
                <Pressable
                  key={creator.id}
                  accessibilityRole="button"
                  accessibilityLabel={i18n.t('social.home.viewProfile', { name: String(name) })}
                  onPress={() => router.push(APP_ROUTES.publicProfile('creator', creator.id))}
                  style={styles.creator}
                >
                  <View style={styles.avatarRing}>
                    <DirectoryPortrait user={creator} size={52} />
                  </View>
                  <Text numberOfLines={1} style={styles.creatorName}>
                    {name}
                  </Text>
                  <Text style={styles.joined}>{i18n.t('ui.creator.home.screen.joined')}</Text>
                  <Text style={styles.smallMuted}>{joinedLabel(creator.joinedAt)}</Text>
                </Pressable>
              );
            })}
            {!creators.data?.length && (
              <Text style={styles.subtitle}>
                {creators.isPending
                  ? i18n.t('ui.CreatorHomeScreen.loading.creators')
                  : creators.isError
                    ? i18n.t('ui.CreatorHomeScreen.could.not.load.recent.creators')
                    : i18n.t('ui.CreatorHomeScreen.new.creators.will.appear.here')}
              </Text>
            )}
          </ScrollView>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(APP_ROUTES.creatorEarnings)}
          style={styles.earnings}
        >
          <Text style={styles.earningsTitle}>{i18n.t('ui.creator.earnings.screen.earnings')}</Text>
          <Text style={styles.earningsDetails}>{i18n.t('ui.creator.home.screen.details')}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F5F7' },
  balance: {
    minWidth: 47,
    minHeight: 39,
    paddingHorizontal: 10,
    gap: 4,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: pink,
    boxShadow: elevation.low,
  },
  balanceText: { color: 'white', fontWeight: '800', fontSize: 14 },
  body: { backgroundColor: '#F4F5F7' },
  content: { padding: 16, gap: 18, paddingBottom: 25 },
  card: {
    backgroundColor: 'white',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 17,
    boxShadow: elevation.raised,
  },
  heading: {
    color: ink,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
    letterSpacing: -0.35,
    flexShrink: 1,
  },
  subtitle: { color: muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  availabilityRows: {
    gap: 10,
    marginTop: 17,
  },
  availabilityRow: {
    minHeight: 72,
    gap: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: 22,
    backgroundColor: '#FAF9FB',
    boxShadow: elevation.low,
  },
  availabilityIcon: {
    width: 43,
    height: 43,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinkIcon: { backgroundColor: '#FCE1EF' },
  purpleIcon: { backgroundColor: '#F4E7FA' },
  greenIcon: { backgroundColor: '#E7F8EC' },
  rowCopy: { flex: 1 },
  rowTitle: { color: ink, fontSize: 15, fontWeight: '700' },
  error: { color: '#B83256', fontSize: 12 },
  tip: {
    backgroundColor: '#FEFAE8',
    borderRadius: 24,
    boxShadow: elevation.low,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 15,
  },
  tipText: { flex: 1, color: '#805023', fontSize: 12, lineHeight: 17 },
  activityRows: {
    paddingTop: 9,
    marginTop: 10,
    gap: 8,
  },
  activityRow: {
    minHeight: 51,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 9,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF9FB',
    boxShadow: elevation.low,
    borderRadius: 28,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityLabel: { flex: 1, color: '#5D5F66', fontSize: 13, fontWeight: '600' },
  activityValue: { paddingRight: 3, fontSize: 16, fontWeight: '800' },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bonusBadge: {
    borderRadius: 14,
    backgroundColor: '#FCE3EF',
    color: '#A6195D',
    paddingHorizontal: 9,
    paddingVertical: 5,
    fontSize: 8,
    fontWeight: '800',
    overflow: 'hidden',
  },
  bonusSummary: { marginTop: 18, marginBottom: 18 },
  bonusMinutes: { color: ink, fontSize: 22, fontWeight: '800', marginBottom: 5 },
  smallMuted: { fontSize: 10, lineHeight: 14, color: muted },
  targetBadge: {
    borderRadius: 16,
    backgroundColor: '#FFF0BF',
    color: '#614805',
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 7,
    overflow: 'hidden',
  },
  tierRow: {
    flexDirection: 'row',
    paddingTop: 17,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E9E9EB',
  },
  tier: { flex: 1, alignItems: 'center', gap: 4 },
  medal: { fontSize: 20 },
  tierHours: { color: '#313246', fontSize: 10, fontWeight: '700' },
  tierAmount: { fontSize: 11, fontWeight: '800' },
  centered: { textAlign: 'center', marginTop: 10 },
  progressCard: {
    backgroundColor: '#F6F7FC',
    borderRadius: 20,
    boxShadow: elevation.low,
    paddingHorizontal: 12,
    marginTop: 14,
  },
  progressRow: { paddingTop: 13, gap: 8 },
  progressLabel: { gap: 6, flexDirection: 'row', alignItems: 'center' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#C6CAD7' },
  activeDot: { backgroundColor: pink },
  progressTitle: { flexShrink: 1, color: '#343549', fontSize: 11, fontWeight: '600' },
  progressValue: { fontSize: 10, color: '#636D7E' },
  progressTrack: { height: 5, overflow: 'hidden', borderRadius: 4, backgroundColor: '#EDEEF3' },
  progressFill: { height: '100%', backgroundColor: pink, borderRadius: 4 },
  progressLink: {
    minHeight: 39,
    marginTop: 11,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#DFE1EA',
  },
  bonusFootnote: { marginTop: 10, textAlign: 'center' },
  joinBadge: {
    borderRadius: 18,
    backgroundColor: '#E4F5E9',
    color: green,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  carousel: { gap: 18, paddingTop: 17, paddingBottom: 3 },
  creator: { width: 83, alignItems: 'center', gap: 4 },
  avatarRing: {
    width: 63,
    height: 63,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#DB65B2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  creatorName: { maxWidth: '100%', color: ink, fontSize: 12, fontWeight: '700' },
  joined: { color: green, fontSize: 10, fontWeight: '600' },
  earnings: {
    minHeight: 118,
    borderRadius: 16,
    backgroundColor: '#361153',
    boxShadow: elevation.raised,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  earningsTitle: { color: 'white', fontSize: 35, fontWeight: '900', letterSpacing: -1 },
  earningsDetails: { color: '#FF4AA6', fontSize: 25, fontWeight: '800', fontStyle: 'italic' },
});
