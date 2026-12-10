import type { ReactNode } from 'react';

import { useUiStore } from '@/stores/useUiStore';

import AppHeader from './AppHeader';
import AppSidebar from './AppSidebar';
import Backdrop from './Backdrop';

export default function AppLayout({ children }: { children: ReactNode }) {
    const isExpanded = useUiStore((s) => s.sidebarExpanded);
    const isHovered = useUiStore((s) => s.sidebarHovered);
    const isMobileOpen = useUiStore((s) => s.sidebarMobileOpen);

    return (
        <div className="min-h-screen xl:flex">
            <div>
                <AppSidebar />
                <Backdrop />
            </div>
            <div
                className={`flex-1 transition-all duration-300 ease-in-out ${
                    isExpanded || isHovered ? 'lg:ml-[270px]' : 'lg:ml-[84px]'
                } ${isMobileOpen ? 'ml-0' : ''}`}
            >
                <AppHeader />
                <main className="mx-auto max-w-screen-2xl p-4 md:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
