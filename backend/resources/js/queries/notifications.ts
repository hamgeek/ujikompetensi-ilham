import { router } from '@inertiajs/react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { http } from '@/lib/http';
import { buildQueryUrl, type QueryParams } from '@/lib/query';
import type { ApiResponse, NotificationItem, PaginatedResponse } from '@/types';

export function useNotificationList(params: QueryParams) {
    return useQuery({
        queryKey: ['notifications', params],
        placeholderData: keepPreviousData,
        queryFn: async () => {
            const res = await http.get<PaginatedResponse<NotificationItem>>(
                buildQueryUrl('/notifications', params)
            );
            return res.data;
        },
    });
}

export function useMarkNotificationRead() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const res = await http.patch<ApiResponse<unknown>>(`/notifications/${id}/read`);
            return res.data;
        },
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: ['notifications'] });
            router.reload({ only: ['notifications'] });
        },
    });
}

export function useMarkAllNotificationsRead() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            const res = await http.patch<ApiResponse<{ updated_count: number }>>(
                '/notifications/read-all'
            );
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Semua notifikasi ditandai sudah dibaca.');
            void qc.invalidateQueries({ queryKey: ['notifications'] });
            router.reload({ only: ['notifications'] });
        },
    });
}
