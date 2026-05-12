'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { ApiResponse, User } from '@/types';

export function useUser(id: string | null | undefined) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<User>>(`/users/${id}`);
      return res.data.data;
    },
    enabled: !!id,
  });
}
