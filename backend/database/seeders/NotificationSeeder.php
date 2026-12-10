<?php

namespace Database\Seeders;

use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class NotificationSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::query()->pluck('id', 'username');
        $permintaanMap = Permintaan::query()
            ->whereIn('nomor', [
                'REQ-2026-0001',
                'REQ-2026-0003',
                'REQ-2026-0004',
                'REQ-2026-0008',
                'REQ-2026-0009',
                'REQ-2026-0011',
                'REQ-2026-0012',
                'REQ-2026-0014',
            ])
            ->get()
            ->keyBy('nomor');

        $items = [
            [
                'username' => 'admin',
                'nomor' => 'REQ-2026-0001',
                'type' => 'App\\Notifications\\PermintaanCreatedNotification',
                'event' => 'permintaan_created',
                'judul' => 'Permintaan Baru Diajukan',
                'pesan' => 'Permintaan REQ-2026-0001 diajukan oleh Budi Santoso (Dinas Contoh A).',
                'status_ke' => 'diajukan',
                'read' => false,
            ],
            [
                'username' => 'admin',
                'nomor' => 'REQ-2026-0003',
                'type' => 'App\\Notifications\\PermintaanCreatedNotification',
                'event' => 'permintaan_created',
                'judul' => 'Permintaan Baru Diajukan',
                'pesan' => 'Permintaan REQ-2026-0003 diajukan oleh Siti Aminah (Kecamatan Contoh B).',
                'status_ke' => 'diajukan',
                'read' => false,
            ],
            [
                'username' => 'dev1',
                'nomor' => 'REQ-2026-0008',
                'type' => 'App\\Notifications\\PermintaanStatusChangedNotification',
                'event' => 'status_changed',
                'judul' => 'Penugasan Permintaan Baru',
                'pesan' => 'Anda ditugaskan pada permintaan REQ-2026-0008 dengan prioritas tinggi.',
                'status_ke' => 'disetujui',
                'read' => false,
            ],
            [
                'username' => 'dev1',
                'nomor' => 'REQ-2026-0011',
                'type' => 'App\\Notifications\\KomentarPermintaanCreatedNotification',
                'event' => 'komentar_created',
                'judul' => 'Komentar Baru pada Permintaan',
                'pesan' => 'Budi Santoso menambahkan komentar pada REQ-2026-0011.',
                'status_ke' => 'dikerjakan',
                'read' => false,
            ],
            [
                'username' => 'dev2',
                'nomor' => 'REQ-2026-0009',
                'type' => 'App\\Notifications\\PermintaanStatusChangedNotification',
                'event' => 'status_changed',
                'judul' => 'Penugasan Permintaan Baru',
                'pesan' => 'Anda ditugaskan pada permintaan REQ-2026-0009 dengan prioritas sedang.',
                'status_ke' => 'disetujui',
                'read' => false,
            ],
            [
                'username' => 'operator.dinas',
                'nomor' => 'REQ-2026-0004',
                'type' => 'App\\Notifications\\PermintaanStatusChangedNotification',
                'event' => 'status_changed',
                'judul' => 'Status Permintaan Diperbarui',
                'pesan' => "Permintaan REQ-2026-0004 berubah status menjadi 'diverifikasi'.",
                'status_ke' => 'diverifikasi',
                'read' => false,
            ],
            [
                'username' => 'operator.dinas',
                'nomor' => 'REQ-2026-0014',
                'type' => 'App\\Notifications\\PermintaanStatusChangedNotification',
                'event' => 'status_changed',
                'judul' => 'Permintaan Selesai Dikerjakan',
                'pesan' => "Permintaan REQ-2026-0014 telah berstatus 'selesai' oleh Andi Pratama.",
                'status_ke' => 'selesai',
                'read' => false,
            ],
            [
                'username' => 'operator.dinas',
                'nomor' => 'REQ-2026-0011',
                'type' => 'App\\Notifications\\PermintaanProgresAddedNotification',
                'event' => 'progres_added',
                'judul' => 'Catatan Progres Baru',
                'pesan' => 'Andi Pratama menambahkan catatan progres terbaru pada REQ-2026-0011.',
                'status_ke' => 'dikerjakan',
                'read' => true,
            ],
            [
                'username' => 'operator.kecamatan',
                'nomor' => 'REQ-2026-0012',
                'type' => 'App\\Notifications\\PermintaanProgresAddedNotification',
                'event' => 'progres_added',
                'judul' => 'Catatan Progres Baru',
                'pesan' => 'Dimas Nugroho menambahkan catatan progres terbaru pada REQ-2026-0012.',
                'status_ke' => 'dikerjakan',
                'read' => false,
            ],
        ];

        $now = now();

        foreach ($items as $item) {
            $userId = $users->get($item['username']);
            $permintaan = $permintaanMap->get($item['nomor']);

            if (! is_string($userId) || ! $permintaan instanceof Permintaan) {
                continue;
            }

            $alreadyExists = DB::table('notifications')
                ->where('notifiable_type', User::class)
                ->where('notifiable_id', $userId)
                ->where('type', $item['type'])
                ->where('data', 'like', '%"nomor_permintaan":"'.$item['nomor'].'"%')
                ->exists();

            if ($alreadyExists) {
                continue;
            }

            DB::table('notifications')->insert([
                'id' => (string) Str::uuid(),
                'type' => $item['type'],
                'notifiable_type' => User::class,
                'notifiable_id' => $userId,
                'data' => json_encode([
                    'event' => $item['event'],
                    'judul' => $item['judul'],
                    'pesan' => $item['pesan'],
                    'permintaan_id' => $permintaan->id,
                    'nomor_permintaan' => $permintaan->nomor,
                    'status_ke' => $item['status_ke'],
                ], JSON_THROW_ON_ERROR),
                'read_at' => $item['read'] ? $now->subHour() : null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }
}
