import { Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import Badge from '@/components/tailadmin/Badge';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import { TextArea } from '@/components/tailadmin/FormFields';
import { formatDateTime } from '@/lib/format';
import { getFormErrors } from '@/lib/http';
import { useCreateKomentar, useKomentarList } from '@/queries/permintaan';

export default function KomentarSection({ permintaanId }: { permintaanId: string }) {
    const [pesan, setPesan] = useState('');
    const [error, setError] = useState<string | undefined>();

    const { data: items = [], isLoading } = useKomentarList(permintaanId);
    const createMutation = useCreateKomentar(permintaanId);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!pesan.trim()) return;
        setError(undefined);

        createMutation.mutate(pesan, {
            onSuccess: () => setPesan(''),
            onError: (err) => {
                const errs = getFormErrors(err);
                if (errs.pesan) setError(errs.pesan);
            },
        });
    };

    return (
        <ComponentCard title="Diskusi & Komentar" desc="Koordinasi antara operator, admin, dan developer">
            <div className="mb-5 space-y-3">
                {isLoading ? (
                    <p className="text-sm text-gray-400">Memuat diskusi...</p>
                ) : items.length === 0 ? (
                    <p className="text-sm text-gray-400">Belum ada komentar. Mulai diskusi di bawah.</p>
                ) : (
                    items.map((item) => (
                        <div
                            key={item.id}
                            className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 dark:border-gray-800 dark:bg-white/[0.02]"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-gray-800 dark:text-white">
                                        {item.pengirim?.name ?? 'Pengguna'}
                                    </span>
                                    {item.pengirim?.peran && (
                                        <Badge color="light" className="capitalize">
                                            {item.pengirim.peran}
                                        </Badge>
                                    )}
                                </div>
                                <span className="text-xs text-gray-400">
                                    {formatDateTime(item.created_at)}
                                </span>
                            </div>
                            <p className="mt-2 whitespace-pre-line text-sm text-gray-700 dark:text-gray-300">
                                {item.pesan}
                            </p>
                        </div>
                    ))
                )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                <TextArea
                    rows={3}
                    placeholder="Tulis komentar atau pertanyaan klarifikasi..."
                    value={pesan}
                    onChange={(e) => setPesan(e.target.value)}
                    error={error}
                />
                <div className="flex justify-end">
                    <Button type="submit" size="sm" disabled={createMutation.isPending || !pesan.trim()}>
                        <Send className="h-4 w-4" />
                        {createMutation.isPending ? 'Mengirim...' : 'Kirim Komentar'}
                    </Button>
                </div>
            </form>
        </ComponentCard>
    );
}
