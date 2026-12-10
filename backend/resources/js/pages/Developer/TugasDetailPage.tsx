import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, ClipboardPlus, Play } from 'lucide-react';
import { useState } from 'react';

import DeveloperActionModal, {
    type DeveloperActionType,
} from '@/components/domain/DeveloperActionModal';
import KomentarSection from '@/components/domain/KomentarSection';
import LampiranSection from '@/components/domain/LampiranSection';
import PermintaanDetailCard from '@/components/domain/PermintaanDetailCard';
import RiwayatTimeline from '@/components/domain/RiwayatTimeline';
import Alert from '@/components/tailadmin/Alert';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import { usePermintaanDetail } from '@/queries/permintaan';

export default function TugasDetailPage({ permintaanId }: { permintaanId: string }) {
    const [action, setAction] = useState<DeveloperActionType>(null);
    const { data: detail, isLoading } = usePermintaanDetail(permintaanId);

    return (
        <>
            <Head title={detail ? `${detail.nomor} - Detail Tugas` : 'Detail Tugas'} />
            <PageBreadcrumb
                pageTitle={detail ? detail.nomor : 'Detail Tugas'}
                subtitle={detail?.judul}
                parentLabel="Daftar Tugas"
                parentHref="/developer/tugas"
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Link href="/developer/tugas">
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4" />
                                Kembali
                            </Button>
                        </Link>
                        {detail?.status === 'disetujui' && (
                            <Button size="sm" onClick={() => setAction('kerjakan')}>
                                <Play className="h-4 w-4" />
                                Mulai Kerjakan
                            </Button>
                        )}
                        {detail?.status === 'dikerjakan' && (
                            <>
                                <Button size="sm" variant="outline" onClick={() => setAction('progres')}>
                                    <ClipboardPlus className="h-4 w-4" />
                                    Tambah Progres
                                </Button>
                                <Button size="sm" onClick={() => setAction('selesai')}>
                                    <CheckCircle2 className="h-4 w-4" />
                                    Tandai Selesai
                                </Button>
                            </>
                        )}
                    </div>
                }
            />

            {isLoading ? (
                <ComponentCard>
                    <p className="py-10 text-center text-sm text-gray-400">Memuat detail tugas...</p>
                </ComponentCard>
            ) : !detail ? (
                <Alert variant="error" message="Detail tugas tidak ditemukan." />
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

            <DeveloperActionModal
                permintaanId={permintaanId}
                action={action}
                onClose={() => setAction(null)}
            />
        </>
    );
}
