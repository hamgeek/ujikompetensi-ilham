import { router } from '@inertiajs/react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { http } from '@/lib/http';
import { buildQueryUrl, type QueryParams } from '@/lib/query';
import type {
    ApiResponse,
    KomentarItem,
    LampiranItem,
    PaginatedResponse,
    PermintaanDetail,
    PermintaanListItem,
} from '@/types';

export function usePermintaanList(params: QueryParams) {
    return useQuery({
        queryKey: ['permintaan', 'list', params],
        placeholderData: keepPreviousData,
        queryFn: async () => {
            const res = await http.get<PaginatedResponse<PermintaanListItem>>(
                buildQueryUrl('/permintaan', params)
            );
            return res.data;
        },
    });
}

export function usePermintaanDetail(id?: string) {
    return useQuery({
        queryKey: ['permintaan', 'detail', id],
        enabled: Boolean(id),
        queryFn: async () => {
            const res = await http.get<ApiResponse<PermintaanDetail>>(`/permintaan/${id}`);
            return res.data.data;
        },
    });
}

export function useCreatePermintaan() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (payload: FormData) => {
            const res = await http.post<ApiResponse<PermintaanDetail>>('/permintaan', payload);
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Permintaan berhasil diajukan.');
            void qc.invalidateQueries({ queryKey: ['permintaan'] });
            void qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
            router.reload({ only: ['notifications'] });
        },
    });
}

export function useUpdatePermintaan(id: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (payload: Record<string, unknown>) => {
            const res = await http.put<ApiResponse<PermintaanDetail>>(`/permintaan/${id}`, payload);
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Permintaan berhasil diperbarui.');
            void qc.invalidateQueries({ queryKey: ['permintaan'] });
        },
    });
}

export function useDeletePermintaan() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const res = await http.delete<ApiResponse<null>>(`/permintaan/${id}`);
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Permintaan berhasil dihapus.');
            void qc.invalidateQueries({ queryKey: ['permintaan'] });
            void qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
        },
    });
}

export function useUpdateStatusPermintaan(id: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (payload: Record<string, unknown>) => {
            const res = await http.patch<ApiResponse<unknown>>(`/permintaan/${id}/status`, payload);
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Status permintaan diperbarui.');
            void qc.invalidateQueries({ queryKey: ['permintaan'] });
            void qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
            router.reload({ only: ['notifications'] });
        },
    });
}

export function useAddProgresPermintaan(id: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (catatan: string) => {
            const res = await http.post<ApiResponse<unknown>>(`/permintaan/${id}/progres`, { catatan });
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Catatan progres ditambahkan.');
            void qc.invalidateQueries({ queryKey: ['permintaan', 'detail', id] });
            router.reload({ only: ['notifications'] });
        },
    });
}

export function useUploadLampiran(permintaanId: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (file: File) => {
            const form = new FormData();
            form.append('file', file);
            const res = await http.post<ApiResponse<LampiranItem>>(
                `/permintaan/${permintaanId}/lampiran`,
                form
            );
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Lampiran berhasil diunggah.');
            void qc.invalidateQueries({ queryKey: ['permintaan', 'detail', permintaanId] });
        },
    });
}

export function useDeleteLampiran(permintaanId: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (lampiranId: string) => {
            const res = await http.delete<ApiResponse<null>>(`/lampiran/${lampiranId}`);
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Lampiran berhasil dihapus.');
            void qc.invalidateQueries({ queryKey: ['permintaan', 'detail', permintaanId] });
        },
    });
}

export function useKomentarList(permintaanId: string) {
    return useQuery({
        queryKey: ['komentar', permintaanId],
        queryFn: async () => {
            const res = await http.get<PaginatedResponse<KomentarItem>>(
                `/permintaan/${permintaanId}/komentar?per_page=50&sort=created_at`
            );
            return res.data.data;
        },
    });
}

export function useCreateKomentar(permintaanId: string) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (pesan: string) => {
            const res = await http.post<ApiResponse<KomentarItem>>(
                `/permintaan/${permintaanId}/komentar`,
                { pesan }
            );
            return res.data;
        },
        onSuccess: (res) => {
            toast.success(res.message || 'Komentar terkirim.');
            void qc.invalidateQueries({ queryKey: ['komentar', permintaanId] });
            router.reload({ only: ['notifications'] });
        },
    });
}
