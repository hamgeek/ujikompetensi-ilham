import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Alert from '@/components/tailadmin/Alert';
import Button from '@/components/tailadmin/Button';
import { Label, TextArea } from '@/components/tailadmin/FormFields';
import Modal from '@/components/tailadmin/Modal';
import { getFormErrors } from '@/lib/http';
import { useAddProgresPermintaan, useUpdateStatusPermintaan } from '@/queries/permintaan';

export type DeveloperActionType = 'kerjakan' | 'progres' | 'selesai' | null;

interface Props {
    permintaanId: string;
    action: DeveloperActionType;
    onClose: () => void;
}

export default function DeveloperActionModal({ permintaanId, action, onClose }: Props) {
    const [catatan, setCatatan] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});

    const statusMutation = useUpdateStatusPermintaan(permintaanId);
    const progresMutation = useAddProgresPermintaan(permintaanId);

    const handleClose = () => {
        setCatatan('');
        setErrors({});
        onClose();
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!action) return;
        setErrors({});

        const onError = (err: unknown) => {
            const formErrs = getFormErrors(err);
            setErrors(formErrs);
            if (Object.keys(formErrs).length > 0) {
                toast.error(formErrs.status || 'Periksa kembali catatan Anda.');
            }
        };

        if (action === 'progres') {
            progresMutation.mutate(catatan, { onSuccess: handleClose, onError });
            return;
        }

        const status = action === 'kerjakan' ? 'dikerjakan' : 'selesai';
        statusMutation.mutate({ status, catatan }, { onSuccess: handleClose, onError });
    };

    const isPending = statusMutation.isPending || progresMutation.isPending;
    const title =
        action === 'kerjakan'
            ? 'Mulai Pengerjaan Tugas'
            : action === 'progres'
              ? 'Tambah Catatan Progres'
              : 'Selesaikan Permintaan';

    return (
        <Modal isOpen={action !== null} onClose={handleClose} title={title} preventClose={isPending}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {errors.status && <Alert variant="error" message={errors.status} />}
                <div>
                    <Label htmlFor="dev-catatan">
                        {action === 'kerjakan'
                            ? 'Catatan Awal (Opsional)'
                            : action === 'progres'
                              ? 'Catatan Progres (Wajib)'
                              : 'Catatan Penyelesaian (Wajib)'}
                    </Label>
                    <TextArea
                        id="dev-catatan"
                        rows={4}
                        placeholder={
                            action === 'progres'
                                ? 'Contoh: Progres 60%, modul API dan dashboard selesai.'
                                : action === 'selesai'
                                  ? 'Tuliskan ringkasan hasil pengerjaan / deployment...'
                                  : 'Catatan opsional saat mulai pengerjaan...'
                        }
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                        error={errors.catatan}
                        required={action !== 'kerjakan'}
                    />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="outline" onClick={handleClose} disabled={isPending}>
                        Batal
                    </Button>
                    <Button type="submit" disabled={isPending}>
                        {isPending ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
