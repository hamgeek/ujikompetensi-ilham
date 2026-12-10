import { Link, usePage } from '@inertiajs/react';

const tabs = [
    { label: 'Profil Akun', href: '/settings/profile' },
    { label: 'Keamanan Password', href: '/settings/security' },
    { label: 'Tampilan', href: '/settings/appearance' },
];

export default function SettingsTabs() {
    const { url } = usePage();
    const path = url.split('?')[0];

    return (
        <div className="mb-6 flex flex-wrap gap-2 border-b border-gray-200 pb-3 dark:border-gray-800">
            {tabs.map((tab) => {
                const active = path === tab.href;
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                            active
                                ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white'
                        }`}
                    >
                        {tab.label}
                    </Link>
                );
            })}
        </div>
    );
}
