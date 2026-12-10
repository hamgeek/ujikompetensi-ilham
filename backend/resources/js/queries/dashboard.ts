import { useQuery } from '@tanstack/react-query';

import { http } from '@/lib/http';
import { buildQueryUrl, type QueryParams } from '@/lib/query';
import type { ApiResponse, DashboardSummary, PaginatedResponse, PermintaanListItem } from '@/types';

export function useDashboardSummary() {
    return useQuery({
        queryKey: ['dashboard-summary'],
        queryFn: async () => {
            const res = await http.get<ApiResponse<DashboardSummary>>('/dashboard/summary');
            return res.data.data;
        },
    });
}

export function useRecentPermintaan(params: QueryParams = { per_page: 5, sort: '-updated_at' }) {
    return useQuery({
        queryKey: ['permintaan', 'recent', params],
        queryFn: async () => {
            const res = await http.get<PaginatedResponse<PermintaanListItem>>(
                buildQueryUrl('/permintaan', params)
            );
            return res.data.data;
        },
    });
}
