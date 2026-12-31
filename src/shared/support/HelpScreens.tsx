import { i18n, useAppLocale } from '@/shared/i18n';
import {
  Add01Icon,
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  CustomerSupportIcon,
  File01Icon,
  LockKeyholeIcon,
  Sent02Icon,
  Ticket01Icon,
} from '@hugeicons/core-free-icons';
import * as Crypto from 'expo-crypto';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { APP_ROUTES } from '@/routes';
import { useAppAlert } from '@/shared/AlertProvider';
import { isJsonRecord, requestAuthenticatedJson } from '@/shared/api/apiClient';
import { getApiBaseUrl } from '@/shared/api/config';
import { AppHeader } from '@/shared/components/AppHeader';
import { AppChevronIcon } from '@/shared/components/AppChevronIcon';
import { AppIcon } from '@/shared/components/AppIcon';
import { Button } from '@/shared/components/Button';
import { IconBubble } from '@/shared/components/IconBubble';
import { LoadingIndicator } from '@/shared/components/LoadingIndicator';
import { Screen } from '@/shared/components/Screen';
import { TextField } from '@/shared/components/TextField';
import { colors, elevation, radius, spacing, typography } from '@/shared/theme';
import type { JsonValue } from '@/shared/utils/json';
import { getSupportSession, setSupportToken } from './supportSession';

type Write = { method: 'POST'; body: JsonValue };

class SupportVerificationRequiredError extends Error {}

