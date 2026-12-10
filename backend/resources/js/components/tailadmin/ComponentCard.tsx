import type { ReactNode } from 'react';

interface ComponentCardProps {
    title?: string;
    desc?: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}

export default function ComponentCard({
    title,
    desc,
    action,
    children,
    className = '',
}: ComponentCardProps) {
    return (
        <div
            className={`rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] ${className}`}
        >
            {(title || action) && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:px-6 dark:border-gray-800">
                    <div>
                        {title && (
                            <h3 className="text-base font-medium text-gray-800 dark:text-white/90">
                                {title}
                            </h3>
                        )}
                        {desc && (
                            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                                {desc}
                            </p>
                        )}
                    </div>
                    {action && <div className="flex items-center gap-2">{action}</div>}
                </div>
            )}
            <div className="p-5 sm:p-6">{children}</div>
        </div>
    );
}
