import { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';

import UserFormModal from '@/components/domain/UserFormModal';
import Badge from '@/components/tailadmin/Badge';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import ConfirmModal from '@/components/tailadmin/ConfirmModal';
import { Input, Select } from '@/components/tailadmin/FormFields';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import Pagination from '@/components/tailadmin/Pagination';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/tailadmin/Table';
import { useDeleteUser, useOpdList, useUsersList } from '@/queries/master';
import type { SharedPageProps, UserItem } from '@/types';

export default function UsersPage() {
    const { props } = usePage<SharedPageProps>();
    const currentUserId = props.auth.user?.id;

    const [search, setSearch] = useState('');
    const [peran, setPeran] = useState('');
    const [isActive, setIsActive] = useState('');
    const [sort, setSort] = useState('name');
    const [page, setPage] = useState(1);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<UserItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<UserItem | null>(null);

    const { data, isLoading } = useUsersList({
        page,
        per_page: 10,
        sort,
        filter: { search, peran, is_active: isActive },
    });
    const { data: opdRes } = useOpdList();
    const deleteMutation = useDeleteUser();

    const items = data?.data ?? [];
    const meta = data?.meta;

    const handleReset = () => {
        setSearch('');
        setPeran('');
        setIsActive('');
        setSort('name');
        setPage(1);
    };

    return (
        <>
            <Head title="Manajemen Users" />
            <PageBreadcrumb
                pageTitle="Manajemen Users"
                subtitle="Kelola akun Admin Diskominfo, Developer, dan Operator Perangkat Daerah"
                actions={
                    <Button
                        size="sm"
                        onClick={() => {
                            setEditing(null);
                            setModalOpen(true);
                        }}
                    >
                        <Plus className="h-4 w-4" />
                        Tambah User
                    </Button>
                }
            />

            <ComponentCard>
                <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="relative lg:col-span-2">
                        <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Cari nama, username, atau email..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            className="pl-9"
                        />
                    </div>
                    <Select value={peran} onChange={(e) => { setPeran(e.target.value); setPage(1); }}>
                        <option value="">Semua Peran</option>
                        <option value="admin">Admin</option>
                        <option value="developer">Developer</option>
                        <option value="operator">Operator</option>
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
                                <option value="name">Nama (A-Z)</option>
                                <option value="username">Username (A-Z)</option>
                                <option value="peran">Peran</option>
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
                            <TableCell isHeader>Nama & Username</TableCell>
                            <TableCell isHeader>Email</TableCell>
                            <TableCell isHeader>Peran</TableCell>
                            <TableCell isHeader>Perangkat Daerah</TableCell>
                            <TableCell isHeader>Status</TableCell>
                            <TableCell isHeader className="text-right">Aksi</TableCell>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="py-10 text-center text-gray-400">
                                    Memuat data pengguna...
                                </TableCell>
                            </TableRow>
                        ) : items.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="py-10 text-center text-gray-400">
                                    Tidak ada data pengguna.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell>
                                        <p className="font-medium text-gray-800 dark:text-white/90">
                                            {item.name}
                                        </p>
                                        <p className="text-xs text-gray-400">@{item.username}</p>
                                    </TableCell>
                                    <TableCell>{item.email || '-'}</TableCell>
                                    <TableCell>
                                        <Badge
                                            color={
                                                item.peran === 'admin'
                                                    ? 'primary'
                                                    : item.peran === 'developer'
                                                      ? 'info'
                                                      : 'light'
                                            }
                                            className="capitalize"
                                        >
                                            {item.peran}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{item.perangkat_daerah?.nama || '-'}</TableCell>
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
                                                disabled={item.id === currentUserId}
                                                title={
                                                    item.id === currentUserId
                                                        ? 'Tidak dapat menghapus akun sendiri'
                                                        : 'Hapus user'
                                                }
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

            <UserFormModal
                isOpen={modalOpen}
                editing={editing}
                currentUserId={currentUserId}
                opds={opdRes?.data ?? []}
                onClose={() => setModalOpen(false)}
            />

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
                title="Hapus Pengguna"
                message={`Yakin ingin menghapus akun "${deleteTarget?.name ?? ''}" (@${deleteTarget?.username ?? ''})?`}
                confirmLabel="Ya, Hapus"
                loading={deleteMutation.isPending}
            />
        </>
    );
}
