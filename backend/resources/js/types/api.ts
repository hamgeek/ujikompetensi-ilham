export type PeranUser = 'admin' | 'developer' | 'operator';
export type JenisPerangkatDaerah = 'dinas' | 'badan' | 'kecamatan';
export type JenisPermintaan = 'aplikasi_baru' | 'pengembangan_fitur' | 'perbaikan_bug';
export type PrioritasPermintaan = 'rendah' | 'sedang' | 'tinggi';
export type StatusPermintaan =
    | 'diajukan'
    | 'diverifikasi'
    | 'ditolak'
    | 'disetujui'
    | 'dikerjakan'
    | 'selesai';

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface PaginationMeta {
    page: number;
    per_page: number;
    total: number;
    last_page: number;
}

export interface PaginatedResponse<T> {
    success: boolean;
    message: string;
    data: T[];
    meta: PaginationMeta;
}

export interface PerangkatDaerahItem {
    id: string;
    kode: string;
    nama: string;
    jenis: JenisPerangkatDaerah;
    is_active: boolean;
    created_at?: string | null;
}

export interface UserItem {
    id: string;
    name: string;
    username: string;
    email: string | null;
    peran: PeranUser;
    is_active: boolean;
    perangkat_daerah?: {
        id: string;
        kode: string;
        nama: string;
        jenis: JenisPerangkatDaerah;
    } | null;
    created_at?: string | null;
}

export interface DashboardSummary {
    total_permintaan: number;
    per_status: Record<StatusPermintaan, number>;
    per_prioritas: Record<PrioritasPermintaan | 'belum_ditetapkan', number> | null;
    per_perangkat_daerah: Array<{
        perangkat_daerah_id: string;
        kode: string;
        nama: string;
        total: number;
    }> | null;
}

export interface PermintaanListItem {
    id: string;
    nomor: string;
    judul: string;
    jenis: JenisPermintaan;
    status: StatusPermintaan;
    prioritas: PrioritasPermintaan | null;
    perangkat_daerah?: string;
    target_tanggal: string;
    updated_at: string | null;
}

export interface LampiranItem {
    id: string;
    nama_file: string;
    ukuran: number;
    tipe: string;
    download_url: string;
    preview_url: string;
}

export interface RiwayatStatusItem {
    id: string;
    status_dari: StatusPermintaan | null;
    status_ke: StatusPermintaan;
    catatan: string | null;
    oleh?: {
        id: string;
        name: string;
        peran: PeranUser;
    };
    waktu: string;
}

export interface PermintaanDetail {
    id: string;
    nomor: string;
    judul: string;
    jenis: JenisPermintaan;
    deskripsi: string;
    status: StatusPermintaan;
    prioritas: PrioritasPermintaan | null;
    target_tanggal: string;
    perangkat_daerah?: string;
    perangkat_daerah_detail?: {
        id: string;
        kode: string;
        nama: string;
        jenis: JenisPerangkatDaerah;
    };
    pemohon?: {
        id: string;
        name: string;
        username: string;
    };
    developer?: {
        id: string;
        name: string;
        username: string;
    } | null;
    alasan_penolakan: string | null;
    catatan_penyelesaian: string | null;
    milestone: {
        verified_at: string | null;
        approved_at: string | null;
        started_at: string | null;
        completed_at: string | null;
    };
    lampiran?: LampiranItem[];
    riwayat_status?: RiwayatStatusItem[];
    created_at: string | null;
    updated_at: string | null;
}

export interface KomentarItem {
    id: string;
    pesan: string;
    pengirim?: {
        id: string;
        name: string;
        username: string;
        peran: PeranUser;
    };
    created_at: string | null;
}

export interface NotificationItem {
    id: string;
    event: string | null;
    judul: string | null;
    pesan: string | null;
    permintaan_id: string | null;
    nomor_permintaan: string | null;
    status_ke: string | null;
    read_at: string | null;
    created_at: string | null;
}
