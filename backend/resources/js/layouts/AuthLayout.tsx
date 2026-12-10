import { Moon, Sun } from 'lucide-react';
import type { ReactNode } from 'react';

import { useUiStore } from '@/stores/useUiStore';

export default function AuthLayout({ children }: { children: ReactNode }) {
    const theme = useUiStore((s) => s.theme);
    const toggleTheme = useUiStore((s) => s.toggleTheme);

    return (
        <div className="relative flex min-h-screen w-full flex-col bg-white lg:flex-row dark:bg-gray-900">
            <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10">
                <div className="mx-auto w-full max-w-md">{children}</div>
            </div>

            <div className="hidden flex-1 items-center justify-center bg-brand-950 p-10 lg:flex dark:bg-white/5">
                <div className="max-w-md text-center">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-xl font-bold text-white shadow-theme-md">
                        SI
                    </div>
                    <h2 className="mb-3 text-2xl font-semibold text-white">
                        Sistem Pengelolaan Permintaan Aplikasi
                    </h2>
                    <p className="text-sm leading-relaxed text-gray-300">
                        Portal terpadu pengajuan pembuatan aplikasi baru, pengembangan fitur,
                        dan perbaikan bug perangkat daerah bersama Diskominfo Kabupaten Nusantara Jaya.
                    </p>
                </div>
            </div>

            <button
                type="button"
                onClick={toggleTheme}
                className="fixed right-5 bottom-5 flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white shadow-theme-md hover:bg-brand-600"
                aria-label="Ganti Tema"
            >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
        </div>
    );
}
