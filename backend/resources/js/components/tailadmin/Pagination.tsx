import { ChevronLeft, ChevronRight } from 'lucide-react';

import Button from './Button';

interface PaginationProps {
    page: number;
    perPage: number;
    total: number;
    lastPage: number;
    onPageChange: (page: number) => void;
}

export default function Pagination({
    page,
    perPage,
    total,
    lastPage,
    onPageChange,
}: PaginationProps) {
    if (total === 0) return null;

    const safeLastPage = Math.max(lastPage, 1);
    const safePage = Math.min(Math.max(page, 1), safeLastPage);
    const from = Math.min((safePage - 1) * perPage + 1, total);
    const to = Math.min(safePage * perPage, total);

    return (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
                Menampilkan <span className="font-medium text-gray-700 dark:text-gray-200">{from}</span>–
                <span className="font-medium text-gray-700 dark:text-gray-200">{to}</span> dari{' '}
                <span className="font-medium text-gray-700 dark:text-gray-200">{total}</span> data
            </p>
            <div className="flex items-center gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => onPageChange(safePage - 1)}
                >
                    <ChevronLeft className="h-4 w-4" />
                    Sebelumnya
                </Button>
                <span className="px-2 text-xs font-medium text-gray-600 dark:text-gray-300">
                    Hal {safePage} / {safeLastPage}
                </span>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={safePage >= safeLastPage}
                    onClick={() => onPageChange(safePage + 1)}
                >
                    Berikutnya
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
