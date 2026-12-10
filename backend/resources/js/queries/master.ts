import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { http } from '@/lib/http';
import { buildQueryUrl, type QueryParams } from '@/lib/query';
import type { ApiResponse, PaginatedResponse, PerangkatDaerahItem, UserItem } from '@/types';

export function useOpdList(params: QueryParams = { per_page: 50, sort: 'nama' }) {
    return useQuery({
        queryKey: ['perangkat-daerah', params],
        placeholderData: keepPreviousData,
        queryFn: async () => {
            const res = await http.get<PaginatedResponse<PerangkatDaerahItem>>(
                buildQueryUrl('/perangkat-daerah', params)
            );
            return res.data;
        },
    });
}

export function useSaveOpd() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, payload }: { id?: string; payload: Record<string, unknown> }) => {
            const res = id
                ? await http.put<ApiResponse<PerangkatDaerahItem>>(`/perangkat-daerah/${id}`, payload)
                : await http.post<ApiResponse<PerangkatDaerahItem>>('/perangkat-daerah', payload);
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Data perangkat daerah disimpan.');
            void qc.invalidateQueries({ queryKey: ['perangkat-daerah'] });
        },
    });
}

export function useDeleteOpd() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const res = await http.delete<ApiResponse<null>>(`/perangkat-daerah/${id}`);
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Perangkat daerah dihapus.');
            void qc.invalidateQueries({ queryKey: ['perangkat-daerah'] });
        },
    });
}

export function useUsersList(params: QueryParams = { per_page: 10, sort: 'name' }) {
    return useQuery({
        queryKey: ['users', params],
        placeholderData: keepPreviousData,
        queryFn: async () => {
            const res = await http.get<PaginatedResponse<UserItem>>(buildQueryUrl('/users', params));
            return res.data;
        },
    });
}

export function useSaveUser() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, payload }: { id?: string; payload: Record<string, unknown> }) => {
            const res = id
                ? await http.put<ApiResponse<UserItem>>(`/users/${id}`, payload)
                : await http.post<ApiResponse<UserItem>>('/users', payload);
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Data pengguna disimpan.');
            void qc.invalidateQueries({ queryKey: ['users'] });
        },
    });
}

export function useDeleteUser() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const res = await http.delete<ApiResponse<null>>(`/users/${id}`);
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Pengguna berhasil dihapus.');
            void qc.invalidateQueries({ queryKey: ['users'] });
        },
    });
}
