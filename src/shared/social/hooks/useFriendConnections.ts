import { i18n } from '@/shared/i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import {
  cancelFriendRequest,
  getFriendRequests,
  getFriends,
  respondToFriendRequest,
  sendFriendRequest,
  type DirectoryUser,
  type FriendRequest,
} from '@/shared/social/api/socialApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';

type FriendRequestAction =
  | { action: 'send'; targetUserId: string }
  | { action: 'cancel' | 'accept' | 'reject'; requestId: string };

export function useFriendConnections() {
  const focused = useIsFocused();
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const viewerId = session?.user.id;
  const friendsKey = SOCIAL_QUERY_KEYS.friends(viewerId);
  const incomingKey = SOCIAL_QUERY_KEYS.requests(viewerId, 'incoming');
  const outgoingKey = SOCIAL_QUERY_KEYS.requests(viewerId, 'outgoing');

  function requireSession() {
    if (!session) throw new Error(i18n.t('auth.session.required'));
    return session;
  }

  const updateSession: Parameters<typeof getFriends>[1] = (nextSession) => {
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
  };
  const friendsQuery = useQuery({
    queryKey: friendsKey,
    queryFn: () => getFriends(requireSession(), updateSession),
    enabled: Boolean(session && focused),
  });
  const incomingQuery = useQuery({
    queryKey: incomingKey,
    queryFn: () => getFriendRequests(requireSession(), 'incoming', updateSession),
    enabled: Boolean(session && focused),
    refetchInterval: 2_000,
  });
  const outgoingQuery = useQuery({
    queryKey: outgoingKey,
    queryFn: async () => {
      const activeSession = requireSession();
      const previous = queryClient.getQueryData<FriendRequest[]>(outgoingKey);
      const pending = await getFriendRequests(activeSession, 'outgoing', updateSession);
      if (previous?.some((request) => !pending.some(({ id }) => id === request.id))) {
        // Refresh friendships before removing the Withdraw action on another device.
        await queryClient.fetchQuery({
          queryKey: friendsKey,
          queryFn: () => getFriends(activeSession, updateSession),
          staleTime: 0,
        });
      }
      return pending;
    },
    enabled: Boolean(session && focused),
    refetchInterval: (query) => (query.state.data?.length ? 2_000 : false),
  });

  const requestMutation = useMutation({
    mutationFn: async (request: FriendRequestAction): Promise<FriendRequest | null> => {
      const activeSession = requireSession();
      if (request.action === 'send') {
        return sendFriendRequest(activeSession, request.targetUserId, updateSession);
      }
      if (request.action === 'cancel') {
        await cancelFriendRequest(activeSession, request.requestId, updateSession);
        return null;
      }
      return respondToFriendRequest(
        activeSession,
        request.requestId,
        request.action,
        updateSession,
      );
    },
    onSuccess: async (request, variables) => {
      await Promise.all(
        [friendsKey, incomingKey, outgoingKey].map((queryKey) =>
          queryClient.cancelQueries({ queryKey, exact: true }),
        ),
      );
      if (variables.action === 'send' && request) {
        queryClient.setQueryData<FriendRequest[]>(outgoingKey, (current = []) => [
          request,
          ...current.filter(({ id }) => id !== request.id),
        ]);
      } else if (variables.action === 'cancel') {
        queryClient.setQueryData<FriendRequest[]>(outgoingKey, (current) =>
          current?.filter(({ id }) => id !== variables.requestId),
        );
      } else if (request) {
        if (variables.action === 'accept') {
          queryClient.setQueryData<DirectoryUser[]>(friendsKey, (current = []) => [
            request.sender,
            ...current.filter(({ id }) => id !== request.sender.id),
          ]);
        }
        queryClient.setQueryData<FriendRequest[]>(incomingKey, (current) =>
          current?.filter(({ id }) => id !== request.id),
        );
      }
    },
    onSettled: (request) => {
      if (request?.status === 'accepted') {
        void queryClient.invalidateQueries({
          queryKey: SOCIAL_QUERY_KEYS.directoryForUser(viewerId),
        });
      }
      for (const queryKey of [friendsKey, incomingKey, outgoingKey]) {
        void queryClient.invalidateQueries({ queryKey, exact: true });
      }
    },
  });

  return { friendsQuery, incomingQuery, outgoingQuery, requestMutation };
}