function useHelpApi() {
  const { data: session, isPending } = useAuthSession();
  const client = useQueryClient();
  const limitedSession = session ? null : getSupportSession();

  async function request(path: string, write?: Write): Promise<JsonValue> {
    if (session) {
      return requestAuthenticatedJson(
        session,
        path,
        (next) => client.setQueryData(AUTH_QUERY_KEYS.session, next),
        write,
      );
    }
    if (!limitedSession || !path.startsWith('/users/me/support/')) {
      throw new SupportVerificationRequiredError(
        i18n.t('ui.help.screens.verify.your.account.to.use.support'),
      );
    }
    const base = getApiBaseUrl();
    if (!base) throw new Error(i18n.t('ui.help.screens.support.is.unavailable.right.now'));
    const response = await fetch(`${base}${path}`, {
      method: write?.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Support ${limitedSession.token}`,
        ...(write ? { 'Content-Type': 'application/json' } : {}),
      },
      body: write ? JSON.stringify(write.body) : undefined,
    });
    if (response.status === 401 || response.status === 403) {
      setSupportToken(null);
      throw new SupportVerificationRequiredError(
        i18n.t('ui.help.screens.verify.your.account.again.to.use.support'),
      );
    }
    if (!response.ok)
      throw new Error(i18n.t('ui.help.screens.could.not.complete.the.request.try.again'));
    return response.json();
  }

  return { request, session, limitedSession, isPending };
}

function rows(value: JsonValue) {
  if (!Array.isArray(value)) throw new Error(i18n.t('ui.help.screens.could.not.read.the.response'));
  return value.filter(isJsonRecord);
}

function text(value: JsonValue | undefined) {
  return typeof value === 'string' ? value : '';
}

function date(value: JsonValue | undefined) {
  const timestamp = text(value);
  return timestamp ? new Date(timestamp).toLocaleDateString(i18n.locale) : '';
}

const reasons = [
  ['harassment', i18n.t('ui.help.screens.harassment')],
  ['spam_or_scam', i18n.t('ui.help.screens.spam.or.scam')],
  ['inappropriate_content', i18n.t('ui.help.screens.inappropriate.content')],
  ['impersonation', i18n.t('ui.help.screens.impersonation')],
  ['other', i18n.t('ui.account.deletion.api.other')],
] as const;

export function ReportScreen() {
  useAppLocale();
  const { targetType, targetId } = useLocalSearchParams<{
    targetType?: string;
    targetId?: string;
  }>();
  const router = useRouter();
  const api = useHelpApi();
  const alert = useAppAlert();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [submissionId] = useState(() => Crypto.randomUUID());
  const submit = useMutation({
    mutationFn: () =>
      api.request('/users/reports/', {
        method: 'POST',
        body: {
          target_type: targetType ?? '',
          target_id: targetId ?? '',
          reason,
          details: details.trim(),
          submission_id: submissionId,
        },
      }),
    onSuccess: () => {
      router.back();
      alert(
        i18n.t('ui.help.screens.report.sent'),
        i18n.t('ui.help.screens.the.moderation.team.will.review.your.report'),
        undefined,
        {
          tone: 'success',
        },
      );
    },
  });

  return (
    <Screen variant="full">
      <AppHeader
        icon="back"
        title={
          targetType === 'message'
            ? i18n.t('ui.conversation.screen.report.message')
            : i18n.t('ui.help.screens.report.profile')
        }
      />
      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.heading}>{i18n.t('ui.help.screens.why.are.you.reporting.this')}</Text>
          {reasons.map(([id, label]) => (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ checked: reason === id }}
              onPress={() => setReason(id)}
              style={[styles.choice, reason === id && styles.selected]}
            >
              <Text style={styles.body}>{label}</Text>
            </Pressable>
          ))}
          <TextField
            label={i18n.t('ui.help.screens.details.optional')}
            multiline
            maxLength={1500}
            value={details}
            onChangeText={setDetails}
          />
          {submit.isError && (
            <Text accessibilityRole="alert" style={styles.error}>
              {i18n.t('ui.help.screens.could.not.send.the.report.try.again')}
            </Text>
          )}
          <Button
            label={i18n.t('ui.help.screens.send.report')}
            disabled={!api.session || !targetId || !reason}
            isLoading={submit.isPending}
            onPress={() => submit.mutate()}
          />
        </View>
      </View>
    </Screen>
  );
}

export function MyWarningsScreen() {
  useAppLocale();
  const api = useHelpApi();
  const warnings = useQuery({
    queryKey: ['moderation', 'my-warnings', api.session?.user.id],
    enabled: Boolean(api.session),
    queryFn: async () => rows(await api.request('/users/me/warnings/')),
  });

  return (
    <Screen variant="full">
      <AppHeader icon="back" title={i18n.t('profile.setting.warnings')} />
      <View style={styles.content}>
        {api.isPending || (warnings.isPending && api.session) ? (
          <LoadingIndicator />
        ) : !api.session ? (
          <View style={styles.card}>
            <Text style={styles.body}>
              {i18n.t('ui.help.screens.sign.in.to.view.your.warnings')}
            </Text>
          </View>
        ) : warnings.isError ? (
          <Button label={i18n.t('account.retry')} onPress={() => void warnings.refetch()} />
        ) : warnings.data?.length ? (
          warnings.data.map((warning) => (
            <View key={String(warning.id)} style={styles.card}>
              <Text accessibilityRole="header" style={styles.heading}>
                {text(warning.reason)}
              </Text>
              <Text style={styles.muted}>{date(warning.created_at)}</Text>
              <Text style={styles.body}>{text(warning.details)}</Text>
            </View>
          ))
        ) : (
          <View style={styles.card}>
            <Text style={styles.body}>{i18n.t('ui.help.screens.no.warnings.on.your.account')}</Text>
          </View>
        )}
      </View>
    </Screen>
  );
}

const supportPath = '/users/me/support/';

function TicketStatus({ resolved }: { resolved: boolean }) {
  useAppLocale();
  const color = resolved ? '#087650' : '#5D3C93';
  return (
    <View style={[styles.ticketStatus, resolved && styles.resolvedStatus]}>
      <AppIcon icon={resolved ? CheckmarkCircle02Icon : Clock01Icon} size={14} color={color} />
      <Text style={[styles.statusLabel, { color }]}>
        {resolved ? i18n.t('support.status.resolved') : i18n.t('support.status.open')}
      </Text>
    </View>
  );
}

export function SupportScreen() {
  useAppLocale();
  const router = useRouter();
  const focused = useIsFocused();
  const api = useHelpApi();
  const client = useQueryClient();
  const [selected, setSelected] = useState('');
  const [creating, setCreating] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [submissionId, setSubmissionId] = useState(() => Crypto.randomUUID());
  const access =
    api.session?.user.id ??
    (api.limitedSession ? `verified-support-${api.limitedSession.generation}` : null);
  const scope = ['support', access] as const;
  const tickets = useQuery({
    queryKey: [...scope, 'list'],
    enabled: Boolean(access && focused && !selected),
    refetchInterval: 15_000,
    gcTime: 0,
    queryFn: async () => rows(await api.request(supportPath)),
  });
  const detailPath = `${supportPath}${encodeURIComponent(selected)}/`;
  const detail = useQuery({
    queryKey: [...scope, selected],
    enabled: Boolean(access && focused && selected),
    refetchInterval: 15_000,
    gcTime: 0,
    queryFn: async () => {
      const value = await api.request(detailPath);
      if (!isJsonRecord(value))
        throw new Error(i18n.t('ui.help.screens.could.not.read.the.support.request'));
      return value;
    },
  });
  const submit = useMutation({
    mutationFn: () =>
      api.request(creating ? supportPath : detailPath, {
        method: 'POST',
        body: {
          ...(creating ? { subject: subject.trim() } : {}),
          body: body.trim(),
          submission_id: submissionId,
        },
      }),
    onSuccess: (value) => {
      if (isJsonRecord(value)) {
        const id = text(value.id);
        if (id) {
          client.setQueryData([...scope, id], value);
          setSelected(id);
        }
      }
      setBody('');
      setSubject('');
      setCreating(false);
      setSubmissionId(Crypto.randomUUID());
      void client.invalidateQueries({ queryKey: scope });
    },
  });

  function changeView(id: string, create = false) {
    setSelected(id);
    setCreating(create);
    setBody('');
    setSubject('');
    setSubmissionId(Crypto.randomUUID());
    submit.reset();
  }

  const current = selected ? detail.data : undefined;
  const error = submit.error ?? (selected ? detail.error : creating ? null : tickets.error);
  const verifyAgain = !access || error instanceof SupportVerificationRequiredError;
  const ticketTitle = creating
    ? i18n.t('ui.help.screens.new.request')
    : selected
      ? i18n.t('ui.help.screens.support.request')
      : i18n.t('ui.profile.home.support');
  const replies = current && Array.isArray(current.replies) ? rows(current.replies) : [];

  return (
    <Screen variant="full" maxWidth={520}>
      <AppHeader
        icon="back"
        title={ticketTitle}
        backDisabled={submit.isPending}
        onBack={creating || selected ? () => changeView('') : undefined}
      />
      <View style={styles.supportContent}>
        {api.isPending ? (
          <LoadingIndicator />
        ) : verifyAgain ? (
          <View style={[styles.card, styles.emptySupport]}>
            <IconBubble size={54} color={colors.secondaryLight}>
              <AppIcon icon={LockKeyholeIcon} color={colors.secondary} size={25} />
            </IconBubble>
            <Text accessibilityRole="header" style={styles.ticketHeading}>
              {i18n.t('ui.help.screens.verify.your.account')}
            </Text>
            <Text style={styles.emptyCopy}>
              {i18n.t('ui.help.screens.sign.in.to.view.or.send.support.requests')}
            </Text>
            <Button
              label={i18n.t('ui.help.screens.back.to.sign.in')}
              onPress={() => router.replace(APP_ROUTES.register)}
            />
          </View>
        ) : (
          <>
            {!creating && !selected && (
              <>
                <View style={styles.supportHero}>
                  <View style={styles.heroCopy}>
                    <IconBubble size={52} color={colors.surface}>
                      <AppIcon icon={CustomerSupportIcon} color={colors.secondary} size={26} />
                    </IconBubble>
                    <View style={styles.grow}>
                      <Text accessibilityRole="header" style={styles.ticketHeading}>
                        {i18n.t('ui.help.screens.how.can.we.help')}
                      </Text>
                      <Text style={styles.supportMuted}>
                        {i18n.t('ui.help.screens.send.a.request.to.the.kanya.support.team')}
                      </Text>
                    </View>
                  </View>
                  <Button
                    label={i18n.t('ui.help.screens.new.support.request')}
                    leadingContent={<AppIcon icon={Add01Icon} color={colors.surface} size={19} />}
                    onPress={() => changeView('', true)}
                  />
                </View>
                <Text accessibilityRole="header" style={styles.sectionHeading}>
                  {i18n.t('ui.help.screens.your.requests')}
                </Text>
                {tickets.isPending ? (
                  <LoadingIndicator />
                ) : tickets.data?.length ? (
                  tickets.data.map((ticket) => (
                    <Pressable
                      key={text(ticket.id)}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.ticketCard, pressed && styles.ticketPressed]}
                      onPress={() => changeView(text(ticket.id))}
                    >
                      <IconBubble size={44} color={colors.secondaryLight}>
                        <AppIcon icon={Ticket01Icon} color={colors.secondary} size={21} />
                      </IconBubble>
                      <View style={styles.ticketCopy}>
                        <Text numberOfLines={2} style={styles.ticketSubject}>
                          {text(ticket.subject)}
                        </Text>
                        <View style={styles.ticketMeta}>
                          <TicketStatus resolved={ticket.resolved === true} />
                          <Text style={styles.supportMuted}>{date(ticket.updated_at)}</Text>
                        </View>
                      </View>
                      <AppChevronIcon size={18} color={colors.secondary} />
                    </Pressable>
                  ))
                ) : (
                  !tickets.isError && (
                    <View style={[styles.card, styles.emptySupport]}>
                      <IconBubble size={50} color={colors.secondaryLight}>
                        <AppIcon icon={Ticket01Icon} color={colors.secondary} size={24} />
                      </IconBubble>
                      <Text style={styles.heading}>
                        {i18n.t('ui.help.screens.no.support.requests.yet')}
                      </Text>
                      <Text style={styles.emptyCopy}>
                        {i18n.t('ui.help.screens.your.requests.and.replies.will.appear.here')}
                      </Text>
                    </View>
                  )
                )}
              </>
            )}

            {selected && detail.isPending ? (
              <LoadingIndicator />
            ) : (
              current && (
                <>
                  <View style={styles.supportHero}>
                    <View style={styles.heroCopy}>
                      <IconBubble size={48} color={colors.surface}>
                        <AppIcon icon={Ticket01Icon} color={colors.secondary} size={23} />
                      </IconBubble>
                      <View style={styles.ticketCopy}>
                        <Text accessibilityRole="header" style={styles.ticketHeading}>
                          {text(current.subject)}
                        </Text>
                        <View style={styles.ticketMeta}>
                          <TicketStatus resolved={current.resolved === true} />
                          <Text style={styles.supportMuted}>
                            {i18n.t('ui.help.screens.updated')}
                            {date(current.updated_at)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                  {replies.length > 0 && (
                    <View style={styles.thread}>
                      {replies.map((reply) => (
                        <View
                          key={String(reply.id)}
                          style={[styles.replyRow, !reply.from_staff && styles.ownReplyRow]}
                        >
                          {reply.from_staff && (
                            <IconBubble size={32} color={colors.secondaryLight}>
                              <AppIcon
                                icon={CustomerSupportIcon}
                                color={colors.secondary}
                                size={16}
                              />
                            </IconBubble>
                          )}
                          <View
                            style={[styles.replyBubble, !reply.from_staff && styles.ownReplyBubble]}
                          >
                            <Text style={styles.replyAuthor}>
                              {reply.from_staff ? i18n.t('ui.HelpScreens.kanya.support') : 'You'}
                            </Text>
                            <Text selectable style={styles.body}>
                              {text(reply.body)}
                            </Text>
                            <Text style={styles.supportMuted}>{date(reply.created_at)}</Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                  {current.resolved === true && (
                    <View style={styles.resolvedNotice}>
                      <AppIcon icon={CheckmarkCircle02Icon} color="#087650" size={20} />
                      <Text style={styles.grow}>
                        {i18n.t('ui.help.screens.this.request.is.resolved')}
                      </Text>
                    </View>
                  )}
                </>
              )
            )}

            {error && (
              <View style={[styles.card, styles.errorCard]}>
                <View style={styles.heroCopy}>
                  <AppIcon icon={AlertCircleIcon} color={colors.error} size={21} />
                  <Text accessibilityRole="alert" style={[styles.error, styles.grow]}>
                    {submit.isError
                      ? i18n.t('ui.HelpScreens.your.message.couldn.t.be.sent.try.again')
                      : i18n.t('ui.HelpScreens.could.not.load.support.requests')}
                  </Text>
                </View>
                {!submit.isError && (
                  <Button
                    label={i18n.t('account.retry')}
                    variant="outline"
                    onPress={() => void (selected ? detail : tickets).refetch()}
                  />
                )}
              </View>
            )}

            {(creating || (current && !current.resolved)) && (
              <View style={[styles.card, styles.supportForm]}>
                <View style={styles.heroCopy}>
                  <IconBubble size={42} color={colors.secondaryLight}>
                    <AppIcon
                      icon={creating ? File01Icon : Sent02Icon}
                      color={colors.secondary}
                      size={19}
                    />
                  </IconBubble>
                  <Text accessibilityRole="header" style={[styles.ticketHeading, styles.grow]}>
                    {creating
                      ? i18n.t('ui.delete.account.screen.tell.us.what.happened')
                      : i18n.t('ui.HelpScreens.write.a.reply')}
                  </Text>
                </View>
                {creating && (
                  <TextField
                    label={i18n.t('ui.help.screens.subject')}
                    placeholder={i18n.t('ui.help.screens.e.g.trouble.with.a.payment')}
                    maxLength={120}
                    value={subject}
                    onChangeText={setSubject}
                  />
                )}
                <TextField
                  label={
                    creating
                      ? i18n.t('ui.creator.home.screen.details')
                      : i18n.t('ui.android-dfd-poc.message')
                  }
                  placeholder={
                    creating
                      ? i18n.t('ui.help.screens.include.anything.that.can.help.us.look.into.it')
                      : i18n.t('ui.help.screens.type.your.reply')
                  }
                  maxLength={3000}
                  multiline
                  textAlignVertical="top"
                  style={styles.supportMessageInput}
                  value={body}
                  onChangeText={setBody}
                />
                <Button
                  label={
                    creating
                      ? i18n.t('ui.help.screens.send.request')
                      : i18n.t('ui.help.screens.send.reply')
                  }
                  leadingContent={<AppIcon icon={Sent02Icon} color={colors.surface} size={18} />}
                  disabled={!body.trim() || (creating && !subject.trim())}
                  isLoading={submit.isPending}
                  onPress={() => submit.mutate()}
                />
              </View>
            )}
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'], gap: spacing.md },
  card: {
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.low,
  },
  heading: { ...typography.label, color: colors.text },
  body: { ...typography.body, color: colors.text },
  muted: { ...typography.caption, color: colors.textSecondary },
  supportContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['3xl'],
    gap: spacing.lg,
  },
  supportHero: {
    borderRadius: radius['2xl'],
    backgroundColor: colors.secondaryLight,
    padding: spacing.lg,
    gap: spacing.lg,
    boxShadow: elevation.raised,
  },
  heroCopy: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  grow: { flex: 1, minWidth: 0 },
  ticketHeading: { ...typography.heading, color: colors.secondary, fontSize: 19, lineHeight: 25 },
  sectionHeading: { ...typography.label, color: colors.text, fontSize: 17, lineHeight: 22 },
  ticketSubject: { ...typography.label, color: colors.text, fontSize: 16 },
  supportMuted: { ...typography.caption, color: '#676172' },
  ticketCard: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius['2xl'],
    backgroundColor: colors.surface,
    boxShadow: elevation.low,
  },
  ticketPressed: { backgroundColor: colors.primaryLight, transform: [{ scale: 0.98 }] },
  ticketCopy: { flex: 1, minWidth: 0, gap: spacing.xs },
  ticketMeta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  ticketStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: '#EFE8FB',
  },
  resolvedStatus: { backgroundColor: '#E8FBF5' },
  statusLabel: { ...typography.caption, fontWeight: '700' },
  emptySupport: { alignItems: 'center', padding: spacing.xl },
  emptyCopy: { ...typography.body, color: '#676172', textAlign: 'center' },
  thread: { gap: spacing.lg },
  replyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  ownReplyRow: { justifyContent: 'flex-end' },
  replyBubble: {
    maxWidth: '84%',
    flexShrink: 1,
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.xl,
    borderTopLeftRadius: radius.sm,
    backgroundColor: colors.surface,
    boxShadow: elevation.low,
  },
  ownReplyBubble: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.sm,
    backgroundColor: colors.primaryLight,
  },
  replyAuthor: { ...typography.label, color: colors.secondary },
  resolvedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: '#E8FBF5',
  },
  supportForm: { padding: spacing.xl, gap: spacing.lg },
  supportMessageInput: { minHeight: 100, maxHeight: 200 },
  errorCard: { backgroundColor: '#FFF0F2' },
  choice: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  selected: { backgroundColor: colors.primaryLight },
  error: { ...typography.label, color: colors.error },
});
