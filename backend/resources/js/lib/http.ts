import { router } from '@inertiajs/react';
import axios from 'axios';
import { toast } from 'sonner';

import { queryClient } from '@/lib/queryClient';

export const http = axios.create({
    baseURL: '/api',
    withCredentials: true,
    withXSRFToken: true,
    headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    },
});

let isRedirecting401 = false;

// interceptor global untuk error API selain validasi 422
http.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }

        const status = error?.response?.status;
        const message = error?.response?.data?.message;

        if (status === 422) {
            return Promise.reject(error);
        }

        if (status === 401) {
            if (!isRedirecting401) {
                isRedirecting401 = true;
                queryClient.clear();
                toast.error(message || 'Sesi Anda berakhir, silakan login kembali.');
                router.visit('/login', {
                    replace: true,
                    onFinish: () => {
                        isRedirecting401 = false;
                    },
                });
            }
        } else if (status === 403) {
            toast.error(message || 'Anda tidak memiliki akses untuk aksi ini.');
        } else if (status === 404) {
            toast.error(message || 'Data tidak ditemukan.');
        } else if (status === 409) {
            toast.warning(message || 'Aksi ditolak karena kondisi data saat ini.');
        } else if (status === 419) {
            toast.error('Sesi halaman kadaluarsa. Muat ulang halaman lalu coba lagi.');
        } else if (status === 429) {
            toast.warning(message || 'Terlalu banyak permintaan. Coba beberapa saat lagi.');
        } else if (!status) {
            toast.error('Gagal terhubung ke server. Periksa koneksi jaringan Anda.');
        } else {
            toast.error(message || 'Terjadi kesalahan saat memproses permintaan.');
        }

        return Promise.reject(error);
    }
);

// ambil error validasi 422 dalam format sederhana { field: "pesan" }
export function getFormErrors(err: unknown): Record<string, string> {
    const raw = (err as { response?: { data?: { errors?: Record<string, string[]> } } })
        ?.response?.data?.errors;

    if (!raw || typeof raw !== 'object') {
        return {};
    }

    const result: Record<string, string> = {};
    for (const [key, list] of Object.entries(raw)) {
        if (Array.isArray(list) && list.length > 0) {
            result[key] = list[0];
        }
    }
    return result;
}
