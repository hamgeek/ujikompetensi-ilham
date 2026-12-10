import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { Eye, FilePlus2, Pencil, Trash2 } from 'lucide-react';

import { JenisBadge, PrioritasBadge, StatusBadge } from '@/components/domain/Badges';
import PermintaanFilterBar, {
    type PermintaanFilterState,
} from '@/components/domain/PermintaanFilterBar';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import ConfirmModal from '@/components/tailadmin/ConfirmModal';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import Pagination from '@/components/tailadmin/Pagination';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/tailadmin/Table';
import { formatDate } from '@/lib/format';
import { useDeletePermintaan, usePermintaanList } from '@/queries/permintaan';
import type { PermintaanListItem } from '@/types';

const defaultFilters: PermintaanFilterState = {
    search: '',
    status: '',
    prioritas: '',
    jenis: '',
    perangkat_daerah_id: '',
    sort: '-updated_at',
};

export default function PermintaanPage() {
    const [filters, setFilters] = useState<PermintaanFilterState>(defaultFilters);
    const [page, setPage] = useState(1);
    const [deleteTarget, setDeleteTarget] = useState<PermintaanListItem | null>(null);

    const { data, isLoading } = usePermintaanList({
        page,
        per_page: 10,
        sort: filters.sort,
        filter: {
            search: filters.search,
            status: filters.status,
            prioritas: filters.prioritas,
            jenis: filters.jenis,
        },
    });
    const deleteMutation = useDeletePermintaan();

    const items = data?.data ?? [];
    const meta = data?.meta;

    const handleFilterChange = (next: Partial<PermintaanFilterState>) => {
        setFilters((prev) => ({ ...prev, ...next }));
        setPage(1);
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        const shouldStepBack = items.length === 1 && page > 1;
        deleteMutation.mutate(deleteTarget.id, {
            onSuccess: () => {
                setDeleteTarget(null);
                if (shouldStepBack) setPage((p) => Math.max(1, p - 1));
            },
        });
    };

    return (
        <>
            <Head title="Daftar Permintaan Saya" />
            <PageBreadcrumb
                pageTitle="Permintaan Saya"
                subtitle="Daftar pengajuan aplikasi dari perangkat daerah Anda"
                actions={
                    <Link href="/operator/permintaan/create">
                        <Button size="sm">
                            <FilePlus2 className="h-4 w-4" />
                            Ajukan Permintaan
                        </Button>
                    </Link>
                }
            />

            <ComponentCard>
                <PermintaanFilterBar
                    filters={filters}
                    onChange={handleFilterChange}
                    onReset={() => {
                        setFilters(defaultFilters);
                        setPage(1);
                    }}
                />

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableCell isHeader>Nomor & Judul</TableCell>
                            <TableCell isHeader>Jenis</TableCell>
                            <TableCell isHeader>Status</TableCell>
                            <TableCell isHeader>Prioritas</TableCell>
                            <TableCell isHeader>Target</TableCell>
                            <TableCell isHeader className="text-right">Aksi</TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="py-10 text-center text-gray-400">
                                    Memuat data...
                                </TableCell>
                            </TableRow>
                        ) : items.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="py-10 text-center text-gray-400">
                                    Belum ada permintaan yang sesuai filter.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell>
                                        <Link
                                            href={`/operator/permintaan/${item.id}`}
                                            className="font-medium text-gray-800 hover:text-brand-500 dark:text-white/90"
                                        >
                                            {item.judul}
                                        </Link>
                                        <p className="text-xs text-gray-400">{item.nomor}</p>
                                    </TableCell>
                                    <TableCell><JenisBadge jenis={item.jenis} /></TableCell>
                                    <TableCell><StatusBadge status={item.status} /></TableCell>
                                    <TableCell><PrioritasBadge prioritas={item.prioritas} /></TableCell>
                                    <TableCell>{formatDate(item.target_tanggal)}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="inline-flex items-center gap-1.5">
                                            <Link href={`/operator/permintaan/${item.id}`}>
                                                <Button size="sm" variant="outline" title="Detail">
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            {item.status === 'diajukan' && (
                                                <>
                                                    <Link href={`/operator/permintaan/${item.id}/edit`}>
                                                        <Button size="sm" variant="outline" title="Edit">
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        size="sm"
                                                        variant="danger"
                                                        title="Hapus"
                                                        onClick={() => setDeleteTarget(item)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>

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

            <ConfirmModal
                isOpen={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleConfirmDelete}
                title="Hapus Permintaan"
                message={`Yakin ingin menghapus "${deleteTarget?.judul ?? ''}" (${deleteTarget?.nomor ?? ''})?`}
                confirmLabel="Ya, Hapus"
                loading={deleteMutation.isPending}
            />
        </>
    );
}
