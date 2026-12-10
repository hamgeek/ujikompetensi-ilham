import type { ReactNode } from 'react';

export function Table({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className={`min-w-full divide-y divide-gray-200 dark:divide-gray-800 ${className}`}>
                {children}
            </table>
        </div>
    );
}

export function TableHeader({ children }: { children: ReactNode }) {
    return <thead className="bg-gray-50 dark:bg-white/[0.02]">{children}</thead>;
}

export function TableBody({ children }: { children: ReactNode }) {
    return (
        <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800 dark:bg-transparent">
            {children}
        </tbody>
    );
}

export function TableRow({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <tr className={`hover:bg-gray-50/70 dark:hover:bg-white/[0.02] ${className}`}>
            {children}
        </tr>
    );
}

export function TableCell({
    children,
    isHeader = false,
    className = '',
    colSpan,
}: {
    children: ReactNode;
    isHeader?: boolean;
    className?: string;
    colSpan?: number;
}) {
    if (isHeader) {
        return (
            <th
                colSpan={colSpan}
                className={`px-4 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase dark:text-gray-400 ${className}`}
            >
                {children}
            </th>
        );
    }

    return (
        <td
            colSpan={colSpan}
            className={`px-4 py-3.5 text-sm text-gray-700 dark:text-gray-300 ${className}`}
        >
            {children}
        </td>
    );
}
