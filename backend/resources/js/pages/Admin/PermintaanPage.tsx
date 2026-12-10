import { Head, Link } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { useState } from 'react';

import { JenisBadge, PrioritasBadge, StatusBadge } from '@/components/domain/Badges';
import PermintaanFilterBar, {
    type PermintaanFilterState,
} from '@/components/domain/PermintaanFilterBar';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import Pagination from '@/components/tailadmin/Pagination';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/tailadmin/Table';
import { formatDate } from '@/lib/format';
import { useOpdList } from '@/queries/master';
import { usePermintaanList } from '@/queries/permintaan';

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

    const { data: opdRes } = useOpdList();
    const { data, isLoading } = usePermintaanList({
        page,
        per_page: 10,
        sort: filters.sort,
        filter: {
            search: filters.search,
            status: filters.status,
            prioritas: filters.prioritas,
            jenis: filters.jenis,
            perangkat_daerah_id: filters.perangkat_daerah_id,
        },
    });

    const items = data?.data ?? [];
    const meta = data?.meta;

    return (
        <>
            <Head title="Kelola Permintaan" />
            <PageBreadcrumb
                pageTitle="Daftar Permintaan"
                subtitle="Verifikasi, tetapkan prioritas, dan tugaskan developer untuk permintaan OPD"
            />

            <ComponentCard>
                <PermintaanFilterBar
                    filters={filters}
                    opdOptions={opdRes?.data ?? []}
                    onChange={(next) => {
                        setFilters((prev) => ({ ...prev, ...next }));
                        setPage(1);
                    }}
                    onReset={() => {
                        setFilters(defaultFilters);
                        setPage(1);
                    }}
                />

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableCell isHeader>Nomor & Judul</TableCell>
                            <TableCell isHeader>Perangkat Daerah</TableCell>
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
                                <TableCell colSpan={7} className="py-10 text-center text-gray-400">
                                    Memuat data permintaan...
                                </TableCell>
                            </TableRow>
                        ) : items.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="py-10 text-center text-gray-400">
                                    Tidak ada permintaan yang cocok dengan filter.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell>
                                        <Link
                                            href={`/admin/permintaan/${item.id}`}
                                            className="font-medium text-gray-800 hover:text-brand-500 dark:text-white/90"
                                        >
                                            {item.judul}
                                        </Link>
                                        <p className="text-xs text-gray-400">{item.nomor}</p>
                                    </TableCell>
                                    <TableCell>{item.perangkat_daerah || '-'}</TableCell>
                                    <TableCell><JenisBadge jenis={item.jenis} /></TableCell>
                                    <TableCell><StatusBadge status={item.status} /></TableCell>
                                    <TableCell><PrioritasBadge prioritas={item.prioritas} /></TableCell>
                                    <TableCell>{formatDate(item.target_tanggal)}</TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/admin/permintaan/${item.id}`}>
                                            <Button size="sm" variant="outline">
                                                <Eye className="h-4 w-4" />
                                                Detail
                                            </Button>
                                        </Link>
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
        </>
    );
}
