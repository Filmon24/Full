'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { ApiResponse, Subscription } from '@/types';

export function useUserSubscriptions(userId: string | null | undefined) {
  return useQuery({
    queryKey: ['subscriptions', 'user', userId],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Subscription[]>>(`/subscriptions/users/${userId}`);
      return res.data.data;
    },
    enabled: !!userId,
  });
}

export function useSubscription(id: string | null | undefined) {
  return useQuery({
    queryKey: ['subscriptions', id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Subscription>>(`/subscriptions/${id}`);
      return res.data.data;
    },
    enabled: !!id,
  });
}

export function useCreateSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Subscription>) => {
      const res = await api.post<ApiResponse<Subscription> & { workflowRunId?: string }>('/subscriptions', data);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['subscriptions'] });
    },
  });
}
