<?php

namespace Database\Seeders;

use App\Models\KomentarPermintaan;
use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Database\Seeder;

class KomentarPermintaanSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::query()->pluck('id', 'username');
        $permintaanMap = Permintaan::query()
            ->whereIn('nomor', ['REQ-2026-0004', 'REQ-2026-0011', 'REQ-2026-0012'])
            ->get()
            ->keyBy('nomor');

        $threads = [
            'REQ-2026-0004' => [
                [
                    'user' => 'admin',
                    'pesan' => 'Mohon konfirmasi apakah integrasi data penerima bantuan menggunakan format NIK terenkripsi?',
                ],
                [
                    'user' => 'operator.dinas',
                    'pesan' => 'Benar, kami hanya menampilkan 4 digit terakhir NIK pada laporan rekapitulasi.',
                ],
            ],
            'REQ-2026-0011' => [
                [
                    'user' => 'dev1',
                    'pesan' => 'Apakah cetakan surat izin reklame memerlukan kop resmi Dinas Contoh A Kabupaten Nusantara Jaya?',
                ],
                [
                    'user' => 'operator.dinas',
                    'pesan' => 'Ya, mohon sertakan kop resmi dinas beserta nomor surat izin otomatis.',
                ],
                [
                    'user' => 'admin',
                    'pesan' => 'Sudah kami setujui, silakan lanjutkan ke tahap pengujian UAT minggu depan.',
                ],
            ],
            'REQ-2026-0012' => [
                [
                    'user' => 'dev2',
                    'pesan' => 'Formulir pengajuan surat domisili sudah selesai, mohon cek kesesuaian kolom RT/RW.',
                ],
                [
                    'user' => 'operator.kecamatan',
                    'pesan' => 'Kolom sudah sesuai standar pelayanan Kecamatan Contoh B, terima kasih.',
                ],
            ],
        ];

        foreach ($threads as $nomor => $comments) {
            $permintaan = $permintaanMap->get($nomor);

            if (! $permintaan instanceof Permintaan || $permintaan->komentar()->exists()) {
                continue;
            }

            foreach ($comments as $comment) {
                KomentarPermintaan::query()->create([
                    'permintaan_id' => $permintaan->id,
                    'user_id' => (string) $users->get($comment['user']),
                    'pesan' => $comment['pesan'],
                ]);
            }
        }
    }
}
