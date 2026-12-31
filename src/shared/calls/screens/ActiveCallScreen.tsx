import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CallGlyph, type CallGlyphName } from '@/shared/calls/components/CallGlyph';

import { APP_ROUTES } from '@/routes';
import { Button } from '@/shared/components/Button';
import { useActiveCallSession } from '@/shared/calls/hooks/useActiveCallSession';
import { i18n, useAppLocale } from '@/shared/i18n';
import { colors, radius, spacing, typography } from '@/shared/theme';

function ActionButton({
  label,
  icon,
  selected,
  disabled,
  onPress,
}: {
  label: string;
  icon: CallGlyphName;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  useAppLocale();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.control, selected && styles.controlSelected, disabled && styles.disabled]}
    >
      <CallGlyph name={icon} color={selected ? colors.text : colors.surface} />
      <Text style={[styles.controlLabel, selected && styles.controlLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

export function ActiveCallScreen({ callId, name }: { callId: string; name: string }) {
  useAppLocale();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    call,
    callQuery,
    callFinished,
    RtcSurfaceView,
    remoteUid,
    isJoining,
    muted,
    cameraEnabled,
    speakerEnabled,
    callError,
    isInstallingFeature,
    installPercent,
    isEnding,
    finishCall,
    cancelFeatureInstall,
    retryJoin,
    toggleMute,
    toggleCamera,
    toggleSpeaker,
    switchCamera,
  } = useActiveCallSession(callId);

  useEffect(() => {
    if (!callFinished) return undefined;
    const timeout = setTimeout(() => {
      if (router.canGoBack()) router.back();
      else router.replace(APP_ROUTES.home);
    }, 1200);
    return () => clearTimeout(timeout);
  }, [callFinished, router]);

  const isVideoCall = call?.callType === 'video';
  const callLabel = callFinished
    ? i18n.t('calls.ended')
    : callError
      ? i18n.t('calls.joinFailed')
      : remoteUid !== null
        ? i18n.t('calls.connected')
        : call?.callStatus === 'ringing'
          ? i18n.t('calls.calling')
          : i18n.t('calls.waiting');
  const peerName = name.trim() || i18n.t('calls.unknownCaller');
  const controlsDisabled = isJoining || callError !== null || callFinished;

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      {isVideoCall && RtcSurfaceView && remoteUid !== null && !callFinished ? (
        <RtcSurfaceView canvas={{ uid: remoteUid }} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={styles.remotePlaceholder}>
          <View style={styles.avatar}>
            <Text style={styles.avatarLetter}>{Array.from(peerName)[0]?.toUpperCase()}</Text>
          </View>
        </View>
      )}
      {isVideoCall && RtcSurfaceView && cameraEnabled && !callFinished ? (
        <RtcSurfaceView
          canvas={{ uid: 0 }}
          zOrderMediaOverlay
          style={[styles.localVideo, { top: insets.top + 110 }]}
        />
      ) : null}
      {isJoining && !callError && !callFinished ? (
        <View style={styles.joining}>
          <ActivityIndicator color={colors.surface} />
          {isInstallingFeature ? (
            <>
              <Text style={styles.installStatus}>
                {i18n.t('calls.featureDownload', {
                  percent: installPercent ?? i18n.t('calls.featureDownloadUnknown'),
                })}
              </Text>
              <Button
                label={i18n.t('calls.cancelDownload')}
                onPress={() => void cancelFeatureInstall()}
              />
            </>
          ) : null}
        </View>
      ) : null}
      <View style={[styles.topBar, { top: insets.top + spacing.sm }]}>
        <View style={styles.callType}>
          <CallGlyph name={isVideoCall ? 'video' : 'phone'} size={16} color={colors.surface} />
          <Text style={styles.status}>{callLabel}</Text>
        </View>
        <Text accessibilityRole="header" numberOfLines={1} style={styles.peerName}>
          {peerName}
        </Text>
      </View>
      {callError ? (
        <View style={[styles.errorBanner, { top: insets.top + 100 }]}>
          <Text accessibilityRole="alert" style={styles.errorText}>
            {callError}
          </Text>
          {!callFinished ? <Button label={i18n.t('calls.retry')} onPress={retryJoin} /> : null}
        </View>
      ) : null}
      <View style={[styles.controls, { bottom: insets.bottom + spacing.md }]}>
        <ActionButton
          icon={muted ? 'micOff' : 'mic'}
          label={muted ? i18n.t('calls.unmute') : i18n.t('calls.mute')}
          selected={muted}
          disabled={controlsDisabled}
          onPress={toggleMute}
        />
        {isVideoCall ? (
          <>
            <ActionButton
              icon={cameraEnabled ? 'video' : 'videoOff'}
              label={cameraEnabled ? i18n.t('calls.cameraOff') : i18n.t('calls.cameraOn')}
              selected={!cameraEnabled}
              disabled={controlsDisabled}
              onPress={toggleCamera}
            />
            <ActionButton
              icon="rotate"
              label={i18n.t('calls.switchCamera')}
              disabled={controlsDisabled || !cameraEnabled}
              onPress={switchCamera}
            />
          </>
        ) : null}
        <ActionButton
          icon={speakerEnabled ? 'speaker' : 'speakerOff'}
          label={speakerEnabled ? i18n.t('calls.speakerOn') : i18n.t('calls.speakerOff')}
          selected={!speakerEnabled}
          disabled={controlsDisabled}
          onPress={toggleSpeaker}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={i18n.t('calls.hangup')}
          disabled={isEnding || callFinished}
          onPress={() => void finishCall()}
          style={[styles.hangup, (isEnding || callFinished) && styles.disabled]}
        >
          {isEnding ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <CallGlyph name="hangup" color={colors.surface} size={24} />
          )}
          <Text style={styles.hangupText}>{i18n.t('calls.hangup')}</Text>
        </Pressable>
      </View>
      {callQuery.isError ? (
        <View style={styles.queryError}>
          <Text accessibilityRole="alert" style={styles.errorText}>
            {i18n.t('calls.detailsFailed')}
          </Text>
          <Button label={i18n.t('chat.retry')} onPress={() => callQuery.refetch()} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#20142A',
  },
  remotePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  avatar: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  avatarLetter: {
    ...typography.label,
    color: colors.surface,
    fontSize: 42,
  },
  topBar: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  callType: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: 'rgba(25, 13, 36, 0.86)',
  },
  peerName: {
    ...typography.label,
    color: colors.surface,
    fontSize: 23,
    textAlign: 'center',
    textShadowColor: '#20142A',
    textShadowRadius: 8,
  },
  status: {
    ...typography.body,
    color: colors.surface,
  },
  localVideo: {
    position: 'absolute',
    right: spacing.lg,
    width: 112,
    height: 168,
    overflow: 'hidden',
    borderRadius: radius.lg,
    backgroundColor: '#3A3340',
  },
  joining: {
    position: 'absolute',
    top: '42%',
    alignSelf: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  installStatus: {
    ...typography.caption,
    color: colors.surface,
  },
  errorBanner: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  errorText: {
    ...typography.caption,
    color: '#FFD4DC',
    textAlign: 'center',
  },
  controls: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(25, 13, 36, 0.86)',
  },
  control: {
    minWidth: 65,
    minHeight: 62,
    gap: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: '#342D39',
  },
  controlSelected: {
    backgroundColor: colors.surface,
  },
  controlLabel: {
    ...typography.caption,
    color: colors.surface,
  },
  controlLabelSelected: {
    color: colors.text,
  },
  disabled: {
    opacity: 0.45,
  },
  hangup: {
    minWidth: 72,
    minHeight: 62,
    gap: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.error,
  },
  hangupText: {
    ...typography.caption,
    color: colors.surface,
  },
  queryError: {
    position: 'absolute',
    top: '42%',
    left: spacing.lg,
    right: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
  },
});
