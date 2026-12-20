import { createAgoraRtmClient, RtmChannelType, RtmConfig } from 'agora-react-native-rtm';

import type { AgoraRtmConnection } from '@/shared/communications/agoraRtm';

export async function connectAgoraRtm(
  appId: string,
  userId: string,
  token: string,
  onMessage: (publisher: string | undefined, payload: string | undefined) => void,
): Promise<AgoraRtmConnection> {
  const client = createAgoraRtmClient(new RtmConfig({ appId, userId }));
  const messageListener = (event: { publisher?: string; message?: string }) => {
    onMessage(event.publisher, event.message);
  };
  client.addEventListener('message', messageListener);
  try {
    await client.login({ token });
  } catch (error) {
    client.removeEventListener('message', messageListener);
    client.release();
    throw error;
  }

  return {
    publish: async (recipientId, payload) => {
      await client.publish(recipientId, payload, {
        channelType: RtmChannelType.user,
      });
    },
    close: async () => {
      client.removeEventListener('message', messageListener);
      try {
        await client.logout();
      } finally {
        const releaseCode = client.release();
        if (releaseCode < 0) throw new Error(`Agora RTM release failed (${releaseCode}).`);
      }
    },
  };
}
