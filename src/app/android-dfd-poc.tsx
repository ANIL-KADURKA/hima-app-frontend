import { i18n, useAppLocale } from '@/shared/i18n';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  NativeEventEmitter,
  NativeModules,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import type { AuthSession } from '@/auth/types/session';
import {
  getAgoraChatUserCredentials,
  type AgoraChatCredentials,
} from '@/shared/social/api/chatApi';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';

type InstallState = {
  sessionId: number;
  status: string;
  errorCode: number;
  bytesDownloaded: number;
  totalBytesToDownload: number;
};

type DfdProbeNativeModule = {
  addListener: (eventName: string) => void;
  removeListeners: (count: number) => void;
  isInstalled: () => Promise<boolean>;
  install: () => Promise<number | null>;
  cancel: () => Promise<boolean>;
  invoke: () => Promise<string>;
};

type DfdAgoraChatNativeModule = {
  addListener: (eventName: string) => void;
  removeListeners: (count: number) => void;
  isInstalled: () => Promise<boolean>;
  install: () => Promise<number | null>;
  cancel: () => Promise<boolean>;
  login: (appId: string, userId: string, token: string) => Promise<string>;
  sendText: (recipientId: string, text: string) => Promise<string>;
  logout: () => Promise<void>;
};

type DfdDailyNativeModule = {
  addListener: (eventName: string) => void;
  removeListeners: (count: number) => void;
  isInstalled: () => Promise<boolean>;
  install: () => Promise<number | null>;
  cancel: () => Promise<boolean>;
  openCall: (roomUrl: string) => Promise<void>;
};

type DfdProbeEventMap = {
  DfdProbeInstallState: [InstallState];
};

type DfdAgoraChatEventMap = {
  DfdAgoraChatInstallState: [InstallState];
  DfdAgoraChatMessage: [{ senderId: string; text: string }];
};

type DfdDailyEventMap = {
  DfdDailyInstallState: [InstallState];
};

const dfdProbe = NativeModules.DfdProbe as DfdProbeNativeModule | undefined;
const dfdAgoraChat = NativeModules.DfdAgoraChat as DfdAgoraChatNativeModule | undefined;
const dfdDaily = NativeModules.DfdDaily as DfdDailyNativeModule | undefined;

function getErrorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

function progressText(state: InstallState | null): string {
  if (!state || state.totalBytesToDownload <= 0) {
    return 'Waiting for Google Play to report download progress.';
  }
  const percentage = Math.round((state.bytesDownloaded / state.totalBytesToDownload) * 100);
  return `${percentage}% (${state.bytesDownloaded}/${state.totalBytesToDownload} bytes)`;
}

