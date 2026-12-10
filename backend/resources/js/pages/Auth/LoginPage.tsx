import { type FormEvent,useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

import Alert from '@/components/tailadmin/Alert';
import Button from '@/components/tailadmin/Button';
import { Input, Label } from '@/components/tailadmin/FormFields';
import { queryClient } from '@/lib/queryClient';

interface LoginPageProps {
    status?: string | null;
}

export default function LoginPage({ status }: LoginPageProps) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<{ username?: string; password?: string; general?: string }>({});

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (processing) return;

        router.post(
            '/login',
            {
                username: username.trim(),
                password,
                remember,
            },
            {
                preserveScroll: true,
                onStart: () => {
                    setProcessing(true);
                    setErrors({});
                },
                onSuccess: () => {
                    queryClient.clear();
                    toast.success('Berhasil masuk ke aplikasi.');
                },
                onError: (visitErrors) => {
                    const general =
                        !visitErrors.username && !visitErrors.password
                            ? Object.values(visitErrors)[0]
                            : undefined;

                    setErrors({
                        username: visitErrors.username,
                        password: visitErrors.password,
                        general,
                    });

                    if (general) {
                        toast.error(general);
                    }
                    setPassword('');
                },
                onHttpException: (response) => {
                    if (response.status === 419) {
                        setErrors({ general: 'Sesi halaman kadaluarsa. Silakan muat ulang dan coba lagi.' });
                        return false;
                    }
                    if (response.status === 429) {
                        setErrors({ general: 'Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi.' });
                        return false;
                    }
                },
                onNetworkError: () => {
                    setErrors({ general: 'Tidak dapat terhubung ke server.' });
                    return false;
                },
                onFinish: () => {
                    setProcessing(false);
                },
            }
        );
    };

    return (
        <>
            <Head title="Masuk" />

            <div className="mb-8">
                <div className="mb-4 flex items-center gap-3 lg:hidden">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-sm font-bold text-white">
                        SI
                    </div>
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">
                        SI-Permintaan
                    </span>
                </div>
                <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl dark:text-white">
                    Masuk ke Akun
                </h1>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Masukkan username dan password akun Anda untuk melanjutkan.
                </p>
            </div>

            {status && (
                <div className="mb-5">
                    <Alert variant="success" message={status} />
                </div>
            )}

            {errors.general && (
                <div className="mb-5">
                    <Alert variant="error" message={errors.general} />
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <Label htmlFor="username">Username</Label>
                    <Input
                        id="username"
                        name="username"
                        type="text"
                        autoComplete="username"
                        placeholder="contoh: admin atau operator.dinas"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        error={errors.username}
                        required
                    />
                </div>

                <div>
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                        <Input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            placeholder="Masukkan password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            error={errors.password}
                            className="pr-10"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute top-2.5 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            aria-label="Tampilkan password"
                        >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <input
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                        />
                        Ingat saya
                    </label>
                </div>

                <Button type="submit" className="w-full" disabled={processing}>
                    {processing ? 'Memproses...' : 'Masuk'}
                </Button>
            </form>
        </>
    );
}
