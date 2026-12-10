import { JenisBadge, PrioritasBadge, StatusBadge } from '@/components/domain/Badges';
import DokumenPdfButtons from '@/components/domain/DokumenPdfButtons';
import Alert from '@/components/tailadmin/Alert';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import { formatDate, formatDateTime } from '@/lib/format';
import type { PermintaanDetail } from '@/types';

export default function PermintaanDetailCard({ detail }: { detail: PermintaanDetail }) {
    return (
        <div className="space-y-4">
            {detail.alasan_penolakan && (
                <Alert variant="error" title="Alasan Penolakan" message={detail.alasan_penolakan} />
            )}
            {detail.catatan_penyelesaian && (
                <Alert
                    variant="success"
                    title="Catatan Penyelesaian"
                    message={detail.catatan_penyelesaian}
                />
            )}

            <ComponentCard
                title="Informasi Permintaan"
                action={<DokumenPdfButtons permintaanId={detail.id} status={detail.status} />}
            >
                <div className="mb-4 flex flex-wrap items-center gap-2">
                    <StatusBadge status={detail.status} />
                    <PrioritasBadge prioritas={detail.prioritas} />
                    <JenisBadge jenis={detail.jenis} />
                </div>

                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    {detail.judul}
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                    {detail.deskripsi}
                </p>

                <div className="mt-6 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-gray-800">
                    <div>
                        <p className="text-xs text-gray-400">Perangkat Daerah</p>
                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">
                            {detail.perangkat_daerah_detail?.nama || detail.perangkat_daerah || '-'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">Pemohon</p>
                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">
                            {detail.pemohon?.name || '-'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">Developer Ditugaskan</p>
                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">
                            {detail.developer?.name || 'Belum ditugaskan'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-400">Target Penyelesaian</p>
                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">
                            {formatDate(detail.target_tanggal)}
                        </p>
                    </div>
                </div>

                <div className="mt-4 grid gap-3 border-t border-gray-100 pt-4 text-xs text-gray-500 sm:grid-cols-4 dark:border-gray-800 dark:text-gray-400">
                    <div>Diajukan: {formatDateTime(detail.created_at)}</div>
                    <div>Diverifikasi: {formatDateTime(detail.milestone.verified_at)}</div>
                    <div>Disetujui: {formatDateTime(detail.milestone.approved_at)}</div>
                    <div>Selesai: {formatDateTime(detail.milestone.completed_at)}</div>
                </div>
            </ComponentCard>
        </div>
    );
}
