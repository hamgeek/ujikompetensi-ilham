import { type FormEvent,useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

import Alert from '@/components/tailadmin/Alert';
import Button from '@/components/tailadmin/Button';
import ComponentCard from '@/components/tailadmin/ComponentCard';
import { Input, Label, Select, TextArea } from '@/components/tailadmin/FormFields';
import PageBreadcrumb from '@/components/tailadmin/PageBreadcrumb';
import { getFormErrors } from '@/lib/http';
import {
    useCreatePermintaan,
    usePermintaanDetail,
    useUpdatePermintaan,
} from '@/queries/permintaan';
import type { JenisPermintaan, PermintaanDetail } from '@/types';

interface Props {
    mode: 'create' | 'edit';
    permintaanId?: string;
}

function PermintaanFormBody({
    isEdit,
    permintaanId,
    initial,
}: {
    isEdit: boolean;
    permintaanId?: string;
    initial?: PermintaanDetail;
}) {
    const [judul, setJudul] = useState(initial?.judul ?? '');
    const [jenis, setJenis] = useState<JenisPermintaan>(initial?.jenis ?? 'aplikasi_baru');
    const [deskripsi, setDeskripsi] = useState(initial?.deskripsi ?? '');
    const [targetTanggal, setTargetTanggal] = useState(initial?.target_tanggal ?? '');
    const [lampiran, setLampiran] = useState<File | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const createMutation = useCreatePermintaan();
    const updateMutation = useUpdatePermintaan(permintaanId ?? '');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setErrors({});

        if (isEdit && permintaanId) {
            updateMutation.mutate(
                { judul, jenis, deskripsi, target_tanggal: targetTanggal },
                {
                    onSuccess: () => router.visit(`/operator/permintaan/${permintaanId}`),
                    onError: (err) => {
                        const formErrs = getFormErrors(err);
                        setErrors(formErrs);
                        if (Object.keys(formErrs).length > 0) toast.error('Periksa kembali isian formulir.');
                    },
                }
            );
            return;
        }

        const payload = new FormData();
        payload.append('judul', judul);
        payload.append('jenis', jenis);
        payload.append('deskripsi', deskripsi);
        payload.append('target_tanggal', targetTanggal);
        if (lampiran) payload.append('lampiran', lampiran);

        createMutation.mutate(payload, {
            onSuccess: (res) => router.visit(`/operator/permintaan/${res.data.id}`),
            onError: (err) => {
                const formErrs = getFormErrors(err);
                setErrors(formErrs);
                if (Object.keys(formErrs).length > 0) toast.error('Periksa kembali isian formulir.');
            },
        });
    };

    const isSaving = createMutation.isPending || updateMutation.isPending;

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <Label htmlFor="judul">Judul Permintaan</Label>
                <Input
                    id="judul"
                    placeholder="Contoh: Sistem Informasi Layanan Surat Masuk"
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    error={errors.judul}
                    required
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <Label htmlFor="jenis">Jenis Permintaan</Label>
                    <Select
                        id="jenis"
                        value={jenis}
                        onChange={(e) => setJenis(e.target.value as JenisPermintaan)}
                        error={errors.jenis}
                    >
                        <option value="aplikasi_baru">Aplikasi Baru</option>
                        <option value="pengembangan_fitur">Pengembangan Fitur</option>
                        <option value="perbaikan_bug">Perbaikan Bug</option>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="target_tanggal">Target Tanggal Selesai</Label>
                    <Input
                        id="target_tanggal"
                        type="date"
                        value={targetTanggal}
                        onChange={(e) => setTargetTanggal(e.target.value)}
                        error={errors.target_tanggal}
                        required
                    />
                </div>
            </div>

            <div>
                <Label htmlFor="deskripsi">Deskripsi Kebutuhan</Label>
                <TextArea
                    id="deskripsi"
                    rows={5}
                    placeholder="Jelaskan latar belakang, fitur utama, dan tujuan aplikasi..."
                    value={deskripsi}
                    onChange={(e) => setDeskripsi(e.target.value)}
                    error={errors.deskripsi}
                    required
                />
            </div>

            {!isEdit && (
                <div>
                    <Label htmlFor="lampiran">Lampiran Pendukung (Opsional)</Label>
                    <input
                        id="lampiran"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => setLampiran(e.target.files?.[0] ?? null)}
                        className="block w-full rounded-lg border border-gray-300 bg-transparent text-sm text-gray-600 file:mr-4 file:border-0 file:bg-brand-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-brand-600 hover:file:bg-brand-100 dark:border-gray-700 dark:text-gray-300 dark:file:bg-brand-500/15 dark:file:text-brand-400"
                    />
                    <p className="mt-1 text-xs text-gray-400">
                        Format PDF, JPG, JPEG, atau PNG (maksimal 2 MB).
                    </p>
                    {errors.lampiran && <p className="mt-1 text-xs text-error-500">{errors.lampiran}</p>}
                </div>
            )}

            <div className="flex justify-end gap-2.5 border-t border-gray-100 pt-4 dark:border-gray-800">
                <Link href="/operator/permintaan">
                    <Button variant="outline">Batal</Button>
                </Link>
                <Button type="submit" disabled={isSaving}>
                    {isSaving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Kirim Pengajuan'}
                </Button>
            </div>
        </form>
    );
}

