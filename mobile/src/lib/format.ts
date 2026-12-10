import type {
  JenisPermintaan,
  PeranUser,
  PrioritasPermintaan,
  StatusPermintaan,
} from '@/types/api';

export function formatDate(value?: string | null): string {
  if (!value) return '-';
  const parts = value.slice(0, 10).split('-');
  if (parts.length === 3) {
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const localDate = new Date(year, month, day);
    if (!Number.isNaN(localDate.getTime())) {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(localDate);
    }
  }
  return value;
}

export function formatDateTimeWib(value?: string | null): string {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }).format(d);
    return `${formatted} WIB`;
  } catch {
    return d.toLocaleString('id-ID');
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const STATUS_CONFIG: Record<
  StatusPermintaan,
  { label: string; bgClass: string; textClass: string; dotColor: string }
> = {
  diajukan: {
    label: 'Diajukan',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-700',
    dotColor: '#2563eb',
  },
  diverifikasi: {
    label: 'Diverifikasi',
    bgClass: 'bg-indigo-50',
    textClass: 'text-indigo-700',
    dotColor: '#4f46e5',
  },
  disetujui: {
    label: 'Disetujui',
    bgClass: 'bg-cyan-50',
    textClass: 'text-cyan-700',
    dotColor: '#0891b2',
  },
  dikerjakan: {
    label: 'Dikerjakan',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    dotColor: '#d97706',
  },
  selesai: {
    label: 'Selesai',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    dotColor: '#059669',
  },
  ditolak: {
    label: 'Ditolak',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-700',
    dotColor: '#e11d48',
  },
};

export const PRIORITAS_CONFIG: Record<
  PrioritasPermintaan,
  { label: string; bgClass: string; textClass: string }
> = {
  rendah: { label: 'Rendah', bgClass: 'bg-slate-100', textClass: 'text-slate-700' },
  sedang: { label: 'Sedang', bgClass: 'bg-amber-50', textClass: 'text-amber-700' },
  tinggi: { label: 'Tinggi', bgClass: 'bg-rose-50', textClass: 'text-rose-700' },
};

export const JENIS_LABEL: Record<JenisPermintaan, string> = {
  aplikasi_baru: 'Aplikasi Baru',
  pengembangan_fitur: 'Pengembangan Fitur',
  perbaikan_bug: 'Perbaikan Bug',
};

export const PERAN_LABEL: Record<PeranUser, string> = {
  admin: 'Admin Diskominfo',
  developer: 'Developer',
  operator: 'Operator OPD',
};
