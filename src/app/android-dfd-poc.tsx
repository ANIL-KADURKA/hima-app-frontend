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
    return <Text>This proof of concept is Android-only.</Text>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Android on-demand feature POC</Text>

      <Text style={styles.sectionTitle}>Generic dynamic-feature test</Text>
      {!dfdProbe ? (
        <Text>The generic feature bridge is missing. Build a new Android development client.</Text>
      ) : (
        <>
          <Text>Probe installed: {probeInstalled ? 'yes' : 'no'}</Text>
          {probeInstallState ? (
            <Text>
              Status: {probeInstallState.status}; {progressText(probeInstallState)}
            </Text>
          ) : null}
          {probeInstalling ? <ActivityIndicator /> : null}
          <View style={styles.button}>
            <Button
              title={probeInstalled ? 'Probe already installed' : 'Download probe'}
              onPress={() => void installProbe()}
              disabled={probeInstalling || probeInstalled}
            />
          </View>
          {probeInstalling ? (
            <View style={styles.button}>
              <Button title="Cancel probe download" onPress={() => void cancelProbeInstall()} />
            </View>
          ) : null}
          <View style={styles.button}>
            <Button
              title="Invoke installed probe"
              onPress={() => void invokeProbe()}
              disabled={!probeInstalled}
            />
          </View>
          {probeMessage ? <Text style={styles.result}>{probeMessage}</Text> : null}
          {probeError ? <Text style={styles.error}>{probeError}</Text> : null}
        </>
      )}

      <Text style={styles.sectionTitle}>Agora Chat on-demand feature</Text>
      {!dfdAgoraChat ? (
        <Text>The Agora Chat bridge is missing. Build a new Android development client.</Text>
      ) : (
        <>
          <Text>Agora Chat feature installed: {chatInstalled ? 'yes' : 'no'}</Text>
          {chatInstallState ? (
            <Text>
              Status: {chatInstallState.status}; {progressText(chatInstallState)}
            </Text>
          ) : null}
          {chatInstalling ? <ActivityIndicator /> : null}
          <View style={styles.button}>
            <Button
              title={chatInstalled ? 'Agora Chat already installed' : 'Download Agora Chat'}
              onPress={() => void installChatFeature()}
              disabled={chatInstalling || chatInstalled}
            />
          </View>
          {chatInstalling ? (
            <View style={styles.button}>
              <Button title="Cancel Agora Chat download" onPress={() => void cancelChatInstall()} />
            </View>
          ) : null}
          <View style={styles.button}>
            <Button
              title="Get token and log in"
              onPress={() => void loginToChat()}
              disabled={!chatInstalled || !session || chatLoggedIn}
            />
          </View>
          {chatLoggedIn ? (
            <>
              <TextInput
                autoCapitalize="none"
                onChangeText={setRecipientId}
                placeholder="Agora Chat recipient user ID"
                style={styles.input}
                value={recipientId}
              />
              <TextInput
                onChangeText={setDraft}
                placeholder="Message"
                style={styles.input}
                value={draft}
              />
              <View style={styles.button}>
                <Button
                  title="Send Agora Chat message"
                  onPress={() => void sendChatMessage()}
                  disabled={!recipientId.trim() || !draft.trim()}
                />
              </View>
              <View style={styles.button}>
                <Button title="Log out of Agora Chat" onPress={() => void logoutFromChat()} />
              </View>
            </>
          ) : null}
          {chatStatus ? <Text style={styles.result}>{chatStatus}</Text> : null}
          {chatMessages.map((message, index) => (
            <Text key={`${index}-${message}`}>{message}</Text>
          ))}
          {chatError ? <Text style={styles.error}>{chatError}</Text> : null}
          <Text style={styles.note}>
            Test accounts must already exist in Agora Chat. This screen does not provision users.
          </Text>
        </>
      )}

      <Text style={styles.sectionTitle}>Daily video and in-call chat on demand</Text>
      {!dfdDaily ? (
        <Text>The Daily bridge is missing. Build a new Android development client.</Text>
      ) : (
        <>
          <Text>Daily feature installed: {dailyInstalled ? 'yes' : 'no'}</Text>
          {dailyInstallState ? (
            <Text>
              Status: {dailyInstallState.status}; {progressText(dailyInstallState)}
            </Text>
          ) : null}
          {dailyInstalling ? <ActivityIndicator /> : null}
          <View style={styles.button}>
            <Button
              title={dailyInstalled ? 'Daily feature already installed' : 'Download Daily feature'}
              onPress={() => void installDailyFeature()}
              disabled={dailyInstalling || dailyInstalled}
            />
          </View>
          {dailyInstalling ? (
            <View style={styles.button}>
              <Button title="Cancel Daily download" onPress={() => void cancelDailyInstall()} />
            </View>
          ) : null}
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            onChangeText={setDailyRoomUrl}
            placeholder="Public HTTPS Daily room URL"
            style={styles.input}
            value={dailyRoomUrl}
          />
          <View style={styles.button}>
            <Button
              title="Open Daily video call"
              onPress={() => void openDailyCall()}
              disabled={!dailyInstalled || !dailyRoomUrl.trim()}
            />
          </View>
          {dailyError ? <Text style={styles.error}>{dailyError}</Text> : null}
          <Text style={styles.note}>
            Daily in-call messages are transient, limited to 4 KB, and only reach participants
            currently in the room. This POC uses public rooms; private-room token delivery is not
            connected to the backend.
          </Text>
        </>
      )}

      <Text style={styles.note}>
        On-demand installation requires an AAB installed through Google Play internal testing. A
        sideloaded APK cannot validate the download flow.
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
