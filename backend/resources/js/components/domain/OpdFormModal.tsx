import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import Button from '@/components/tailadmin/Button';
import { Input, Label, Select } from '@/components/tailadmin/FormFields';
import Modal from '@/components/tailadmin/Modal';
import { getFormErrors } from '@/lib/http';
import { useSaveOpd } from '@/queries/master';
import type { JenisPerangkatDaerah, PerangkatDaerahItem } from '@/types';

interface Props {
    isOpen: boolean;
    editing: PerangkatDaerahItem | null;
    onClose: () => void;
}

export default function OpdFormModal({ isOpen, editing, onClose }: Props) {
    const [kode, setKode] = useState('');
    const [nama, setNama] = useState('');
    const [jenis, setJenis] = useState<JenisPerangkatDaerah>('dinas');
    const [isActive, setIsActive] = useState(true);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const saveMutation = useSaveOpd();

    useEffect(() => {
        if (!isOpen) return;
        setErrors({});
        if (editing) {
            setKode(editing.kode);
            setNama(editing.nama);
            setJenis(editing.jenis);
            setIsActive(editing.is_active);
        } else {
            setKode('');
            setNama('');
            setJenis('dinas');
            setIsActive(true);
        }
    }, [editing, isOpen]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setErrors({});

        saveMutation.mutate(
            {
                id: editing?.id,
                payload: { kode, nama, jenis, is_active: isActive },
            },
            {
                onSuccess: () => onClose(),
                onError: (err) => {
                    const formErrs = getFormErrors(err);
                    setErrors(formErrs);
                    if (Object.keys(formErrs).length > 0) toast.error('Periksa kembali isian formulir OPD.');
                },
            }
        );
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={editing ? 'Edit Perangkat Daerah' : 'Tambah Perangkat Daerah'}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <Label htmlFor="opd-kode">Kode OPD</Label>
                    <Input
                        id="opd-kode"
                        placeholder="Contoh: DINAS-KES"
                        value={kode}
                        onChange={(e) => setKode(e.target.value)}
                        error={errors.kode}
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="opd-nama">Nama Perangkat Daerah</Label>
                    <Input
                        id="opd-nama"
                        placeholder="Contoh: Dinas Kesehatan"
                        value={nama}
                        onChange={(e) => setNama(e.target.value)}
                        error={errors.nama}
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="opd-jenis">Jenis</Label>
                    <Select
                        id="opd-jenis"
                        value={jenis}
                        onChange={(e) => setJenis(e.target.value as JenisPerangkatDaerah)}
                        error={errors.jenis}
                    >
                        <option value="dinas">Dinas</option>
                        <option value="badan">Badan</option>
                        <option value="kecamatan">Kecamatan</option>
                    </Select>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-brand-500"
                    />
                    Status Aktif
                </label>

                <div className="flex justify-end gap-2 pt-2">
                    <Button variant="outline" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="submit" disabled={saveMutation.isPending}>
                        {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
