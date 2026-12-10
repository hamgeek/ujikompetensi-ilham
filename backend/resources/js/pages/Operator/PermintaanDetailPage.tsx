import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';

import KomentarSection from '@/components/domain/KomentarSection';
import LampiranSection from '@/components/domain/LampiranSection';
import PermintaanDetailCard from '@/components/domain/PermintaanDetailCard';
import RiwayatTimeline from '@/components/domain/RiwayatTimeline';
import Alert from '@/components/tailadmin/Alert';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import ConfirmModal from '@/components/tailadmin/ConfirmModal';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import { useDeletePermintaan, usePermintaanDetail } from '@/queries/permintaan';

export default function PermintaanDetailPage({ permintaanId }: { permintaanId: string }) {
    const [deleteOpen, setDeleteOpen] = useState(false);

    const { data: detail, isLoading } = usePermintaanDetail(permintaanId);
    const deleteMutation = useDeletePermintaan();

    const isDiajukan = detail?.status === 'diajukan';

    const handleDelete = () => {
        deleteMutation.mutate(permintaanId, {
            onSuccess: () => router.visit('/operator/permintaan'),
        });
    };

    return (
        <>
            <Head title={detail ? `${detail.nomor} - Detail Permintaan` : 'Detail Permintaan'} />
            <PageBreadcrumb
                pageTitle={detail ? detail.nomor : 'Detail Permintaan'}
                subtitle={detail?.judul}
                parentLabel="Permintaan Saya"
                parentHref="/operator/permintaan"
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Link href="/operator/permintaan">
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4" />
                                Kembali
                            </Button>
                        </Link>
                        {isDiajukan && (
                            <>
                                <Link href={`/operator/permintaan/${permintaanId}/edit`}>
                                    <Button variant="outline" size="sm">
                                        <Pencil className="h-4 w-4" />
                                        Edit
                                    </Button>
                                </Link>
                                <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                                    <Trash2 className="h-4 w-4" />
                                    Hapus
                                </Button>
                            </>
                        )}
                    </div>
                }
            />

            {isLoading ? (
                <ComponentCard>
                    <p className="py-10 text-center text-sm text-gray-400">Memuat detail permintaan...</p>
                </ComponentCard>
            ) : !detail ? (
                <Alert variant="error" message="Data permintaan tidak dapat dimuat." />
            ) : (
                <div className="space-y-6">
                    <PermintaanDetailCard detail={detail} />

                    <LampiranSection
                        permintaanId={detail.id}
                        items={detail.lampiran ?? []}
                        canManage={isDiajukan}
                    />

                    <div className="grid gap-6 lg:grid-cols-2">
                        <RiwayatTimeline items={detail.riwayat_status ?? []} />
                        <KomentarSection permintaanId={detail.id} />
                    </div>
                </div>
            )}

            <ConfirmModal
                isOpen={deleteOpen}
                onClose={() => setDeleteOpen(false)}
                onConfirm={handleDelete}
                title="Hapus Permintaan"
                message="Yakin ingin menghapus permintaan ini?"
                confirmLabel="Ya, Hapus"
                loading={deleteMutation.isPending}
            />
        </>
    );
}
