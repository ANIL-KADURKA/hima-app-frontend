import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import {
  cancelFriendRequest,
  getFriendRequests,
  getFriends,
  getPublicUserProfile,
  respondToFriendRequest,
  sendFriendRequest,
  type FriendRequest,
} from '@/shared/social/api/socialApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';

type RequestAction = 'send' | 'cancel' | 'accept';

export function useChatEntryData(userId: string, onRequestSuccess: () => void) {
  const queryClient = useQueryClient();
  const { data: session } = useAuthSession();
  const viewerId = session?.user.id;
  const updateSession = useCallback<AuthSessionUpdateHandler>(
    (nextSession) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.session, nextSession);
    },
    [queryClient],
  );
  const requireSession = useCallback((): AuthSession => {
    if (!session) throw new Error('An authenticated session is required.');
    return session;
  }, [session]);

  const profileQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.profile(viewerId, userId),
    queryFn: () => getPublicUserProfile(requireSession(), userId, updateSession),
    enabled: Boolean(session && userId),
  });
  const friendsQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.friends(viewerId),
    queryFn: () => getFriends(requireSession(), updateSession),
    enabled: Boolean(session && userId),
    staleTime: 30_000,
  });
  const outgoingQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.requests(viewerId, 'outgoing'),
    queryFn: () => getFriendRequests(requireSession(), 'outgoing', updateSession),
    enabled: Boolean(session && userId),
    staleTime: 30_000,
  });
  const incomingQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.requests(viewerId, 'incoming'),
    queryFn: () => getFriendRequests(requireSession(), 'incoming', updateSession),
    enabled: Boolean(session && userId),
    staleTime: 30_000,
  });
  const requestMutation = useMutation({
    mutationFn: async ({
      action,
      requestId,
    }: {
      action: RequestAction;
      requestId?: string;
    }): Promise<FriendRequest | null> => {
      const activeSession = requireSession();
      if (action === 'send') return sendFriendRequest(activeSession, userId, updateSession);
      if (!requestId) throw new Error('A friend request ID is required.');
      if (action === 'cancel') {
        await cancelFriendRequest(activeSession, requestId, updateSession);
        return null;
      }
      return respondToFriendRequest(activeSession, requestId, 'accept', updateSession);
    },
    onSuccess: (request, variables) => {
      if (variables.action === 'send' && request) {
        queryClient.setQueryData<FriendRequest[]>(
          SOCIAL_QUERY_KEYS.requests(viewerId, 'outgoing'),
          (existing) => [request, ...(existing ?? [])],
        );
      }
      void queryClient.invalidateQueries({
        queryKey: SOCIAL_QUERY_KEYS.requests(viewerId, 'outgoing'),
      });
      void queryClient.invalidateQueries({
        queryKey: SOCIAL_QUERY_KEYS.requests(viewerId, 'incoming'),
      });
      void queryClient.invalidateQueries({ queryKey: SOCIAL_QUERY_KEYS.friends(viewerId) });
      onRequestSuccess();
    },
  });

  return {
    session,
    updateSession,
    profileQuery,
    friendsQuery,
    outgoingQuery,
    incomingQuery,
    requestMutation,
    viewerId,
  };
}
