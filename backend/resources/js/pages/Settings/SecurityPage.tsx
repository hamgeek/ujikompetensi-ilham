import { type FormEvent,useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { toast } from 'sonner';

import SettingsTabs from '@/components/domain/SettingsTabs';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import { Input, Label } from '@/components/tailadmin/FormFields';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';

export default function SecurityPage() {
    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        router.put(
            '/settings/password',
            {
                current_password: currentPassword,
                password,
                password_confirmation: passwordConfirmation,
            },
            {
                preserveScroll: true,
                onStart: () => {
                    setSaving(true);
                    setErrors({});
                },
                onSuccess: () => {
                    toast.success('Password berhasil diperbarui.');
                    setCurrentPassword('');
                    setPassword('');
                    setPasswordConfirmation('');
                },
                onError: (err) => {
                    setErrors(err);
                    toast.error('Gagal memperbarui password.');
                },
                onFinish: () => setSaving(false),
            }
        );
    };

    return (
        <>
            <Head title="Keamanan Password" />
            <PageBreadcrumb pageTitle="Pengaturan Akun" subtitle="Perbarui kata sandi akun Anda secara berkala" />
            <SettingsTabs />

            <div className="max-w-2xl">
                <ComponentCard title="Ubah Password" desc="Gunakan kombinasi huruf dan angka minimal 8 karakter.">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="current_password">Password Saat Ini</Label>
                            <Input
                                id="current_password"
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                error={errors.current_password}
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="password">Password Baru</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                error={errors.password}
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="password_confirmation">Konfirmasi Password Baru</Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                value={passwordConfirmation}
                                onChange={(e) => setPasswordConfirmation(e.target.value)}
                                error={errors.password_confirmation}
                                required
                            />
                        </div>

                        <div className="pt-2">
                            <Button type="submit" disabled={saving}>
                                {saving ? 'Menyimpan...' : 'Perbarui Password'}
                            </Button>
                        </div>
                    </form>
                </ComponentCard>
            </div>
        </>
    );
}
