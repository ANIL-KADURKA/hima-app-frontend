export type AgoraRtmConnection = {
  publish: (recipientId: string, payload: string) => Promise<void>;
  close: () => Promise<void>;
};

export async function connectAgoraRtm(
  appId: string,
  userId: string,
  token: string,
  onMessage: (publisher: string | undefined, payload: string | undefined) => void,
): Promise<AgoraRtmConnection> {
  void appId;
  void userId;
  void token;
  void onMessage;
  throw new Error('Agora RTM requires the native application.');
}
