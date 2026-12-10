import { Head } from '@inertiajs/react';
import { Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';

import OpdFormModal from '@/components/domain/OpdFormModal';
import Badge from '@/components/tailadmin/Badge';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import ConfirmModal from '@/components/tailadmin/ConfirmModal';
import { Input, Select } from '@/components/tailadmin/FormFields';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import Pagination from '@/components/tailadmin/Pagination';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/tailadmin/Table';
import { useDeleteOpd, useOpdList } from '@/queries/master';
import type { PerangkatDaerahItem } from '@/types';

export default function PerangkatDaerahPage() {
    const [search, setSearch] = useState('');
    const [jenis, setJenis] = useState('');
    const [isActive, setIsActive] = useState('');
    const [sort, setSort] = useState('nama');
    const [page, setPage] = useState(1);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<PerangkatDaerahItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<PerangkatDaerahItem | null>(null);

    const { data, isLoading } = useOpdList({
        page,
        per_page: 10,
        sort,
        filter: { search, jenis, is_active: isActive },
    });
    const deleteMutation = useDeleteOpd();

    const items = data?.data ?? [];
    const meta = data?.meta;

    const handleReset = () => {
        setSearch('');
        setJenis('');
        setIsActive('');
        setSort('nama');
        setPage(1);
    };

    return (
        <>
            <Head title="Master Perangkat Daerah" />
            <PageBreadcrumb
                pageTitle="Perangkat Daerah"
                subtitle="Kelola data instansi dinas, badan, dan kecamatan"
                actions={
                    <Button
                        size="sm"
                        onClick={() => {
                            setEditing(null);
                            setModalOpen(true);
                        }}
                    >
                        <Plus className="h-4 w-4" />
                        Tambah OPD
                    </Button>
                }
            />

            <ComponentCard>
                <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="relative lg:col-span-2">
                        <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Cari kode atau nama OPD..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            className="pl-9"
                        />
                    </div>
                    <Select value={jenis} onChange={(e) => { setJenis(e.target.value); setPage(1); }}>
                        <option value="">Semua Jenis</option>
                        <option value="dinas">Dinas</option>
                        <option value="badan">Badan</option>
                        <option value="kecamatan">Kecamatan</option>
                    </Select>
                    <Select value={isActive} onChange={(e) => { setIsActive(e.target.value); setPage(1); }}>
                        <option value="">Semua Status</option>
                        <option value="1">Aktif</option>
                        <option value="0">Nonaktif</option>
                    </Select>
                    <div className="flex gap-2">
                        <div className="flex-1">
                            <Select
                                value={sort}
                                onChange={(e) => {
                                    setSort(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="nama">Nama (A-Z)</option>
                                <option value="-nama">Nama (Z-A)</option>
                                <option value="kode">Kode (A-Z)</option>
                                <option value="-created_at">Terbaru</option>
                            </Select>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleReset}>
                            <RotateCcw className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableCell isHeader>Kode</TableCell>
                            <TableCell isHeader>Nama Instansi</TableCell>
                            <TableCell isHeader>Jenis</TableCell>
                            <TableCell isHeader>Status</TableCell>
                            <TableCell isHeader className="text-right">Aksi</TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="py-10 text-center text-gray-400">
                                    Memuat data...
                                </TableCell>
                            </TableRow>
                        ) : items.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="py-10 text-center text-gray-400">
                                    Data perangkat daerah kosong.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-mono text-xs font-semibold">{item.kode}</TableCell>
                                    <TableCell className="font-medium text-gray-800 dark:text-white/90">
                                        {item.nama}
                                    </TableCell>
                                    <TableCell className="capitalize">{item.jenis}</TableCell>
                                    <TableCell>
                                        <Badge color={item.is_active ? 'success' : 'error'}>
                                            {item.is_active ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="inline-flex items-center gap-1.5">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => {
                                                    setEditing(item);
                                                    setModalOpen(true);
                                                }}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="danger"
                                                onClick={() => setDeleteTarget(item)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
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

            <OpdFormModal isOpen={modalOpen} editing={editing} onClose={() => setModalOpen(false)} />

            <ConfirmModal
                isOpen={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (!deleteTarget) return;
                    const shouldStepBack = items.length === 1 && page > 1;
                    deleteMutation.mutate(deleteTarget.id, {
                        onSuccess: () => {
                            setDeleteTarget(null);
                            if (shouldStepBack) setPage((p) => Math.max(1, p - 1));
                        },
                    });
                }}
                title="Hapus Perangkat Daerah"
                message={`Yakin ingin menghapus "${deleteTarget?.nama ?? ''}" (${deleteTarget?.kode ?? ''})?`}
                confirmLabel="Ya, Hapus"
                loading={deleteMutation.isPending}
            />
        </>
    );
}
