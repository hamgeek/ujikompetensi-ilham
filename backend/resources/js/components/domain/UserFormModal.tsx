import { type FormEvent,useState } from 'react';
import { toast } from 'sonner';

import Button from '@/components/tailadmin/Button';
import { Input, Label, Select } from '@/components/tailadmin/FormFields';
import Modal from '@/components/tailadmin/Modal';
import { getFormErrors } from '@/lib/http';
import { useSaveUser } from '@/queries/master';
import type { PerangkatDaerahItem, PeranUser, UserItem } from '@/types';

interface Props {
    isOpen: boolean;
    editing: UserItem | null;
    currentUserId?: string;
    opds: PerangkatDaerahItem[];
    onClose: () => void;
}

function UserFormBody({
    editing,
    isSelf,
    opds,
    saveMutation,
    onClose,
}: {
    editing: UserItem | null;
    isSelf: boolean;
    opds: PerangkatDaerahItem[];
    saveMutation: ReturnType<typeof useSaveUser>;
    onClose: () => void;
}) {
    const [name, setName] = useState(editing?.name ?? '');
    const [username, setUsername] = useState(editing?.username ?? '');
    const [email, setEmail] = useState(editing?.email ?? '');
    const [password, setPassword] = useState('');
    const [peran, setPeran] = useState<PeranUser>(editing?.peran ?? 'operator');
    const [opdId, setOpdId] = useState(editing?.perangkat_daerah?.id ?? '');
    const [isActive, setIsActive] = useState(editing?.is_active ?? true);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setErrors({});

        const payload: Record<string, unknown> = {
            name,
            username,
            email: email.trim() === '' ? null : email.trim(),
            peran,
            perangkat_daerah_id: opdId === '' ? null : opdId,
            is_active: isActive,
        };
        if (password.trim() !== '') {
            payload.password = password;
        }

        saveMutation.mutate(
            { id: editing?.id, payload },
            {
                onSuccess: () => onClose(),
                onError: (err) => {
                    const formErrs = getFormErrors(err);
                    setErrors(formErrs);
                    if (Object.keys(formErrs).length > 0) toast.error('Periksa kembali isian formulir pengguna.');
                },
            }
        );
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <Label htmlFor="u-name">Nama Lengkap</Label>
                    <Input
                        id="u-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        error={errors.name}
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="u-username">Username</Label>
                    <Input
                        id="u-username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        error={errors.username}
                        required
                    />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <Label htmlFor="u-email">Email (Opsional)</Label>
                    <Input
                        id="u-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        error={errors.email}
                    />
                </div>
                <div>
                    <Label htmlFor="u-pass">
                        {editing ? 'Password Baru (Opsional)' : 'Password'}
                    </Label>
                    <Input
                        id="u-pass"
                        type="password"
                        placeholder={editing ? 'Kosongkan jika tidak diganti' : 'Minimal 8 karakter'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        error={errors.password}
                        required={!editing}
                    />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <Label htmlFor="u-peran">Peran</Label>
                    <Select
                        id="u-peran"
                        value={peran}
                        onChange={(e) => setPeran(e.target.value as PeranUser)}
                        error={errors.peran}
                        disabled={isSelf}
                    >
                        <option value="admin">Admin Diskominfo</option>
                        <option value="developer">Developer</option>
                        <option value="operator">Operator OPD</option>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="u-opd">
                        Perangkat Daerah {peran === 'operator' ? '(Wajib)' : '(Opsional)'}
                    </Label>
                    <Select
                        id="u-opd"
                        value={opdId}
                        onChange={(e) => setOpdId(e.target.value)}
                        error={errors.perangkat_daerah_id}
                        required={peran === 'operator'}
                    >
                        <option value="">-- Pilih OPD --</option>
                        {opds.map((opd) => (
                            <option key={opd.id} value={opd.id}>
                                {opd.kode} - {opd.nama}
                            </option>
                        ))}
                    </Select>
                </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    disabled={isSelf}
                    className="h-4 w-4 rounded border-gray-300 text-brand-500 disabled:opacity-50"
                />
                Akun Aktif
                {isSelf && (
                    <span className="text-xs text-gray-400">(tidak dapat diubah untuk akun sendiri)</span>
                )}
            </label>

            <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={onClose} disabled={saveMutation.isPending}>
                    Batal
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                    {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                </Button>
            </div>
        </form>
    );
}

export default function UserFormModal({ isOpen, editing, currentUserId, opds, onClose }: Props) {
    const saveMutation = useSaveUser();
    const isSelf = Boolean(editing && currentUserId && editing.id === currentUserId);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={editing ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
            preventClose={saveMutation.isPending}
        >
            {isOpen && (
                <UserFormBody
                    key={editing?.id ?? 'new'}
                    editing={editing}
                    isSelf={isSelf}
                    opds={opds}
                    saveMutation={saveMutation}
                    onClose={onClose}
                />
            )}
        </Modal>
    );
}
