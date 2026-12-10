import type { JenisPerangkatDaerah, PeranUser } from './api';

export interface AuthUser {
    id: string;
    name: string;
    username: string;
    email: string | null;
    peran: PeranUser;
    is_active: boolean;
    perangkat_daerah_id: string | null;
    perangkat_daerah?: {
        id: string;
        kode: string;
        nama: string;
        jenis: JenisPerangkatDaerah;
    } | null;
}

export interface SharedPageProps {
    name: string;
    auth: {
        user: AuthUser | null;
    };
    notifications: {
        unread_count: number;
    };
    flash?: {
        status?: string | null;
    };
    [key: string]: unknown;
}
