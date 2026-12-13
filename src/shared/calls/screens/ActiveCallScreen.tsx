import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/shared/components/Button';
import { useActiveCallSession } from '@/shared/calls/hooks/useActiveCallSession';
import { i18n } from '@/shared/i18n';
import { colors, radius, spacing, typography } from '@/shared/theme';

function ActionButton({
  label,
  selected,
  disabled,
  onPress,
}: {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.control, selected && styles.controlSelected, disabled && styles.disabled]}
    >
      <Text style={[styles.controlLabel, selected && styles.controlLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

export function ActiveCallScreen({ callId, name }: { callId: string; name: string }) {
  const router = useRouter();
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
    const timeout = setTimeout(() => router.back(), 1200);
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
  const controlsDisabled = isJoining || callError !== null || callFinished;

  return (
    <View style={styles.screen}>
      {isVideoCall && RtcSurfaceView && remoteUid !== null ? (
        <RtcSurfaceView canvas={{ uid: remoteUid }} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={styles.remotePlaceholder}>
          <View style={styles.avatar}>
            <Text style={styles.avatarLetter}>{isVideoCall ? 'VC' : 'AC'}</Text>
          </View>
          <Text style={styles.status}>{callLabel}</Text>
        </View>
      )}
      {isVideoCall && RtcSurfaceView && cameraEnabled ? (
        <RtcSurfaceView canvas={{ uid: 0 }} style={styles.localVideo} />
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
      <View style={styles.topBar}>
        <Text style={styles.peerName}>{name || i18n.t('calls.unknownCaller')}</Text>
        <Text style={styles.callType}>
          {isVideoCall ? i18n.t('calls.video') : i18n.t('calls.audio')}
        </Text>
        <Text style={styles.status}>{callLabel}</Text>
      </View>
      {callError ? (
        <View style={styles.errorBanner}>
          <Text accessibilityRole="alert" style={styles.errorText}>
            {callError}
          </Text>
          {!callFinished ? <Button label={i18n.t('calls.retry')} onPress={retryJoin} /> : null}
        </View>
      ) : null}
      <View style={styles.controls}>
        <ActionButton
          label={muted ? i18n.t('calls.unmute') : i18n.t('calls.mute')}
          selected={muted}
          disabled={controlsDisabled}
          onPress={toggleMute}
        />
        {isVideoCall ? (
          <>
            <ActionButton
              label={cameraEnabled ? i18n.t('calls.cameraOff') : i18n.t('calls.cameraOn')}
              selected={!cameraEnabled}
              disabled={controlsDisabled}
              onPress={toggleCamera}
            />
            <ActionButton
              label={i18n.t('calls.switchCamera')}
              disabled={controlsDisabled}
              onPress={switchCamera}
            />
          </>
        ) : null}
        <ActionButton
          label={speakerEnabled ? i18n.t('calls.speakerOn') : i18n.t('calls.speakerOff')}
          selected={!speakerEnabled}
          disabled={controlsDisabled}
          onPress={toggleSpeaker}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={i18n.t('calls.hangup')}
          disabled={isEnding}
          onPress={() => void finishCall()}
          style={[styles.hangup, isEnding && styles.disabled]}
        >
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
    backgroundColor: '#17121B',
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
    fontSize: 24,
  },
  topBar: {
    position: 'absolute',
    top: spacing['3xl'],
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: spacing.xs,
  },
  callType: {
    ...typography.heading,
    color: colors.surface,
  },
  peerName: {
    ...typography.label,
    color: colors.surface,
    fontSize: 17,
  },
  status: {
    ...typography.body,
    color: colors.surface,
  },
  localVideo: {
    position: 'absolute',
    top: spacing['4xl'],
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
    top: 130,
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
    bottom: spacing['3xl'],
    left: 0,
    right: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  control: {
    minWidth: 75,
    minHeight: 50,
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
    minWidth: 90,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.error,
  },
  hangupText: {
    ...typography.label,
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
