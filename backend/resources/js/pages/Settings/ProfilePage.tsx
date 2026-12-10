import { type FormEvent,useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { toast } from 'sonner';

import SettingsTabs from '@/components/domain/SettingsTabs';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import ConfirmModal from '@/components/tailadmin/ConfirmModal';
import { Input, Label } from '@/components/tailadmin/FormFields';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import { queryClient } from '@/lib/queryClient';
import type { SharedPageProps } from '@/types';

export default function ProfilePage() {
    const { props } = usePage<SharedPageProps>();
    const user = props.auth.user;

    const [name, setName] = useState(user?.name ?? '');
    const [email, setEmail] = useState(user?.email ?? '');
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deletePassword, setDeletePassword] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | undefined>();

    const handleSave = (e: FormEvent) => {
        e.preventDefault();
        router.patch(
            '/settings/profile',
            { name, email },
            {
                preserveScroll: true,
                onStart: () => {
                    setSaving(true);
                    setErrors({});
                },
                onSuccess: () => {
                    toast.success('Profil berhasil diperbarui.');
                },
                onError: (err) => {
                    setErrors(err);
                    toast.error('Gagal menyimpan profil. Periksa input Anda.');
                },
                onFinish: () => setSaving(false),
            }
        );
    };

    const handleDeleteAccount = () => {
        router.delete('/settings/profile', {
            data: { password: deletePassword },
            onStart: () => {
                setDeleting(true);
                setDeleteError(undefined);
            },
            onSuccess: () => {
                queryClient.clear();
            },
            onError: (err) => {
                const msg = err.password || 'Password tidak sesuai.';
                setDeleteError(msg);
                setDeleteOpen(false);
                toast.error(msg);
            },
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <>
            <Head title="Pengaturan Profil" />
            <PageBreadcrumb pageTitle="Pengaturan Akun" subtitle="Kelola informasi profil akun Anda" />
            <SettingsTabs />

            <div className="max-w-2xl space-y-6">
                <ComponentCard title="Informasi Profil" desc="Username dan peran dikelola oleh Admin Diskominfo.">
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label>Username</Label>
                                <Input value={user?.username ?? ''} disabled />
                            </div>
                            <div>
                                <Label>Peran</Label>
                                <Input value={user?.peran ?? ''} disabled className="capitalize" />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="name">Nama Lengkap</Label>
                            <Input
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                error={errors.name}
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                error={errors.email}
                            />
                        </div>

                        <div className="pt-2">
                            <Button type="submit" disabled={saving}>
                                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </Button>
                        </div>
                    </form>
                </ComponentCard>

                {user?.peran !== 'admin' && (
                    <ComponentCard
                        title="Hapus Akun"
                        desc="Menghapus akun akan menonaktifkan sesi Anda secara permanen."
                    >
                        <div className="space-y-3">
                            <div>
                                <Label htmlFor="del-pass">Konfirmasi Password</Label>
                                <Input
                                    id="del-pass"
                                    type="password"
                                    placeholder="Masukkan password Anda untuk konfirmasi"
                                    value={deletePassword}
                                    onChange={(e) => setDeletePassword(e.target.value)}
                                    error={deleteError}
                                />
                            </div>
                            <Button
                                variant="danger"
                                onClick={() => setDeleteOpen(true)}
                                disabled={!deletePassword}
                            >
                                Hapus Akun Saya
                            </Button>
                        </div>
                    </ComponentCard>
                )}
            </div>

            <ConfirmModal
                isOpen={deleteOpen}
                onClose={() => setDeleteOpen(false)}
                onConfirm={handleDeleteAccount}
                title="Konfirmasi Hapus Akun"
                message="Apakah Anda yakin ingin menghapus akun ini? Tindakan ini tidak dapat dibatalkan."
                confirmLabel="Ya, Hapus Akun"
                loading={deleting}
            />
        </>
    );
}
