import { FileDown, FileText } from 'lucide-react';

import Button from '@/components/tailadmin/Button';
import type { StatusPermintaan } from '@/types';

export default function DokumenPdfButtons({
    permintaanId,
    status,
}: {
    permintaanId: string;
    status: StatusPermintaan;
}) {
    const openUrl = (url: string) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="flex flex-wrap items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={() => openUrl(`/api/permintaan/${permintaanId}/tanda-terima?inline=1`)}
            >
                <FileText className="h-4 w-4" />
                Tanda Terima PDF
            </Button>

            {status === 'selesai' && (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openUrl(`/api/permintaan/${permintaanId}/berita-acara?inline=1`)}
                >
                    <FileDown className="h-4 w-4" />
                    Berita Acara PDF
                </Button>
            )}
        </div>
    );
}
