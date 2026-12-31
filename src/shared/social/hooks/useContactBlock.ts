import { i18n } from '@/shared/i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import {
  getContactBlock,
  updateContactBlock,
  type BlockChange,
  type BlockedContact,
} from '@/shared/social/api/contactBlockApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

export function useContactBlock(userId: string) {
  const { data: session } = useAuthSession();
  const queryClient = useQueryClient();
  const viewerId = session?.user.id;
  const queryKey = ['communications', 'block', viewerId, userId] as const;
  const updateSession: Parameters<typeof getContactBlock>[2] = (next) => {
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, next);
  };

  function requireSession() {
    if (!session) throw new Error(i18n.t('auth.session.required'));
    return session;
  }

  const blockQuery = useQuery({
    queryKey,
    queryFn: () => getContactBlock(requireSession(), userId, updateSession),
    enabled: Boolean(session && userId),
    staleTime: 30_000,
  });
  const changeBlock = useMutation({
    mutationFn: (change: BlockChange) =>
      updateContactBlock(requireSession(), userId, change, updateSession),
    onSuccess: async (block, change) => {
      await queryClient.cancelQueries({ queryKey, exact: true });
      queryClient.setQueryData(queryKey, block);
      const blocklistKey = SOCIAL_QUERY_KEYS.blocklist(viewerId);
      await queryClient.cancelQueries({ queryKey: blocklistKey, exact: true });
      queryClient.setQueryData<BlockedContact[]>(blocklistKey, (contacts) => {
        if (block.scope === null) return contacts?.filter(({ user }) => user.id !== userId);
        const scope = block.scope;
        return contacts?.map((contact) =>
          contact.user.id === userId ? { ...contact, scope } : contact,
        );
      });
      void queryClient.invalidateQueries({ queryKey: blocklistKey, exact: true });
      void queryClient.invalidateQueries({ queryKey: ['communications', 'calls', viewerId] });
      if (change.deleteChat) {
        void queryClient.invalidateQueries({ queryKey: SOCIAL_QUERY_KEYS.inbox(viewerId) });
        void queryClient.invalidateQueries({ queryKey: ['communications', 'messages', viewerId] });
      }
    },
  });

  return { blockQuery, changeBlock };
}
