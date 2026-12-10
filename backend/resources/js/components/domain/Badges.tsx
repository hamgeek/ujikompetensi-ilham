import Badge, { type BadgeColor } from '@/components/tailadmin/Badge';

const statusConfig: Record<string, { label: string; color: BadgeColor }> = {
    diajukan: { label: 'Diajukan', color: 'info' },
    diverifikasi: { label: 'Diverifikasi', color: 'primary' },
    ditolak: { label: 'Ditolak', color: 'error' },
    disetujui: { label: 'Disetujui', color: 'warning' },
    dikerjakan: { label: 'Dikerjakan', color: 'primary' },
    selesai: { label: 'Selesai', color: 'success' },
};

const prioritasConfig: Record<string, { label: string; color: BadgeColor }> = {
    rendah: { label: 'Rendah', color: 'light' },
    sedang: { label: 'Sedang', color: 'warning' },
    tinggi: { label: 'Tinggi', color: 'error' },
};

const jenisLabels: Record<string, string> = {
    aplikasi_baru: 'Aplikasi Baru',
    pengembangan_fitur: 'Pengembangan Fitur',
    perbaikan_bug: 'Perbaikan Bug',
};

export function StatusBadge({ status }: { status: string }) {
    const item = statusConfig[status] || { label: status, color: 'light' as BadgeColor };
    return <Badge color={item.color}>{item.label}</Badge>;
}

export function PrioritasBadge({ prioritas }: { prioritas: string | null | undefined }) {
    if (!prioritas) {
        return <Badge color="light">Belum Ditetapkan</Badge>;
    }
    const item = prioritasConfig[prioritas] || { label: prioritas, color: 'light' as BadgeColor };
    return <Badge color={item.color}>{item.label}</Badge>;
}

export function JenisBadge({ jenis }: { jenis: string }) {
    return <Badge color="light">{jenisLabels[jenis] || jenis}</Badge>;
}
