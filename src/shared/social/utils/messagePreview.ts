import { i18n } from '@/shared/i18n';
import type { InboxConversation } from '@/shared/social/api/chatApi';

export function getLastMessagePreview(
  message: InboxConversation['latestMessage'] | undefined,
  viewerId: string | undefined,
): string | undefined {
  if (!message) return undefined;

  const summary = message.text?.trim() || i18n.t('chat.inbox.media');
  return message.senderId === viewerId ? i18n.t('chat.inbox.you', { message: summary }) : summary;
}
