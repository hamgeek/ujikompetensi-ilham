import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';

interface UiState {
    theme: ThemeMode;
    sidebarExpanded: boolean;
    sidebarMobileOpen: boolean;
    sidebarHovered: boolean;
    setTheme: (theme: ThemeMode) => void;
    toggleTheme: () => void;
    toggleSidebar: () => void;
    toggleMobileSidebar: () => void;
    closeMobileSidebar: () => void;
    setSidebarHovered: (hovered: boolean) => void;
}

function getInitialTheme(): ThemeMode {
    if (typeof window === 'undefined') return 'light';
    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
}

function applyThemeToDom(theme: ThemeMode) {
    if (typeof window === 'undefined') return;
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
}

export const useUiStore = create<UiState>((set) => ({
    theme: getInitialTheme(),
    sidebarExpanded: true,
    sidebarMobileOpen: false,
    sidebarHovered: false,

    setTheme: (theme) => {
        applyThemeToDom(theme);
        set({ theme });
    },

    toggleTheme: () =>
        set((state) => {
            const next: ThemeMode = state.theme === 'light' ? 'dark' : 'light';
            applyThemeToDom(next);
            return { theme: next };
        }),

    toggleSidebar: () =>
        set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),

    toggleMobileSidebar: () =>
        set((state) => ({ sidebarMobileOpen: !state.sidebarMobileOpen })),

    closeMobileSidebar: () => set({ sidebarMobileOpen: false }),

    setSidebarHovered: (hovered) => set({ sidebarHovered: hovered }),
}));
