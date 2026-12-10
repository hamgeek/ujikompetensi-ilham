import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, ClipboardList, Clock, FilePlus2, RefreshCw, Wrench } from 'lucide-react';

import {
    MetricCard,
    RecentPermintaanCard,
    StatusBreakdownCard,
} from '@/components/domain/DashboardWidgets';
import Button from '@/components/tailadmin/Button';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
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
            <Head title="Dashboard Operator" />
            <PageBreadcrumb
                pageTitle="Dashboard Operator"
                subtitle="Pantau status pengajuan aplikasi dari perangkat daerah Anda"
                actions={
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isFetching}>
                            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                            Muat Ulang
                        </Button>
                        <Link href="/operator/permintaan/create">
                            <Button size="sm">
                                <FilePlus2 className="h-4 w-4" />
                                Ajukan Permintaan
                            </Button>
                        </Link>
                    </div>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Total Pengajuan"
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
                <div className="mt-6">
                    <StatusBreakdownCard counts={summary.per_status} total={summary.total_permintaan} />
                </div>
            )}

            <div className="mt-6">
                <RecentPermintaanCard
                    title="Pengajuan Terbaru"
                    items={recentItems}
                    loading={loadingRecent}
                    detailBasePath="/operator/permintaan"
                    listPath="/operator/permintaan"
                />
            </div>
        </>
    );
}
