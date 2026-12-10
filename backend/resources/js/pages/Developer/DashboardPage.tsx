import { Head } from '@inertiajs/react';
import { CheckCircle2, Clock, ListTodo, RefreshCw, Wrench } from 'lucide-react';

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
            <Head title="Dashboard Developer" />
            <PageBreadcrumb
                pageTitle="Dashboard Developer"
                subtitle="Ringkasan tugas pengembangan aplikasi yang ditugaskan kepada Anda"
                actions={
                    <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isFetching}>
                        <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                        Muat Ulang
                    </Button>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Total Tugas"
                    value={summary?.total_permintaan ?? 0}
                    icon={<ListTodo className="h-6 w-6" />}
                />
                <MetricCard
                    label="Siap Dikerjakan"
                    value={summary?.per_status.disetujui ?? 0}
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
                    title="Tugas Terbaru"
                    items={recentItems}
                    loading={loadingRecent}
                    detailBasePath="/developer/tugas"
                    listPath="/developer/tugas"
                    showOpd
                />
            </div>
        </>
    );
}