export default function PermintaanFormPage({ mode, permintaanId }: Props) {
    const isEdit = mode === 'edit' && Boolean(permintaanId);
    const detailQuery = usePermintaanDetail(isEdit ? permintaanId : undefined);
    const pageTitle = isEdit ? 'Edit Permintaan' : 'Ajukan Permintaan Baru';

    return (
        <>
            <Head title={pageTitle} />
            <PageBreadcrumb
                pageTitle={pageTitle}
                subtitle={
                    isEdit
                        ? 'Perubahan hanya dapat dilakukan selama status masih Diajukan'
                        : 'Lengkapi formulir kebutuhan aplikasi perangkat daerah Anda'
                }
                parentLabel="Permintaan Saya"
                parentHref="/operator/permintaan"
                actions={
                    <Link href="/operator/permintaan">
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="h-4 w-4" />
                            Kembali
                        </Button>
                    </Link>
                }
            />

            <div className="max-w-3xl">
                <ComponentCard title="Detail Pengajuan">
                    {isEdit && detailQuery.isLoading ? (
                        <p className="py-10 text-center text-sm text-gray-400">Memuat data permintaan...</p>
                    ) : isEdit && (detailQuery.isError || !detailQuery.data) ? (
                        <div className="space-y-4">
                            <Alert
                                variant="error"
                                title="Gagal Memuat Data"
                                message="Data permintaan tidak ditemukan atau Anda tidak memiliki akses untuk mengubahnya."
                            />
                            <Link href="/operator/permintaan">
                                <Button variant="outline" size="sm">
                                    Kembali ke Daftar Permintaan
                                </Button>
                            </Link>
                        </div>
                    ) : isEdit && detailQuery.data && detailQuery.data.status !== 'diajukan' ? (
                        <div className="space-y-4">
                            <Alert
                                variant="warning"
                                title="Permintaan Tidak Dapat Diubah"
                                message="Permintaan ini sudah diproses dan tidak lagi berstatus Diajukan."
                            />
                            <Link href={`/operator/permintaan/${detailQuery.data.id}`}>
                                <Button variant="outline" size="sm">
                                    Lihat Detail Permintaan
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <PermintaanFormBody
                            key={detailQuery.data?.id ?? 'create'}
                            isEdit={isEdit}
                            permintaanId={permintaanId}
                            initial={detailQuery.data}
                        />
                    )}
                </ComponentCard>
            </div>
        </>
    );
}
