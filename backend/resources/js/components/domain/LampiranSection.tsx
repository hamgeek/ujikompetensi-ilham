import { type ChangeEvent,useRef, useState } from 'react';
import { Download, Eye, FileText, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';

import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import ConfirmModal from '@/components/tailadmin/ConfirmModal';
import Modal from '@/components/tailadmin/Modal';
import { formatFileSize } from '@/lib/format';
import { getFormErrors } from '@/lib/http';
import { useDeleteLampiran, useUploadLampiran } from '@/queries/permintaan';
import type { LampiranItem } from '@/types';

interface LampiranSectionProps {
    permintaanId: string;
    items: LampiranItem[];
    canManage: boolean;
}

export default function LampiranSection({ permintaanId, items, canManage }: LampiranSectionProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [deleteTarget, setDeleteTarget] = useState<LampiranItem | null>(null);
    const [previewItem, setPreviewItem] = useState<LampiranItem | null>(null);

    const uploadMutation = useUploadLampiran(permintaanId);
    const deleteMutation = useDeleteLampiran(permintaanId);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        uploadMutation.mutate(file, {
            onError: (err) => {
                const errs = getFormErrors(err);
                if (errs.file) toast.error(errs.file);
            },
            onSettled: () => {
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        deleteMutation.mutate(deleteTarget.id, {
            onSuccess: () => setDeleteTarget(null),
        });
    };

    return (
        <ComponentCard
            title="Lampiran Pendukung"
            desc="Format PDF, JPG, atau PNG (maksimal 2 MB)"
            action={
                canManage && (
                    <div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploadMutation.isPending}
                        >
                            <Upload className="h-4 w-4" />
                            {uploadMutation.isPending ? 'Mengunggah...' : 'Unggah Berkas'}
                        </Button>
                    </div>
                )
            }
        >
            {items.length === 0 ? (
                <p className="text-sm text-gray-400">Belum ada berkas lampiran.</p>
            ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                    {items.map((item) => (
                        <li
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
                                    <FileText className="h-5 w-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
                                        {item.nama_file}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        {formatFileSize(item.ukuran)} • {item.tipe}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setPreviewItem(item)}
                                >
                                    <Eye className="h-4 w-4" />
                                    Preview
                                </Button>
                                <a
                                    href={`/lampiran/${item.id}/download`}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                >
                                    <Download className="h-4 w-4" />
                                    Unduh
                                </a>
                                {canManage && (
                                    <Button
                                        size="sm"
                                        variant="danger"
                                        onClick={() => setDeleteTarget(item)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <ConfirmModal
                isOpen={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
                title="Hapus Lampiran"
                message={`Hapus berkas "${deleteTarget?.nama_file ?? ''}" dari permintaan ini?`}
                confirmLabel="Hapus"
                loading={deleteMutation.isPending}
            />

            <Modal
                isOpen={previewItem !== null}
                onClose={() => setPreviewItem(null)}
                title={previewItem?.nama_file ?? 'Pratinjau Lampiran'}
                maxWidth="4xl"
            >
                {previewItem && (
                    <div className="space-y-4">
                        {previewItem.tipe.startsWith('image/') ? (
                            <div className="flex max-h-[70vh] justify-center overflow-auto rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                                <img
                                    src={`/lampiran/${previewItem.id}/download?inline=1`}
                                    alt={previewItem.nama_file}
                                    className="max-h-[65vh] rounded object-contain"
                                />
                            </div>
                        ) : (
                            <iframe
                                src={`/lampiran/${previewItem.id}/download?inline=1`}
                                title={previewItem.nama_file}
                                className="h-[70vh] w-full rounded-lg border border-gray-200 dark:border-gray-700"
                            />
                        )}
                        <div className="flex justify-end gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    window.open(
                                        `/lampiran/${previewItem.id}/download?inline=1`,
                                        '_blank',
                                        'noopener,noreferrer'
                                    )
                                }
                            >
                                Buka di Tab Baru
                            </Button>
                            <a
                                href={`/lampiran/${previewItem.id}/download`}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-3.5 py-2 text-xs font-medium text-white hover:bg-brand-600"
                            >
                                <Download className="h-4 w-4" />
                                Unduh Berkas
                            </a>
                        </div>
                    </div>
                )}
            </Modal>
        </ComponentCard>
    );
}
