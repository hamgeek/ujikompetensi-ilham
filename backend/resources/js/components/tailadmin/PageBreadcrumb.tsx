import type { ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

interface PageBreadcrumbProps {
    pageTitle: string;
    subtitle?: string;
    parentLabel?: string;
    parentHref?: string;
    actions?: ReactNode;
}

export default function PageBreadcrumb({
    pageTitle,
    subtitle,
    parentLabel = 'Dashboard',
    parentHref = '/dashboard',
    actions,
}: PageBreadcrumbProps) {
    return (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
                <h1 className="text-xl font-semibold text-gray-800 sm:text-2xl dark:text-white/90">
                    {pageTitle}
                </h1>
                {subtitle && (
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {subtitle}
                    </p>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
                {actions}
                <nav className="hidden items-center gap-1.5 text-sm text-gray-500 sm:flex dark:text-gray-400">
                    <Link href={parentHref} className="hover:text-brand-500">
                        {parentLabel}
                    </Link>
                    <ChevronRight className="h-4 w-4" />
                    <span className="font-medium text-gray-800 dark:text-white/90">
                        {pageTitle}
                    </span>
                </nav>
            </div>
        </div>
    );
}
