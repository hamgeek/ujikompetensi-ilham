import { createInertiaApp } from '@inertiajs/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';
import { queryClient } from '@/lib/queryClient';
import { useUiStore } from '@/stores/useUiStore';

const appName = import.meta.env.VITE_APP_NAME || 'SI-Permintaan Diskominfo';

function ThemedToaster() {
    const theme = useUiStore((s) => s.theme);
    return <Toaster theme={theme} position="top-right" richColors closeButton />;
}

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => (name.startsWith('Auth/') ? AuthLayout : AppLayout),
    strictMode: true,
    withApp(app) {
        return (
            <QueryClientProvider client={queryClient}>
                {app}
                <ThemedToaster />
            </QueryClientProvider>
        );
    },
    progress: {
        color: '#465fff',
    },
});
