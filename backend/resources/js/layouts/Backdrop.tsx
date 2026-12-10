import { useUiStore } from '@/stores/useUiStore';

export default function Backdrop() {
    const isMobileOpen = useUiStore((s) => s.sidebarMobileOpen);
    const closeMobileSidebar = useUiStore((s) => s.closeMobileSidebar);

    if (!isMobileOpen) return null;

    return (
        <div
            className="fixed inset-0 z-30 bg-gray-900/50 lg:hidden"
            onClick={closeMobileSidebar}
        />
    );
}
