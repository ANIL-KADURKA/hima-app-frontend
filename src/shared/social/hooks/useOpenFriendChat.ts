import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import { APP_ROUTES } from '@/routes';
import { useAppAlert } from '@/shared/AlertProvider';
import { i18n } from '@/shared/i18n';
import { getOrCreateConversation } from '@/shared/social/api/chatApi';

export function useOpenFriendChat() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const showAlert = useAppAlert();

  return useMutation({
    mutationFn: ({ userId }: { userId: string; name: string }) => {
      if (!session) throw new Error('An authenticated session is required.');
      return getOrCreateConversation(session, userId, (nextSession) =>
        queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession),
      );
    },
    onSuccess: (conversation, { userId, name }) => {
      router.push(APP_ROUTES.conversation(conversation.id, userId, name));
    },
    onError: () => showAlert(i18n.t('chat.threadFailed')),
  });
}
