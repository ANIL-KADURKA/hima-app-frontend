import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import type { JsonValue } from '@/shared/utils/json';

export type Conversation = {
  id: string;
  conversationType: string;
};

export type ChatMessage = {
  id: string;
  senderId: string;
  messageText: string;
  sentAt: string;
};

export type AgoraChatCredentials = {
  appId: string;
  token: string;
  userId: string;
};

function readConversation(value: JsonValue): Conversation | null {
  if (
    !isJsonRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.conversation_type !== 'string'
  ) {
    return null;
  }
  return { id: value.id, conversationType: value.conversation_type };
}

function readMessage(value: JsonValue): ChatMessage | null {
  if (
    !isJsonRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.sender_id !== 'string' ||
    typeof value.message_text !== 'string' ||
    typeof value.sent_at !== 'string' ||
    Number.isNaN(Date.parse(value.sent_at))
  ) {
    return null;
  }
  return {
    id: value.id,
    senderId: value.sender_id,
    messageText: value.message_text,
    sentAt: value.sent_at,
  };
}

function readMessages(value: JsonValue): ChatMessage[] {
  if (!Array.isArray(value)) throw new ApiRequestError(200, 'invalid_response');
  const messages = value.map(readMessage);
  if (messages.some((message) => message === null)) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return messages.filter((message): message is ChatMessage => message !== null).reverse();
}

export async function getOrCreateConversation(
  session: AuthSession,
  participantId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<Conversation> {
  const response = await requestAuthenticatedJson(
    session,
    '/communications/conversations/',
    onSessionUpdate,
    {
      method: 'POST',
      body: { conversation_type: 'one_to_one', participant_ids: [participantId] },
    },
  );
  const conversation = readConversation(response);
  if (!conversation) throw new ApiRequestError(200, 'invalid_response');
  return conversation;
}

export async function getConversationMessages(
  session: AuthSession,
  conversationId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<ChatMessage[]> {
  const response = await getAuthenticatedJson(
    session,
    `/communications/conversations/${encodeURIComponent(conversationId)}/messages/`,
    onSessionUpdate,
  );
  return readMessages(response);
}

export async function sendConversationMessage(
  session: AuthSession,
  conversationId: string,
  messageText: string,
  clientMessageId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<ChatMessage> {
  const response = await requestAuthenticatedJson(
    session,
    `/communications/conversations/${encodeURIComponent(conversationId)}/messages/`,
    onSessionUpdate,
    {
      method: 'POST',
      body: {
        message_type: 'text',
        message_text: messageText,
        client_message_id: clientMessageId,
      },
    },
  );
  const message = readMessage(response);
  if (!message) throw new ApiRequestError(200, 'invalid_response');
  return message;
}

export async function getAgoraChatCredentials(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<AgoraChatCredentials> {
  const response = await requestAuthenticatedJson(
    session,
    '/communications/chat/token/',
    onSessionUpdate,
    { method: 'POST' },
  );
  if (
    !isJsonRecord(response) ||
    typeof response.app_id !== 'string' ||
    typeof response.token !== 'string' ||
    typeof response.uid !== 'string'
  ) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return { appId: response.app_id, token: response.token, userId: response.uid };
}

export async function getAgoraChatUserCredentials(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<AgoraChatCredentials> {
  const response = await requestAuthenticatedJson(
    session,
    '/communications/chat/agora-token/',
    onSessionUpdate,
    { method: 'POST' },
  );
  if (
    !isJsonRecord(response) ||
    typeof response.app_id !== 'string' ||
    typeof response.token !== 'string' ||
    typeof response.uid !== 'string'
  ) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  return { appId: response.app_id, token: response.token, userId: response.uid };
}
