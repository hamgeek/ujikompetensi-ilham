import type { ReactNode } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    Bell,
    Building2,
    ClipboardList,
    FilePlus2,
    LayoutDashboard,
    ListTodo,
    Settings,
    Users,
} from 'lucide-react';

import { useUiStore } from '@/stores/useUiStore';

interface NavItem {
    name: string;
    path: string;
    icon: ReactNode;
    exact?: boolean;
}

export default function AppSidebar() {
    const isExpanded = useUiStore((s) => s.sidebarExpanded);
    const isMobileOpen = useUiStore((s) => s.sidebarMobileOpen);
    const isHovered = useUiStore((s) => s.sidebarHovered);
    const setHovered = useUiStore((s) => s.setSidebarHovered);
    const closeMobile = useUiStore((s) => s.closeMobileSidebar);

    const page = usePage<{ auth?: { user?: { peran?: string } | null } }>();
    const currentUrl = page.url.split('?')[0];
    const peran = page.props.auth?.user?.peran;

    const showLabels = isExpanded || isHovered || isMobileOpen;

    let mainNav: NavItem[] = [];
    if (peran === 'admin') {
        mainNav = [
            { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, exact: true },
            { name: 'Daftar Permintaan', path: '/admin/permintaan', icon: <ClipboardList className="h-5 w-5" /> },
            { name: 'Perangkat Daerah', path: '/admin/perangkat-daerah', icon: <Building2 className="h-5 w-5" /> },
            { name: 'Manajemen Users', path: '/admin/users', icon: <Users className="h-5 w-5" /> },
        ];
    } else if (peran === 'developer') {
        mainNav = [
            { name: 'Dashboard', path: '/developer/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, exact: true },
            { name: 'Daftar Tugas', path: '/developer/tugas', icon: <ListTodo className="h-5 w-5" /> },
        ];
    } else if (peran === 'operator') {
        mainNav = [
            { name: 'Dashboard', path: '/operator/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, exact: true },
            { name: 'Permintaan Saya', path: '/operator/permintaan', icon: <ClipboardList className="h-5 w-5" />, exact: true },
            { name: 'Ajukan Permintaan', path: '/operator/permintaan/create', icon: <FilePlus2 className="h-5 w-5" /> },
        ];
    }

    const otherNav: NavItem[] = [
        { name: 'Notifikasi', path: '/notifications', icon: <Bell className="h-5 w-5" /> },
        { name: 'Pengaturan', path: '/settings/profile', icon: <Settings className="h-5 w-5" /> },
    ];

    const isActive = (item: NavItem) => {
        if (item.exact) return currentUrl === item.path;
        if (item.path === '/settings/profile') return currentUrl.startsWith('/settings');
        return currentUrl === item.path || currentUrl.startsWith(item.path + '/');
    };

    const renderGroup = (title: string, items: NavItem[]) => (
        <div>
            <h2
                className={`mb-3 flex text-xs font-medium tracking-wider text-gray-400 uppercase ${
                    !showLabels ? 'lg:justify-center' : 'justify-start px-3'
                }`}
            >
                {showLabels ? title : '•••'}
            </h2>
            <ul className="flex flex-col gap-1.5">
                {items.map((item) => (
                    <li key={item.path}>
                        <Link
                            href={item.path}
                            onClick={closeMobile}
                            className={`menu-item ${isActive(item) ? 'menu-item-active' : 'menu-item-inactive'} ${
                                !showLabels ? 'lg:justify-center' : ''
                            }`}
                        >
                            <span className="shrink-0">{item.icon}</span>
                            {showLabels && <span className="truncate">{item.name}</span>}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );

    return (
        <aside
            className={`fixed top-16 left-0 z-50 flex h-[calc(100vh-4rem)] flex-col border-r border-gray-200 bg-white px-4 text-gray-900 transition-all duration-300 ease-in-out lg:top-0 lg:h-screen dark:border-gray-800 dark:bg-gray-900 ${
                showLabels ? 'w-[270px]' : 'w-[84px]'
            } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
            onMouseEnter={() => !isExpanded && setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <div className={`flex py-6 ${!showLabels ? 'lg:justify-center' : 'justify-start px-2'}`}>
                <Link href="/dashboard" className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-sm font-bold text-white shadow-theme-xs">
                        SI
                    </div>
                    {showLabels && (
                        <div className="leading-tight">
                            <p className="text-base font-semibold text-gray-900 dark:text-white">
                                SI-Permintaan
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Diskominfo</p>
                        </div>
                    )}
                </Link>
            </div>

            <div className="no-scrollbar flex flex-1 flex-col gap-6 overflow-y-auto pb-6">
                {renderGroup('Menu Utama', mainNav)}
                {renderGroup('Lainnya', otherNav)}
            </div>
        </aside>
    );
}
