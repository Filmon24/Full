'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { ApiResponse, Organisation, Subscription } from '@/types';

export function useOrgSubscriptions(orgId: string | null | undefined) {
  return useQuery({
    queryKey: ['org-subscriptions', orgId],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Subscription[]>>(`/organisations/${orgId}/subscriptions`);
      return res.data.data;
    },
    enabled: !!orgId,
  });
}

export function useCreateOrganisation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string; billingEmail: string }) => {
      const res = await api.post<ApiResponse<Organisation>>('/organisations', data);
      return res.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user'] });
    },
  });
}

export function useInviteMember(orgId: string | null | undefined) {
  return useMutation({
    mutationFn: async (data: { email: string; role: string }) => {
      const res = await api.post(`/organisations/${orgId}/invite`, data);
      return res.data;
    },
  });
}
