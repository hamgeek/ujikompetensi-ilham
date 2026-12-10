import axios from 'axios';

import { useAuthStore } from '@/stores/useAuthStore';

export const api = axios.create({
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Baca baseUrl & token secara dinamis agar perubahan alamat server di halaman login langsung aktif
api.interceptors.request.use((config) => {
  const { baseUrl, token } = useAuthStore.getState();
  config.baseURL = `${baseUrl}/api`;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const reqUrl: string = error?.config?.url ?? '';

    if (status === 401 && !reqUrl.includes('/login')) {
      const { token, clearSession } = useAuthStore.getState();
      if (token) {
        await clearSession('Sesi Anda telah berakhir. Silakan masuk kembali.');
      }
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(err: unknown, fallback = 'Terjadi kendala saat menghubungi server.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; errors?: Record<string, string[]> }
      | undefined;

    if (data?.errors) {
      const firstKey = Object.keys(data.errors)[0];
      const firstMsg = firstKey ? data.errors[firstKey]?.[0] : undefined;
      if (firstMsg) return firstMsg;
    }

    if (data?.message) {
      return data.message;
    }

    if (!err.response) {
      return 'Tidak dapat terhubung ke server. Periksa alamat server backend dan koneksi internet Anda.';
    }

    if (err.response.status === 403) {
      return 'Anda tidak memiliki izin untuk mengakses data ini.';
    }
    if (err.response.status === 404) {
      return 'Data yang diminta tidak ditemukan.';
    }
    if (err.response.status === 429) {
      return 'Terlalu banyak permintaan. Tunggu beberapa saat lalu coba lagi.';
    }
  }

  return fallback;
}
