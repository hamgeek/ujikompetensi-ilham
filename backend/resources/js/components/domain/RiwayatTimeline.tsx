import { Clock } from 'lucide-react';

import { StatusBadge } from '@/components/domain/Badges';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import { formatDateTime } from '@/lib/format';
import type { RiwayatStatusItem } from '@/types';

export default function RiwayatTimeline({ items }: { items: RiwayatStatusItem[] }) {
    return (
        <ComponentCard title="Riwayat Status & Progres" desc="Catatan log bersifat permanen (read-only)">
            {items.length === 0 ? (
                <p className="text-sm text-gray-400">Belum ada riwayat status.</p>
            ) : (
                <ol className="relative space-y-5 border-l border-gray-200 pl-5 dark:border-gray-800">
                    {items.map((item) => (
                        <li key={item.id} className="relative">
                            <span className="absolute -left-[25px] top-1 flex h-3 w-3 rounded-full border-2 border-white bg-brand-500 dark:border-gray-900" />
                            <div className="flex flex-wrap items-center gap-2">
                                {item.status_dari && (
                                    <>
                                        <StatusBadge status={item.status_dari} />
                                        <span className="text-xs text-gray-400">→</span>
                                    </>
                                )}
                                <StatusBadge status={item.status_ke} />
                                <span className="ml-auto flex items-center gap-1 text-xs text-gray-400">
                                    <Clock className="h-3.5 w-3.5" />
                                    {formatDateTime(item.waktu)}
                                </span>
                            </div>
                            {item.catatan && (
                                <p className="mt-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:bg-white/[0.03] dark:text-gray-300">
                                    {item.catatan}
                                </p>
                            )}
                            {item.oleh && (
                                <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                                    Oleh <span className="font-medium text-gray-700 dark:text-gray-200">{item.oleh.name}</span> ({item.oleh.peran})
                                </p>
                            )}
                        </li>
                    ))}
                </ol>
            )}
        </ComponentCard>
    );
}
