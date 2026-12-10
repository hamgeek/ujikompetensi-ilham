import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type {
  ApiResponse,
  DashboardSummary,
  KomentarItem,
  NotificationItem,
  PaginatedResponse,
  PermintaanDetail,
  PermintaanListItem,
} from '@/types/api';

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<DashboardSummary>>('/dashboard/summary');
      return data.data;
    },
  });
}

export function usePermintaanList(params: {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  sort?: string;
}) {
  return useQuery({
    queryKey: ['permintaan', params],
    queryFn: async () => {
      const query: Record<string, string | number> = {
        page: params.page ?? 1,
        per_page: params.per_page ?? 10,
        sort: params.sort ?? '-updated_at',
      };
      if (params.search && params.search.trim() !== '') {
        query['filter[search]'] = params.search.trim();
      }
      if (params.status) {
        query['filter[status]'] = params.status;
      }

      const { data } = await api.get<PaginatedResponse<PermintaanListItem>>('/permintaan', {
        params: query,
      });
      return data;
    },
  });
}

export function usePermintaanDetail(id?: string) {
  return useQuery({
    queryKey: ['permintaan-detail', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<PermintaanDetail>>(`/permintaan/${id}`);
      return data.data;
    },
  });
}

export function useKomentarList(permintaanId?: string) {
  return useQuery({
    queryKey: ['permintaan-komentar', permintaanId],
    enabled: Boolean(permintaanId),
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<KomentarItem>>(
        `/permintaan/${permintaanId}/komentar`,
        { params: { per_page: 50, sort: 'created_at' } }
      );
      return data.data;
    },
  });
}

export function useCreateKomentar(permintaanId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (pesan: string) => {
      const { data } = await api.post<ApiResponse<KomentarItem>>(
        `/permintaan/${permintaanId}/komentar`,
        { pesan }
      );
      return data.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['permintaan-komentar', permintaanId] });
      void qc.invalidateQueries({ queryKey: ['notifications'] });
      void qc.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
}

export function useNotifications(params: { page?: number; unreadOnly?: boolean }) {
  return useQuery({
    queryKey: ['notifications', params],
    queryFn: async () => {
      const query: Record<string, string | number> = {
        page: params.page ?? 1,
        per_page: 15,
        sort: '-created_at',
      };
      if (params.unreadOnly) {
        query['filter[unread_only]'] = 1;
      }

      const { data } = await api.get<PaginatedResponse<NotificationItem>>('/notifications', {
        params: query,
      });
      return data;
    },
  });
}

export function useUnreadCount(enabled = true) {
  return useQuery({
    queryKey: ['notifications-unread-count'],
    enabled,
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<{ unread_count: number }>>(
        '/notifications/unread-count'
      );
      return data.data.unread_count;
    },
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (notificationId: string) => {
      await api.patch(`/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['notifications'] });
      void qc.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await api.patch('/notifications/read-all');
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['notifications'] });
      void qc.invalidateQueries({ queryKey: ['notifications-unread-count'] });
    },
  });
}
