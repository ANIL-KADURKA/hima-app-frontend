import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';

import { AUTH_QUERY_KEYS } from '@/auth/constants/query';
import { useAuthSession } from '@/auth/hooks/useAuthSession';
import type { AuthSession } from '@/auth/types/session';
import {
  cancelFriendRequest,
  followUser,
  getFriendRequests,
  getFriends,
  getFollowing,
  getPublicUserProfile,
  respondToFriendRequest,
  sendFriendRequest,
  unfollowUser,
  type FriendRequest,
} from '@/shared/social/api/socialApi';
import { SOCIAL_QUERY_KEYS } from '@/shared/social/queryKeys';
import { getPrivateNoteKey } from '@/shared/social/utils/publicProfile';
import type { AuthSessionUpdateHandler } from '@/shared/api/apiClient';

type RequestAction = 'send' | 'cancel' | 'accept';

export function usePublicUserProfile(targetUserId: string) {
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
    queryKey: SOCIAL_QUERY_KEYS.profile(viewerId, targetUserId),
    queryFn: () => getPublicUserProfile(requireSession(), targetUserId, updateSession),
    enabled: Boolean(session && targetUserId),
  });
  const friendsQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.friends(viewerId),
    queryFn: () => getFriends(requireSession(), updateSession),
    enabled: Boolean(session && targetUserId),
    staleTime: 30_000,
  });
  const followingQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.following(viewerId),
    queryFn: () => getFollowing(requireSession(), updateSession),
    enabled: Boolean(session && targetUserId),
    staleTime: 30_000,
  });
  const outgoingQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.requests(viewerId, 'outgoing'),
    queryFn: () => getFriendRequests(requireSession(), 'outgoing', updateSession),
    enabled: Boolean(session && targetUserId),
    staleTime: 30_000,
  });
  const incomingQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.requests(viewerId, 'incoming'),
    queryFn: () => getFriendRequests(requireSession(), 'incoming', updateSession),
    enabled: Boolean(session && targetUserId),
    staleTime: 30_000,
  });

  const noteQuery = useQuery({
    queryKey: SOCIAL_QUERY_KEYS.privateNote(viewerId, targetUserId),
    queryFn: () => {
      if (!viewerId) throw new Error('An authenticated session is required.');
      return SecureStore.getItemAsync(getPrivateNoteKey(viewerId, targetUserId));
    },
    enabled: Boolean(viewerId && targetUserId),
    staleTime: Infinity,
  });
  const noteMutation = useMutation({
    mutationFn: async (note: string) => {
      if (!viewerId) throw new Error('An authenticated session is required.');
      await SecureStore.setItemAsync(getPrivateNoteKey(viewerId, targetUserId), note);
      return note;
    },
    onSuccess: (note) => {
      queryClient.setQueryData(SOCIAL_QUERY_KEYS.privateNote(viewerId, targetUserId), note);
    },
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
      if (action === 'send') {
        return sendFriendRequest(activeSession, targetUserId, updateSession);
      }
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
    },
  });
  const followMutation = useMutation({
    mutationFn: (isFollowing: boolean) => {
      const activeSession = requireSession();
      return isFollowing
        ? unfollowUser(activeSession, targetUserId, updateSession)
        : followUser(activeSession, targetUserId, updateSession);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: SOCIAL_QUERY_KEYS.following(viewerId) }),
  });

  const retryStatusQueries = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: SOCIAL_QUERY_KEYS.friends(viewerId),
      exact: true,
    });
    void queryClient.invalidateQueries({
      queryKey: SOCIAL_QUERY_KEYS.following(viewerId),
      exact: true,
    });
    void queryClient.invalidateQueries({
      queryKey: SOCIAL_QUERY_KEYS.requests(viewerId, 'outgoing'),
      exact: true,
    });
    void queryClient.invalidateQueries({
      queryKey: SOCIAL_QUERY_KEYS.requests(viewerId, 'incoming'),
      exact: true,
    });
  }, [queryClient, viewerId]);

  return {
    profileQuery,
    followingQuery,
    noteQuery,
    noteMutation,
    requestMutation,
    followMutation,
    isFriend: (friendsQuery.data ?? []).some((friend) => friend.id === targetUserId),
    isFollowing: (followingQuery.data ?? []).some((user) => user.id === targetUserId),
    outgoingRequest: outgoingQuery.data?.find((request) => request.receiver.id === targetUserId),
    incomingRequest: incomingQuery.data?.find((request) => request.sender.id === targetUserId),
    statusQueryFailed:
      friendsQuery.isError ||
      followingQuery.isError ||
      outgoingQuery.isError ||
      incomingQuery.isError,
    statusQueryPending:
      friendsQuery.isPending ||
      followingQuery.isPending ||
      outgoingQuery.isPending ||
      incomingQuery.isPending,
    retryStatusQueries,
  };
}
