import { Head } from '@inertiajs/react';
import { CheckCircle2, ClipboardList, Clock, RefreshCw, Wrench } from 'lucide-react';

import { PrioritasBadge } from '@/components/domain/Badges';
import {
    MetricCard,
    RecentPermintaanCard,
    StatusBreakdownCard,
} from '@/components/domain/DashboardWidgets';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/tailadmin/Table';
import { useDashboardSummary, useRecentPermintaan } from '@/queries/dashboard';

export default function DashboardPage() {
    const { data: summary, isFetching, refetch: refetchSummary } = useDashboardSummary();
    const { data: recentItems = [], isLoading: loadingRecent, refetch: refetchRecent } = useRecentPermintaan();

    const handleRefresh = () => {
        void refetchSummary();
        void refetchRecent();
    };

    return (
        <>
            <Head title="Dashboard Admin" />
            <PageBreadcrumb
                pageTitle="Dashboard Admin"
                subtitle="Ringkasan seluruh permintaan aplikasi dari semua perangkat daerah"
                actions={
                    <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isFetching}>
                        <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                        Muat Ulang
                    </Button>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Total Permintaan"
                    value={summary?.total_permintaan ?? 0}
                    icon={<ClipboardList className="h-6 w-6" />}
                />
                <MetricCard
                    label="Menunggu Verifikasi"
                    value={summary?.per_status.diajukan ?? 0}
                    icon={<Clock className="h-6 w-6" />}
                    iconBg="bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-500"
                />
                <MetricCard
                    label="Sedang Dikerjakan"
                    value={summary?.per_status.dikerjakan ?? 0}
                    icon={<Wrench className="h-6 w-6" />}
                    iconBg="bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-500"
                />
                <MetricCard
                    label="Selesai"
                    value={summary?.per_status.selesai ?? 0}
                    icon={<CheckCircle2 className="h-6 w-6" />}
                    iconBg="bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500"
                />
            </div>

            {summary && (
                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                    <StatusBreakdownCard counts={summary.per_status} total={summary.total_permintaan} />

                    <div className="space-y-6">
                        <ComponentCard title="Rekap Prioritas">
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {(['tinggi', 'sedang', 'rendah', 'belum_ditetapkan'] as const).map((key) => (
                                    <div
                                        key={key}
                                        className="rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 text-center dark:border-gray-800 dark:bg-white/[0.02]"
                                    >
                                        <PrioritasBadge prioritas={key === 'belum_ditetapkan' ? null : key} />
                                        <p className="mt-2 text-xl font-bold text-gray-800 dark:text-white">
                                            {summary.per_prioritas?.[key] ?? 0}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </ComponentCard>

                        <ComponentCard title="Rekap per Perangkat Daerah">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableCell isHeader>Kode</TableCell>
                                        <TableCell isHeader>Perangkat Daerah</TableCell>
                                        <TableCell isHeader className="text-right">Total</TableCell>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(summary.per_perangkat_daerah ?? []).length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="py-6 text-center text-gray-400">
                                                Belum ada data rekap.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        (summary.per_perangkat_daerah ?? []).map((row) => (
                                            <TableRow key={row.perangkat_daerah_id}>
                                                <TableCell className="font-mono text-xs">{row.kode}</TableCell>
                                                <TableCell className="font-medium">{row.nama}</TableCell>
                                                <TableCell className="text-right font-semibold">{row.total}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </ComponentCard>
                    </div>
                </div>
            )}

            <div className="mt-6">
                <RecentPermintaanCard
                    title="Permintaan Terbaru"
                    items={recentItems}
                    loading={loadingRecent}
                    detailBasePath="/admin/permintaan"
                    listPath="/admin/permintaan"
                    showOpd
                />
            </div>
        </>
    );
}
