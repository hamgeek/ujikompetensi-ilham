<?php

namespace Database\Seeders;

use App\Models\Lampiran;
use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class LampiranSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::query()->pluck('id', 'username');
        $permintaanMap = Permintaan::query()
            ->whereIn('nomor', ['REQ-2026-0001', 'REQ-2026-0003', 'REQ-2026-0011', 'REQ-2026-0014'])
            ->get()
            ->keyBy('nomor');

        $minimalPdf = "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n";
        $pngContent = base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
            true,
        ) ?: '';

        $attachments = [
            [
                'nomor' => 'REQ-2026-0001',
                'uploader' => 'operator.dinas',
                'nama_file' => 'dokumen_kebutuhan_pengaduan.pdf',
                'tipe' => 'application/pdf',
                'content' => $minimalPdf,
            ],
            [
                'nomor' => 'REQ-2026-0003',
                'uploader' => 'operator.kecamatan',
                'nama_file' => 'sketsa_alur_musrenbang.png',
                'tipe' => 'image/png',
                'content' => $pngContent,
            ],
            [
                'nomor' => 'REQ-2026-0011',
                'uploader' => 'operator.dinas',
                'nama_file' => 'mockup_perizinan_reklame.png',
                'tipe' => 'image/png',
                'content' => $pngContent,
            ],
            [
                'nomor' => 'REQ-2026-0014',
                'uploader' => 'operator.dinas',
                'nama_file' => 'berita_uat_portal_data.pdf',
                'tipe' => 'application/pdf',
                'content' => $minimalPdf,
            ],
        ];

        foreach ($attachments as $item) {
            $permintaan = $permintaanMap->get($item['nomor']);

            if (! $permintaan instanceof Permintaan) {
                continue;
            }

            if ($permintaan->lampiran()->where('nama_file', $item['nama_file'])->exists()) {
                continue;
            }

            $path = "lampiran/{$permintaan->id}/{$item['nama_file']}";
            Storage::disk('local')->put($path, $item['content']);

            Lampiran::query()->create([
                'permintaan_id' => $permintaan->id,
                'uploaded_by' => (string) $users->get($item['uploader']),
                'nama_file' => $item['nama_file'],
                'path' => $path,
                'disk' => 'local',
                'ukuran' => strlen($item['content']),
                'tipe' => $item['tipe'],
            ]);
        }
    }
}
