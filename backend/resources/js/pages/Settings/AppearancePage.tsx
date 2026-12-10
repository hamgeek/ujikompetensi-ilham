import { Head } from '@inertiajs/react';
import { Moon, Sun } from 'lucide-react';

import SettingsTabs from '@/components/domain/SettingsTabs';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import { useUiStore } from '@/stores/useUiStore';

export default function AppearancePage() {
    const theme = useUiStore((s) => s.theme);
    const setTheme = useUiStore((s) => s.setTheme);

    return (
        <>
            <Head title="Pengaturan Tampilan" />
            <PageBreadcrumb pageTitle="Pengaturan Akun" subtitle="Pilih mode tampilan antarmuka yang paling nyaman" />
            <SettingsTabs />

            <div className="max-w-2xl">
                <ComponentCard title="Mode Tampilan" desc="Pengaturan tersimpan di browser Anda.">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <button
                            type="button"
                            onClick={() => setTheme('light')}
                            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                                theme === 'light'
                                    ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/15'
                                    : 'border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.03]'
                            }`}
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                                <Sun className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="font-medium text-gray-800 dark:text-white">Mode Terang</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Latar terang standar TailAdmin</p>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setTheme('dark')}
                            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                                theme === 'dark'
                                    ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/15'
                                    : 'border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.03]'
                            }`}
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-800 text-gray-100">
                                <Moon className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="font-medium text-gray-800 dark:text-white">Mode Gelap</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Nyaman di kondisi cahaya redup</p>
                            </div>
                        </button>
                    </div>
                </ComponentCard>
            </div>
        </>
    );
}
