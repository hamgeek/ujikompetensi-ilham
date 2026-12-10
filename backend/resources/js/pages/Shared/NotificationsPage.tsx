import { Head, Link, usePage } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';

import Badge from '@/components/tailadmin/Badge';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import Pagination from '@/components/tailadmin/Pagination';
import { formatDateTime } from '@/lib/format';
import {
    useMarkAllNotificationsRead,
    useMarkNotificationRead,
    useNotificationList,
} from '@/queries/notifications';
import type { SharedPageProps } from '@/types';

export default function NotificationsPage() {
    const { props } = usePage<SharedPageProps>();
    const peran = props.auth.user?.peran;

    const [unreadOnly, setUnreadOnly] = useState(false);
    const [page, setPage] = useState(1);

    const { data, isLoading } = useNotificationList({
        page,
        per_page: 15,
        sort: '-created_at',
        filter: unreadOnly ? { unread_only: 1 } : {},
    });
    const markRead = useMarkNotificationRead();
    const markAll = useMarkAllNotificationsRead();

    const getDetailHref = (permintaanId: string | null) => {
        if (!permintaanId) return null;
        if (peran === 'admin') return `/admin/permintaan/${permintaanId}`;
        if (peran === 'developer') return `/developer/tugas/${permintaanId}`;
        return `/operator/permintaan/${permintaanId}`;
    };

    const items = data?.data ?? [];
    const meta = data?.meta;

    return (
        <>
            <Head title="Notifikasi" />
            <PageBreadcrumb
                pageTitle="Notifikasi"
                subtitle="Pemberitahuan perubahan status, penugasan, progres, dan komentar"
                actions={
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markAll.mutate()}
                        disabled={markAll.isPending}
                    >
                        <CheckCheck className="h-4 w-4" />
                        Tandai Semua Dibaca
                    </Button>
                }
            />

            <ComponentCard
                title="Daftar Notifikasi"
                action={
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            variant={!unreadOnly ? 'primary' : 'outline'}
                            onClick={() => {
                                setUnreadOnly(false);
                                setPage(1);
                            }}
                        >
                            Semua
                        </Button>
                        <Button
                            size="sm"
                            variant={unreadOnly ? 'primary' : 'outline'}
                            onClick={() => {
                                setUnreadOnly(true);
                                setPage(1);
                            }}
                        >
                            Belum Dibaca
                        </Button>
                    </div>
                }
            >
                {isLoading ? (
                    <p className="py-10 text-center text-sm text-gray-400">Memuat notifikasi...</p>
                ) : items.length === 0 ? (
                    <div className="py-12 text-center">
                        <Bell className="mx-auto mb-3 h-10 w-10 text-gray-300 dark:text-gray-600" />
                        <p className="text-sm text-gray-400">
                            {unreadOnly ? 'Tidak ada notifikasi yang belum dibaca.' : 'Belum ada notifikasi.'}
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                        {items.map((item) => {
                            const href = getDetailHref(item.permintaan_id);
                            const isUnread = item.read_at === null;
                            return (
                                <li
                                    key={item.id}
                                    className={`flex flex-wrap items-start justify-between gap-4 rounded-xl px-4 py-4 ${
                                        isUnread ? 'bg-brand-50/40 dark:bg-brand-500/[0.06]' : ''
                                    }`}
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="text-sm font-semibold text-gray-800 dark:text-white">
                                                {item.judul || 'Notifikasi'}
                                            </p>
                                            {isUnread && <Badge color="primary">Baru</Badge>}
                                        </div>
                                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                                            {item.pesan}
                                        </p>
                                        <p className="mt-1.5 text-xs text-gray-400">
                                            {formatDateTime(item.created_at)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {href && (
                                            <Link href={href}>
                                                <Button size="sm" variant="outline">
                                                    Buka Permintaan
                                                </Button>
                                            </Link>
                                        )}
                                        {isUnread && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => {
                                                    const shouldStepBack = unreadOnly && items.length === 1 && page > 1;
                                                    markRead.mutate(item.id, {
                                                        onSuccess: () => {
                                                            if (shouldStepBack) setPage((p) => Math.max(1, p - 1));
                                                        },
                                                    });
                                                }}
                                                disabled={markRead.isPending}
                                            >
                                                Tandai Dibaca
                                            </Button>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}

                {meta && (
                    <Pagination
                        page={meta.page}
                        perPage={meta.per_page}
                        total={meta.total}
                        lastPage={meta.last_page}
                        onPageChange={setPage}
                    />
                )}
            </ComponentCard>
        </>
    );
}