export default function AndroidDfdPocScreen() {
  useAppLocale();
  const { data: session } = useAuthSession();
  const queryClient = useQueryClient();
  const [probeInstalled, setProbeInstalled] = useState(false);
  const [probeInstalling, setProbeInstalling] = useState(false);
  const [probeInstallState, setProbeInstallState] = useState<InstallState | null>(null);
  const [probeMessage, setProbeMessage] = useState('');
  const [probeError, setProbeError] = useState('');
  const [chatInstalled, setChatInstalled] = useState(false);
  const [chatInstalling, setChatInstalling] = useState(false);
  const [chatInstallState, setChatInstallState] = useState<InstallState | null>(null);
  const [chatLoggedIn, setChatLoggedIn] = useState(false);
  const [chatStatus, setChatStatus] = useState('');
  const [chatError, setChatError] = useState('');
  const [recipientId, setRecipientId] = useState('');
  const [draft, setDraft] = useState('');
  const [chatMessages, setChatMessages] = useState<string[]>([]);
  const [dailyInstalled, setDailyInstalled] = useState(false);
  const [dailyInstalling, setDailyInstalling] = useState(false);
  const [dailyInstallState, setDailyInstallState] = useState<InstallState | null>(null);
  const [dailyRoomUrl, setDailyRoomUrl] = useState('');
  const [dailyError, setDailyError] = useState('');

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const probeEmitter = dfdProbe ? new NativeEventEmitter<DfdProbeEventMap>(dfdProbe) : undefined;
    const chatEmitter = dfdAgoraChat
      ? new NativeEventEmitter<DfdAgoraChatEventMap>(dfdAgoraChat)
      : undefined;
    const dailyEmitter = dfdDaily ? new NativeEventEmitter<DfdDailyEventMap>(dfdDaily) : undefined;
    const probeSubscription = dfdProbe
      ? probeEmitter?.addListener('DfdProbeInstallState', (state: InstallState) => {
          setProbeInstallState(state);
          setProbeInstalling(['1', '2', '3', '4', '5', '8'].includes(state.status));
          if (state.status === '6') setProbeInstalled(true);
          if (state.status === '7') {
            setProbeError(`Feature installation failed (error ${state.errorCode}).`);
          }
        })
      : undefined;
    const chatSubscription = dfdAgoraChat
      ? chatEmitter?.addListener('DfdAgoraChatInstallState', (state: InstallState) => {
          setChatInstallState(state);
          setChatInstalling(['1', '2', '3', '4', '5', '8'].includes(state.status));
          if (state.status === '6') setChatInstalled(true);
          if (state.status === '7') {
            setChatError(`Agora Chat feature installation failed (error ${state.errorCode}).`);
          }
        })
      : undefined;
    const messageSubscription = dfdAgoraChat
      ? chatEmitter?.addListener(
          'DfdAgoraChatMessage',
          (message: { senderId: string; text: string }) => {
            setChatMessages((messages) => [`${message.senderId}: ${message.text}`, ...messages]);
          },
        )
      : undefined;
    const dailySubscription = dfdDaily
      ? dailyEmitter?.addListener('DfdDailyInstallState', (state: InstallState) => {
          setDailyInstallState(state);
          setDailyInstalling(['1', '2', '3', '4', '5', '8'].includes(state.status));
          if (state.status === '6') setDailyInstalled(true);
          if (state.status === '7') {
            setDailyError(`Daily feature installation failed (error ${state.errorCode}).`);
          }
        })
      : undefined;

    void dfdProbe
      ?.isInstalled()
      .then(setProbeInstalled)
      .catch((cause: unknown) => setProbeError(getErrorMessage(cause)));
    void dfdAgoraChat
      ?.isInstalled()
      .then(setChatInstalled)
      .catch((cause: unknown) => setChatError(getErrorMessage(cause)));
    void dfdDaily
      ?.isInstalled()
      .then(setDailyInstalled)
      .catch((cause: unknown) => setDailyError(getErrorMessage(cause)));

    return () => {
      probeSubscription?.remove();
      chatSubscription?.remove();
      messageSubscription?.remove();
      dailySubscription?.remove();
    };
  }, []);

  const updateSession: AuthSessionUpdateHandler = (nextSession: AuthSession | null) => {
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
  };

  const installProbe = async () => {
    if (!dfdProbe) return;
    setProbeError('');
    setProbeInstalling(true);
    try {
      const sessionId = await dfdProbe.install();
      if (sessionId === null) {
        setProbeInstalled(true);
        setProbeInstalling(false);
      }
    } catch (cause) {
      setProbeInstalling(false);
      setProbeError(getErrorMessage(cause));
    }
  };

  const cancelProbeInstall = async () => {
    if (!dfdProbe) return;
    try {
      await dfdProbe.cancel();
    } catch (cause) {
      setProbeError(getErrorMessage(cause));
    }
  };

  const invokeProbe = async () => {
    if (!dfdProbe) return;
    setProbeError('');
    try {
      setProbeMessage(await dfdProbe.invoke());
    } catch (cause) {
      setProbeError(getErrorMessage(cause));
    }
  };

  const installChatFeature = async () => {
    if (!dfdAgoraChat) return;
    setChatError('');
    setChatInstalling(true);
    try {
      const sessionId = await dfdAgoraChat.install();
      if (sessionId === null) {
        setChatInstalled(true);
        setChatInstalling(false);
      }
    } catch (cause) {
      setChatInstalling(false);
      setChatError(getErrorMessage(cause));
    }
  };

  const cancelChatInstall = async () => {
    if (!dfdAgoraChat) return;
    try {
      await dfdAgoraChat.cancel();
    } catch (cause) {
      setChatError(getErrorMessage(cause));
    }
  };

  const loginToChat = async () => {
    if (!dfdAgoraChat || !session) {
      setChatError('Sign in to KANYA before logging in to Agora Chat.');
      return;
    }
    setChatError('');
    try {
      const credentials: AgoraChatCredentials = await getAgoraChatUserCredentials(
        session,
        updateSession,
      );
      setChatStatus(
        await dfdAgoraChat.login(credentials.appId, credentials.userId, credentials.token),
      );
      setChatLoggedIn(true);
    } catch (cause) {
      setChatLoggedIn(false);
      setChatError(getErrorMessage(cause));
    }
  };

  const sendChatMessage = async () => {
    if (!dfdAgoraChat) return;
    setChatError('');
    try {
      const messageId = await dfdAgoraChat.sendText(recipientId.trim(), draft.trim());
      setChatMessages((messages) => [`Me: ${draft.trim()}`, ...messages]);
      setChatStatus(`Message sent (${messageId}).`);
      setDraft('');
    } catch (cause) {
      setChatError(getErrorMessage(cause));
    }
  };

  const logoutFromChat = async () => {
    if (!dfdAgoraChat) return;
    try {
      await dfdAgoraChat.logout();
      setChatLoggedIn(false);
      setChatStatus('Logged out of Agora Chat.');
    } catch (cause) {
      setChatError(getErrorMessage(cause));
    }
  };

  const installDailyFeature = async () => {
    if (!dfdDaily) return;
    setDailyError('');
    setDailyInstalling(true);
    try {
      const sessionId = await dfdDaily.install();
      if (sessionId === null) {
        setDailyInstalled(true);
        setDailyInstalling(false);
      }
    } catch (cause) {
      setDailyInstalling(false);
      setDailyError(getErrorMessage(cause));
    }
  };

  const cancelDailyInstall = async () => {
    if (!dfdDaily) return;
    try {
      await dfdDaily.cancel();
    } catch (cause) {
      setDailyError(getErrorMessage(cause));
    }
  };

  const openDailyCall = async () => {
    if (!dfdDaily) return;
    setDailyError('');
    try {
      await dfdDaily.openCall(dailyRoomUrl.trim());
    } catch (cause) {
      setDailyError(getErrorMessage(cause));
    }
  };

  if (Platform.OS !== 'android') {
    return <Text>{i18n.t('ui.android-dfd-poc.this.proof.of.concept.is.android.only')}</Text>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{i18n.t('ui.android-dfd-poc.android.on.demand.feature.poc')}</Text>

      <Text style={styles.sectionTitle}>
        {i18n.t('ui.android-dfd-poc.generic.dynamic.feature.test')}
      </Text>
      {!dfdProbe ? (
        <Text>
          {i18n.t('ui.android-dfd-poc.the.generic.feature.bridge.is.missing.build.a.new')}
        </Text>
      ) : (
        <>
          <Text>
            {i18n.t('ui.android-dfd-poc.probe.installed')}
            {probeInstalled ? 'yes' : 'no'}
          </Text>
          {probeInstallState ? (
            <Text>
              {i18n.t('ui.android-dfd-poc.status')}
              {probeInstallState.status}; {progressText(probeInstallState)}
            </Text>
          ) : null}
          {probeInstalling ? <ActivityIndicator /> : null}
          <View style={styles.button}>
            <Button
              title={
                probeInstalled
                  ? i18n.t('ui.android-dfd-poc.probe.already.installed')
                  : i18n.t('ui.android-dfd-poc.download.probe')
              }
              onPress={() => void installProbe()}
              disabled={probeInstalling || probeInstalled}
            />
          </View>
          {probeInstalling ? (
            <View style={styles.button}>
              <Button
                title={i18n.t('ui.android-dfd-poc.cancel.probe.download')}
                onPress={() => void cancelProbeInstall()}
              />
            </View>
          ) : null}
          <View style={styles.button}>
            <Button
              title={i18n.t('ui.android-dfd-poc.invoke.installed.probe')}
              onPress={() => void invokeProbe()}
              disabled={!probeInstalled}
            />
          </View>
          {probeMessage ? <Text style={styles.result}>{probeMessage}</Text> : null}
          {probeError ? <Text style={styles.error}>{probeError}</Text> : null}
        </>
      )}

      <Text style={styles.sectionTitle}>
        {i18n.t('ui.android-dfd-poc.agora.chat.on.demand.feature')}
      </Text>
      {!dfdAgoraChat ? (
        <Text>{i18n.t('ui.android-dfd-poc.the.agora.chat.bridge.is.missing.build.a.new')}</Text>
      ) : (
        <>
          <Text>
            {i18n.t('ui.android-dfd-poc.agora.chat.feature.installed')}
            {chatInstalled ? 'yes' : 'no'}
          </Text>
          {chatInstallState ? (
            <Text>
              {i18n.t('ui.android-dfd-poc.status')}
              {chatInstallState.status}; {progressText(chatInstallState)}
            </Text>
          ) : null}
          {chatInstalling ? <ActivityIndicator /> : null}
          <View style={styles.button}>
            <Button
              title={
                chatInstalled
                  ? i18n.t('ui.android-dfd-poc.agora.chat.already.installed')
                  : i18n.t('ui.android-dfd-poc.download.agora.chat')
              }
              onPress={() => void installChatFeature()}
              disabled={chatInstalling || chatInstalled}
            />
          </View>
          {chatInstalling ? (
            <View style={styles.button}>
              <Button
                title={i18n.t('ui.android-dfd-poc.cancel.agora.chat.download')}
                onPress={() => void cancelChatInstall()}
              />
            </View>
          ) : null}
          <View style={styles.button}>
            <Button
              title={i18n.t('ui.android-dfd-poc.get.token.and.log.in')}
              onPress={() => void loginToChat()}
              disabled={!chatInstalled || !session || chatLoggedIn}
            />
          </View>
          {chatLoggedIn ? (
            <>
              <TextInput
                autoCapitalize="none"
                onChangeText={setRecipientId}
                placeholder={i18n.t('ui.android-dfd-poc.agora.chat.recipient.user.id')}
                style={styles.input}
                value={recipientId}
              />
              <TextInput
                onChangeText={setDraft}
                placeholder={i18n.t('ui.android-dfd-poc.message')}
                style={styles.input}
                value={draft}
              />
              <View style={styles.button}>
                <Button
                  title={i18n.t('ui.android-dfd-poc.send.agora.chat.message')}
                  onPress={() => void sendChatMessage()}
                  disabled={!recipientId.trim() || !draft.trim()}
                />
              </View>
              <View style={styles.button}>
                <Button
                  title={i18n.t('ui.android-dfd-poc.log.out.of.agora.chat')}
                  onPress={() => void logoutFromChat()}
                />
              </View>
            </>
          ) : null}
          {chatStatus ? <Text style={styles.result}>{chatStatus}</Text> : null}
          {chatMessages.map((message, index) => (
            <Text key={`${index}-${message}`}>{message}</Text>
          ))}
          {chatError ? <Text style={styles.error}>{chatError}</Text> : null}
          <Text style={styles.note}>
            {i18n.t('ui.android-dfd-poc.test.accounts.must.already.exist.in.agora.chat.this')}
          </Text>
        </>
      )}

      <Text style={styles.sectionTitle}>
        {i18n.t('ui.android-dfd-poc.daily.video.and.in.call.chat.on.demand')}
      </Text>
      {!dfdDaily ? (
        <Text>{i18n.t('ui.android-dfd-poc.the.daily.bridge.is.missing.build.a.new.android')}</Text>
      ) : (
        <>
          <Text>
            {i18n.t('ui.android-dfd-poc.daily.feature.installed')}
            {dailyInstalled ? 'yes' : 'no'}
          </Text>
          {dailyInstallState ? (
            <Text>
              {i18n.t('ui.android-dfd-poc.status')}
              {dailyInstallState.status}; {progressText(dailyInstallState)}
            </Text>
          ) : null}
          {dailyInstalling ? <ActivityIndicator /> : null}
          <View style={styles.button}>
            <Button
              title={
                dailyInstalled
                  ? i18n.t('ui.android-dfd-poc.daily.feature.already.installed')
                  : i18n.t('ui.android-dfd-poc.download.daily.feature')
              }
              onPress={() => void installDailyFeature()}
              disabled={dailyInstalling || dailyInstalled}
            />
          </View>
          {dailyInstalling ? (
            <View style={styles.button}>
              <Button
                title={i18n.t('ui.android-dfd-poc.cancel.daily.download')}
                onPress={() => void cancelDailyInstall()}
              />
            </View>
          ) : null}
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            onChangeText={setDailyRoomUrl}
            placeholder={i18n.t('ui.android-dfd-poc.public.https.daily.room.url')}
            style={styles.input}
            value={dailyRoomUrl}
          />
          <View style={styles.button}>
            <Button
              title={i18n.t('ui.android-dfd-poc.open.daily.video.call')}
              onPress={() => void openDailyCall()}
              disabled={!dailyInstalled || !dailyRoomUrl.trim()}
            />
          </View>
          {dailyError ? <Text style={styles.error}>{dailyError}</Text> : null}
          <Text style={styles.note}>
            {i18n.t('ui.android-dfd-poc.daily.in.call.messages.are.transient.limited.to.4')}
          </Text>
        </>
      )}

      <Text style={styles.note}>
        {i18n.t(
          'ui.android-dfd-poc.on.demand.installation.requires.an.aab.installed.through.google',
        )}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  sectionTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
  },
  button: {
    marginTop: 8,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#777',
    borderRadius: 6,
    paddingHorizontal: 10,
  },
  result: {
    color: '#137333',
  },
  error: {
    color: '#b3261e',
  },
  note: {
    marginTop: 12,
    color: '#5f6368',
  },
});
