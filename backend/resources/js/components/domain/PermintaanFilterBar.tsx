import { RotateCcw, Search } from 'lucide-react';

import Button from '@/components/tailadmin/Button';
import { Input, Select } from '@/components/tailadmin/FormFields';
import type { PerangkatDaerahItem } from '@/types';

export interface PermintaanFilterState {
    search: string;
    status: string;
    prioritas: string;
    jenis: string;
    perangkat_daerah_id: string;
    sort: string;
}

interface PermintaanFilterBarProps {
    filters: PermintaanFilterState;
    onChange: (next: Partial<PermintaanFilterState>) => void;
    onReset: () => void;
    opdOptions?: PerangkatDaerahItem[];
}

export default function PermintaanFilterBar({
    filters,
    onChange,
    onReset,
    opdOptions,
}: PermintaanFilterBarProps) {
    return (
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Cari nomor atau judul..."
                    value={filters.search}
                    onChange={(e) => onChange({ search: e.target.value })}
                    className="pl-9"
                />
            </div>

            <Select
                value={filters.status}
                onChange={(e) => onChange({ status: e.target.value })}
            >
                <option value="">Semua Status</option>
                <option value="diajukan">Diajukan</option>
                <option value="diverifikasi">Diverifikasi</option>
                <option value="disetujui">Disetujui</option>
                <option value="dikerjakan">Dikerjakan</option>
                <option value="selesai">Selesai</option>
                <option value="ditolak">Ditolak</option>
            </Select>

            <Select
                value={filters.prioritas}
                onChange={(e) => onChange({ prioritas: e.target.value })}
            >
                <option value="">Semua Prioritas</option>
                <option value="tinggi">Tinggi</option>
                <option value="sedang">Sedang</option>
                <option value="rendah">Rendah</option>
            </Select>

            <Select
                value={filters.jenis}
                onChange={(e) => onChange({ jenis: e.target.value })}
            >
                <option value="">Semua Jenis</option>
                <option value="aplikasi_baru">Aplikasi Baru</option>
                <option value="pengembangan_fitur">Pengembangan Fitur</option>
                <option value="perbaikan_bug">Perbaikan Bug</option>
            </Select>

            <div className="flex gap-2">
                <div className="flex-1">
                    <Select
                        value={filters.sort}
                        onChange={(e) => onChange({ sort: e.target.value })}
                    >
                        <option value="-updated_at">Terbaru Diubah</option>
                        <option value="-created_at">Terbaru Dibuat</option>
                        <option value="target_tanggal">Target Terdekat</option>
                        <option value="-target_tanggal">Target Terjauh</option>
                        <option value="nomor">Nomor (A-Z)</option>
                    </Select>
                </div>
                <Button variant="outline" size="sm" onClick={onReset} title="Reset filter">
                    <RotateCcw className="h-4 w-4" />
                </Button>
            </div>

            {opdOptions && opdOptions.length > 0 && (
                <div className="lg:col-span-2">
                    <Select
                        value={filters.perangkat_daerah_id}
                        onChange={(e) => onChange({ perangkat_daerah_id: e.target.value })}
                    >
                        <option value="">Semua Perangkat Daerah</option>
                        {opdOptions.map((opd) => (
                            <option key={opd.id} value={opd.id}>
                                {opd.kode} - {opd.nama}
                            </option>
                        ))}
                    </Select>
                </div>
            )}
        </div>
    );
}
