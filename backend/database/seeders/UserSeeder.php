<?php

namespace Database\Seeders;

use App\Enums\PeranUser;
use App\Models\PerangkatDaerah;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $opds = PerangkatDaerah::query()->pluck('id', 'kode');

        $users = [
            [
                'name' => 'Admin Diskominfo',
                'username' => 'admin',
                'email' => 'admin@nusantarajaya.go.id',
                'password' => 'Admin#2026',
                'peran' => PeranUser::Admin,
                'perangkat_daerah_id' => $opds->get('DISKOMINFO'),
                'is_active' => true,
            ],
            [
                'name' => 'Andi Pratama',
                'username' => 'dev1',
                'email' => 'dev1@nusantarajaya.go.id',
                'password' => 'Dev#2026',
                'peran' => PeranUser::Developer,
                'perangkat_daerah_id' => $opds->get('DISKOMINFO'),
                'is_active' => true,
            ],
            [
                'name' => 'Dimas Nugroho',
                'username' => 'dev2',
                'email' => 'dev2@nusantarajaya.go.id',
                'password' => 'Dev#2026',
                'peran' => PeranUser::Developer,
                'perangkat_daerah_id' => $opds->get('DISKOMINFO'),
                'is_active' => true,
            ],
            [
                'name' => 'Budi Santoso',
                'username' => 'operator.dinas',
                'email' => 'operator.dinas@nusantarajaya.go.id',
                'password' => 'Operator#2026',
                'peran' => PeranUser::Operator,
                'perangkat_daerah_id' => $opds->get('DINAS-A'),
                'is_active' => true,
            ],
            [
                'name' => 'Siti Aminah',
                'username' => 'operator.kecamatan',
                'email' => 'operator.kecamatan@nusantarajaya.go.id',
                'password' => 'Operator#2026',
                'peran' => PeranUser::Operator,
                'perangkat_daerah_id' => $opds->get('KEC-B'),
                'is_active' => true,
            ],
            [
                'name' => 'Riko Saputra',
                'username' => 'operator.nonaktif',
                'email' => 'operator.nonaktif@nusantarajaya.go.id',
                'password' => 'Nonaktif#2026',
                'peran' => PeranUser::Operator,
                'perangkat_daerah_id' => $opds->get('DINAS-A'),
                'is_active' => false,
            ],
            [
                'name' => 'Rina Wulandari',
                'username' => 'operator.badan',
                'email' => 'operator.badan@nusantarajaya.go.id',
                'password' => 'Operator#2026',
                'peran' => PeranUser::Operator,
                'perangkat_daerah_id' => $opds->get('BADAN-C'),
                'is_active' => true,
            ],
        ];

        foreach ($users as $data) {
            User::query()->updateOrCreate(
                ['username' => $data['username']],
                [
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'email_verified_at' => now(),
                    'password' => $data['password'],
                    'peran' => $data['peran'],
                    'perangkat_daerah_id' => $data['perangkat_daerah_id'],
                    'is_active' => $data['is_active'],
                ],
            );
        }
    }
}
