import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Bell, ChevronDown, LogOut, Menu, Moon, Settings, Sun, User as UserIcon, X } from 'lucide-react';
import { toast } from 'sonner';

import { queryClient } from '@/lib/queryClient';
import { useUiStore } from '@/stores/useUiStore';
import type { SharedPageProps } from '@/types';

export default function AppHeader() {
    const theme = useUiStore((s) => s.theme);
    const toggleTheme = useUiStore((s) => s.toggleTheme);
    const isMobileOpen = useUiStore((s) => s.sidebarMobileOpen);
    const toggleSidebar = useUiStore((s) => s.toggleSidebar);
    const toggleMobileSidebar = useUiStore((s) => s.toggleMobileSidebar);

    const { props } = usePage<SharedPageProps>();
    const user = props.auth?.user;
    const unreadCount = props.notifications?.unread_count ?? 0;

    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onClickOutside = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', onClickOutside);
        return () => document.removeEventListener('mousedown', onClickOutside);
    }, []);

    const handleSidebarClick = () => {
        if (window.innerWidth >= 1024) {
            toggleSidebar();
        } else {
            toggleMobileSidebar();
        }
    };

    const handleLogout = () => {
        setMenuOpen(false);
        router.post(
            '/logout',
            {},
            {
                onSuccess: () => {
                    queryClient.clear();
                    toast.success('Berhasil keluar dari aplikasi.');
                },
            }
        );
    };

    const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

    return (
        <header className="sticky top-0 z-40 flex w-full border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div className="flex w-full items-center justify-between px-4 py-3 lg:px-6">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={handleSidebarClick}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-800"
                        aria-label="Toggle Sidebar"
                    >
                        {isMobileOpen ? (
                            <>
                                <X className="h-5 w-5 lg:hidden" />
                                <Menu className="hidden h-5 w-5 lg:block" />
                            </>
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                    <p className="hidden text-sm font-medium text-gray-700 sm:block dark:text-gray-200">
                        {user?.perangkat_daerah?.nama || 'Diskominfo Kab. Nusantara Jaya'}
                    </p>
                </div>

                <div className="flex items-center gap-2.5 sm:gap-3">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
                        aria-label="Ganti Tema"
                    >
                        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>

                    <Link
                        href="/notifications"
                        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
                        aria-label="Notifikasi"
                    >
                        <Bell className="h-4 w-4" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error-500 px-1 text-[10px] font-semibold text-white">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </Link>

                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setMenuOpen((v) => !v)}
                            className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 text-left text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-600 dark:bg-brand-500/20 dark:text-brand-300">
                                {initial}
                            </span>
                            <div className="hidden sm:block">
                                <p className="max-w-[140px] truncate text-sm font-medium text-gray-800 dark:text-gray-100">
                                    {user?.name || 'Pengguna'}
                                </p>
                                <p className="text-xs text-gray-500 capitalize dark:text-gray-400">
                                    {user?.peran || '-'}
                                </p>
                            </div>
                            <ChevronDown className="h-4 w-4 text-gray-400" />
                        </button>

                        {menuOpen && (
                            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-gray-200 bg-white p-2 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark">
                                <div className="border-b border-gray-100 px-3 py-2.5 dark:border-gray-800">
                                    <p className="truncate text-sm font-medium text-gray-800 dark:text-white">
                                        {user?.name}
                                    </p>
                                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                        @{user?.username}
                                    </p>
                                </div>
                                <div className="mt-1 flex flex-col gap-1">
                                    <Link
                                        href="/settings/profile"
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                                    >
                                        <UserIcon className="h-4 w-4" />
                                        Profil Akun
                                    </Link>
                                    <Link
                                        href="/settings/appearance"
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                                    >
                                        <Settings className="h-4 w-4" />
                                        Pengaturan
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Keluar
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
