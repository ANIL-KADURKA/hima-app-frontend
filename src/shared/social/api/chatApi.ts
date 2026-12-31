import type { AuthSession } from '@/auth/types/session';
import {
  ApiRequestError,
  getAuthenticatedJson,
  isJsonRecord,
  requestAuthenticatedJson,
  type AuthSessionUpdateHandler,
} from '@/shared/api/apiClient';
import { i18n } from '@/shared/i18n';
import { readDirectoryUser, type DirectoryUser } from '@/shared/social/api/socialApi';
import type { JsonValue } from '@/shared/utils/json';

export type Conversation = {
  id: string;
  conversationType: string;
};

export type ChatMessage = {
  id: string;
  senderId: string;
  senderName: string | null;
  messageText: string;
  sentAt: string;
  receiptStatus: 'sent' | 'delivered' | 'read';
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

function readReceiptStatus(value: JsonValue | undefined): ChatMessage['receiptStatus'] {
  return value === 'delivered' || value === 'read' ? value : 'sent';
}

function readMessage(value: JsonValue): ChatMessage | null {
  if (
    !isJsonRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.sender_id !== 'string' ||
    (typeof value.message_text !== 'string' && value.message_text !== null) ||
    typeof value.sent_at !== 'string' ||
    Number.isNaN(Date.parse(value.sent_at))
  ) {
    return null;
  }
  return {
    id: value.id,
    senderId: value.sender_id,
    senderName: typeof value.sender_name === 'string' ? value.sender_name : null,
    messageText: value.message_text ?? i18n.t('chat.inbox.media'),
    sentAt: value.sent_at,
    receiptStatus: readReceiptStatus(value.receipt_status),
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

export type InboxConversation = Conversation & {
  title: string | null;
  photoUrl: string | null;
  participants: DirectoryUser[];
  latestMessage: {
    id?: string;
    text: string | null;
    type: string;
    senderId: string;
    receiptStatus: ChatMessage['receiptStatus'];
  } | null;
  activityAt: string;
  unreadCount: number;
  isPinned: boolean;
};

function readInboxConversation(value: JsonValue): InboxConversation {
  const conversation = readConversation(value);
  if (
    !conversation ||
    !isJsonRecord(value) ||
    !Array.isArray(value.participants) ||
    typeof value.created_at !== 'string' ||
    typeof value.unread_count !== 'number' ||
    !Number.isSafeInteger(value.unread_count) ||
    value.unread_count < 0
  ) {
    throw new ApiRequestError(200, 'invalid_response');
  }
  const participants = value.participants.map((entry) =>
    isJsonRecord(entry) ? readDirectoryUser(entry.user) : null,
  );
  const latest = value.last_message;
  const latestMessage =
    isJsonRecord(latest) &&
    typeof latest.message_type === 'string' &&
    typeof latest.sender_id === 'string'
      ? {
          id: typeof latest.id === 'string' ? latest.id : undefined,
          text: typeof latest.message_text === 'string' ? latest.message_text : null,
          type: latest.message_type,
          senderId: latest.sender_id,
          receiptStatus: readReceiptStatus(latest.receipt_status),
        }
      : null;
  return {
    ...conversation,
    title: typeof value.title === 'string' ? value.title : null,
    photoUrl: typeof value.photo_url === 'string' ? value.photo_url : null,
    participants: participants.filter((person): person is DirectoryUser => person !== null),
    latestMessage,
    activityAt:
      typeof value.last_message_at === 'string' ? value.last_message_at : value.created_at,
    unreadCount: value.unread_count,
    isPinned: value.is_pinned === true,
  };
}

export async function getConversationInbox(
  session: AuthSession,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<InboxConversation[]> {
  const response = await getAuthenticatedJson(
    session,
    '/communications/conversations/',
    onSessionUpdate,
  );
  if (!Array.isArray(response)) throw new ApiRequestError(200, 'invalid_response');
  return response.map(readInboxConversation);
}

export async function setConversationPinned(
  session: AuthSession,
  conversationId: string,
  isPinned: boolean,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<void> {
  await requestAuthenticatedJson(
    session,
    `/communications/conversations/${encodeURIComponent(conversationId)}/pin/`,
    onSessionUpdate,
    { method: 'PUT', body: { is_pinned: isPinned } },
  );
}

export type ConversationHistoryAction = 'clear' | 'delete';

export async function changeConversationHistory(
  session: AuthSession,
  conversationId: string,
  action: ConversationHistoryAction,
  onSessionUpdate: AuthSessionUpdateHandler,
): Promise<void> {
  await requestAuthenticatedJson(
    session,
    `/communications/conversations/${encodeURIComponent(conversationId)}/history/`,
    onSessionUpdate,
    { method: 'POST', body: { action } },
  );
}

export async function markConversationRead(
  session: AuthSession,
  conversationId: string,
  messageId: string,
  onSessionUpdate: AuthSessionUpdateHandler,
  deliveredOnly = false,
): Promise<void> {
  await requestAuthenticatedJson(
    session,
    `/communications/conversations/${encodeURIComponent(conversationId)}/read/`,
    onSessionUpdate,
    { method: 'POST', body: { message_id: messageId, delivered_only: deliveredOnly } },
  );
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
