import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Alert from '@/components/tailadmin/Alert';
import Button from '@/components/tailadmin/Button';
import { Label, Select, TextArea } from '@/components/tailadmin/FormFields';
import Modal from '@/components/tailadmin/Modal';
import { getFormErrors } from '@/lib/http';
import { useUpdateStatusPermintaan } from '@/queries/permintaan';
import type { PrioritasPermintaan, UserItem } from '@/types';

export type AdminActionType = 'verifikasi' | 'tolak' | 'setujui' | null;

interface Props {
    permintaanId: string;
    action: AdminActionType;
    developers: UserItem[];
    onClose: () => void;
}

export default function AdminStatusModal({ permintaanId, action, developers, onClose }: Props) {
    const [catatan, setCatatan] = useState('');
    const [prioritas, setPrioritas] = useState<PrioritasPermintaan>('sedang');
    const [developerId, setDeveloperId] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});

    const statusMutation = useUpdateStatusPermintaan(permintaanId);

    const handleClose = () => {
        setCatatan('');
        setPrioritas('sedang');
        setDeveloperId('');
        setErrors({});
        onClose();
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!action) return;
        setErrors({});

        const status =
            action === 'verifikasi' ? 'diverifikasi' : action === 'tolak' ? 'ditolak' : 'disetujui';

        const payload =
            status === 'disetujui'
                ? { status, prioritas, developer_id: developerId, catatan }
                : { status, catatan };

        statusMutation.mutate(payload, {
            onSuccess: () => handleClose(),
            onError: (err) => {
                const formErrs = getFormErrors(err);
                setErrors(formErrs);
                if (Object.keys(formErrs).length > 0) {
                    toast.error(formErrs.status || 'Periksa kembali isian Anda.');
                }
            },
        });
    };

    const title =
        action === 'verifikasi'
            ? 'Verifikasi Permintaan'
            : action === 'tolak'
              ? 'Tolak Permintaan'
              : 'Setujui & Tugaskan Developer';

    return (
        <Modal
            isOpen={action !== null}
            onClose={handleClose}
            title={title}
            preventClose={statusMutation.isPending}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {errors.status && <Alert variant="error" message={errors.status} />}
                {action === 'setujui' && (
                    <>
                        <div>
                            <Label htmlFor="prioritas">Tingkat Prioritas</Label>
                            <Select
                                id="prioritas"
                                value={prioritas}
                                onChange={(e) => setPrioritas(e.target.value as PrioritasPermintaan)}
                                error={errors.prioritas}
                            >
                                <option value="rendah">Rendah</option>
                                <option value="sedang">Sedang</option>
                                <option value="tinggi">Tinggi</option>
                            </Select>
                        </div>

                        <div>
                            <Label htmlFor="developer_id">Pilih Developer</Label>
                            <Select
                                id="developer_id"
                                value={developerId}
                                onChange={(e) => setDeveloperId(e.target.value)}
                                error={errors.developer_id}
                                required
                            >
                                <option value="">-- Pilih Developer Aktif --</option>
                                {developers.map((dev) => (
                                    <option key={dev.id} value={dev.id}>
                                        {dev.name} (@{dev.username})
                                    </option>
                                ))}
                            </Select>
                        </div>
                    </>
                )}

                <div>
                    <Label htmlFor="admin-catatan">
                        {action === 'tolak' ? 'Alasan Penolakan (Wajib)' : 'Catatan (Opsional)'}
                    </Label>
                    <TextArea
                        id="admin-catatan"
                        rows={4}
                        placeholder={
                            action === 'tolak'
                                ? 'Tuliskan alasan penolakan dengan jelas...'
                                : 'Tambahkan catatan untuk riwayat status...'
                        }
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                        error={errors.catatan}
                        required={action === 'tolak'}
                    />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="outline" onClick={handleClose} disabled={statusMutation.isPending}>
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        variant={action === 'tolak' ? 'danger' : 'primary'}
                        disabled={statusMutation.isPending}
                    >
                        {statusMutation.isPending ? 'Memproses...' : 'Simpan'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
