import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, UserCheck, XCircle } from 'lucide-react';

import AdminStatusModal, { type AdminActionType } from '@/components/domain/AdminStatusModal';
import KomentarSection from '@/components/domain/KomentarSection';
import LampiranSection from '@/components/domain/LampiranSection';
import PermintaanDetailCard from '@/components/domain/PermintaanDetailCard';
import RiwayatTimeline from '@/components/domain/RiwayatTimeline';
import Alert from '@/components/tailadmin/Alert';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import { useUsersList } from '@/queries/master';
import { usePermintaanDetail } from '@/queries/permintaan';

export default function PermintaanDetailPage({ permintaanId }: { permintaanId: string }) {
    const [action, setAction] = useState<AdminActionType>(null);

    const { data: detail, isLoading } = usePermintaanDetail(permintaanId);
    const { data: devsRes } = useUsersList({
        per_page: 50,
        sort: 'name',
        filter: { peran: 'developer', is_active: 1 },
    });

    return (
        <>
            <Head title={detail ? `${detail.nomor} - Kelola Permintaan` : 'Detail Permintaan'} />
            <PageBreadcrumb
                pageTitle={detail ? detail.nomor : 'Detail Permintaan'}
                subtitle={detail?.judul}
                parentLabel="Daftar Permintaan"
                parentHref="/admin/permintaan"
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Link href="/admin/permintaan">
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4" />
                                Kembali
                            </Button>
                        </Link>
                        {detail?.status === 'diajukan' && (
                            <>
                                <Button size="sm" onClick={() => setAction('verifikasi')}>
                                    <CheckCircle2 className="h-4 w-4" />
                                    Verifikasi
                                </Button>
                                <Button size="sm" variant="danger" onClick={() => setAction('tolak')}>
                                    <XCircle className="h-4 w-4" />
                                    Tolak
                                </Button>
                            </>
                        )}
                        {detail?.status === 'diverifikasi' && (
                            <Button size="sm" onClick={() => setAction('setujui')}>
                                <UserCheck className="h-4 w-4" />
                                Setujui & Tugaskan Developer
                            </Button>
                        )}
                    </div>
                }
            />

            {isLoading ? (
                <ComponentCard>
                    <p className="py-10 text-center text-sm text-gray-400">Memuat detail permintaan...</p>
                </ComponentCard>
            ) : !detail ? (
                <Alert variant="error" message="Detail permintaan tidak ditemukan." />
            ) : (
                <div className="space-y-6">
                    <PermintaanDetailCard detail={detail} />

                    <LampiranSection
                        permintaanId={detail.id}
                        items={detail.lampiran ?? []}
                        canManage={false}
                    />

                    <div className="grid gap-6 lg:grid-cols-2">
                        <RiwayatTimeline items={detail.riwayat_status ?? []} />
                        <KomentarSection permintaanId={detail.id} />
                    </div>
                </div>
            )}

            <AdminStatusModal
                permintaanId={permintaanId}
                action={action}
                developers={devsRes?.data ?? []}
                onClose={() => setAction(null)}
            />
        </>
    );
}
