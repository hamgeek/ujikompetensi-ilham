import type { ReactNode } from 'react';
import { Link } from '@inertiajs/react';

import { JenisBadge, PrioritasBadge, StatusBadge } from '@/components/domain/Badges';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/tailadmin/Table';
import { formatDate } from '@/lib/format';
import type { PermintaanListItem, StatusPermintaan } from '@/types';

export function MetricCard({
    label,
    value,
    icon,
    iconBg = 'bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400',
    sublabel,
}: {
    label: string;
    value: number | string;
    icon: ReactNode;
    iconBg?: string;
    sublabel?: string;
}) {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconBg}`}>
                {icon}
            </div>
            <div className="mt-4">
                <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
                <h4 className="mt-1 text-2xl font-bold text-gray-800 dark:text-white/90">
                    {value}
                </h4>
                {sublabel && (
                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{sublabel}</p>
                )}
            </div>
        </div>
    );
}

const statusOrder: Array<{ key: StatusPermintaan; label: string; barColor: string }> = [
    { key: 'diajukan', label: 'Diajukan', barColor: 'bg-blue-light-500' },
    { key: 'diverifikasi', label: 'Diverifikasi', barColor: 'bg-brand-500' },
    { key: 'disetujui', label: 'Disetujui', barColor: 'bg-warning-500' },
    { key: 'dikerjakan', label: 'Dikerjakan', barColor: 'bg-brand-600' },
    { key: 'selesai', label: 'Selesai', barColor: 'bg-success-500' },
    { key: 'ditolak', label: 'Ditolak', barColor: 'bg-error-500' },
];

export function StatusBreakdownCard({
    counts,
    total,
}: {
    counts: Record<StatusPermintaan, number>;
    total: number;
}) {
    return (
        <ComponentCard title="Sebaran Status Permintaan" desc="Distribusi jumlah permintaan di tiap tahapan">
            <div className="space-y-3.5">
                {statusOrder.map(({ key, label, barColor }) => {
                    const count = counts[key] ?? 0;
                    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                    return (
                        <div key={key}>
                            <div className="mb-1 flex items-center justify-between text-sm">
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                    {label}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {count} ({pct}%)
                                </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                <div
                                    className={`h-full rounded-full ${barColor}`}
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </ComponentCard>
    );
}

export function RecentPermintaanCard({
    title,
    items,
    loading,
    detailBasePath,
    listPath,
    showOpd = false,
}: {
    title: string;
    items: PermintaanListItem[];
    loading: boolean;
    detailBasePath: string;
    listPath: string;
    showOpd?: boolean;
}) {
    return (
        <ComponentCard
            title={title}
            action={
                <Link
                    href={listPath}
                    className="text-sm font-medium text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                    Lihat Semua →
                </Link>
            }
        >
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableCell isHeader>Nomor & Judul</TableCell>
                        {showOpd && <TableCell isHeader>Perangkat Daerah</TableCell>}
                        <TableCell isHeader>Jenis</TableCell>
                        <TableCell isHeader>Status</TableCell>
                        <TableCell isHeader>Prioritas</TableCell>
                        <TableCell isHeader>Target</TableCell>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell colSpan={showOpd ? 6 : 5} className="py-8 text-center text-gray-400">
                                Memuat data permintaan...
                            </TableCell>
                        </TableRow>
                    ) : items.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={showOpd ? 6 : 5} className="py-8 text-center text-gray-400">
                                Belum ada data permintaan.
                            </TableCell>
                        </TableRow>
                    ) : (
                        items.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell>
                                    <Link
                                        href={`${detailBasePath}/${item.id}`}
                                        className="font-medium text-gray-800 hover:text-brand-500 dark:text-white/90"
                                    >
                                        {item.judul}
                                    </Link>
                                    <p className="text-xs text-gray-400">{item.nomor}</p>
                                </TableCell>
                                {showOpd && (
                                    <TableCell>{item.perangkat_daerah || '-'}</TableCell>
                                )}
                                <TableCell>
                                    <JenisBadge jenis={item.jenis} />
                                </TableCell>
                                <TableCell>
                                    <StatusBadge status={item.status} />
                                </TableCell>
                                <TableCell>
                                    <PrioritasBadge prioritas={item.prioritas} />
                                </TableCell>
                                <TableCell>{formatDate(item.target_tanggal)}</TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </ComponentCard>
    );
}
