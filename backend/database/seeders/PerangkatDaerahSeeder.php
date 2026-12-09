<?php

namespace Database\Seeders;

use App\Enums\JenisPerangkatDaerah;
use App\Models\PerangkatDaerah;
use Illuminate\Database\Seeder;

class PerangkatDaerahSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            [
                'kode' => 'DISKOMINFO',
                'nama' => 'Diskominfo',
                'jenis' => JenisPerangkatDaerah::Dinas,
                'is_active' => true,
            ],
            [
                'kode' => 'DINAS-A',
                'nama' => 'Dinas Contoh A',
                'jenis' => JenisPerangkatDaerah::Dinas,
                'is_active' => true,
            ],
            [
                'kode' => 'KEC-B',
                'nama' => 'Kecamatan Contoh B',
                'jenis' => JenisPerangkatDaerah::Kecamatan,
                'is_active' => true,
            ],
            [
                'kode' => 'BADAN-C',
                'nama' => 'Badan Contoh C',
                'jenis' => JenisPerangkatDaerah::Badan,
                'is_active' => true,
            ],
            [
                'kode' => 'DINAS-D',
                'nama' => 'Dinas Arsip Contoh D',
                'jenis' => JenisPerangkatDaerah::Dinas,
                'is_active' => false,
            ],
        ];

        foreach ($items as $item) {
            PerangkatDaerah::query()->updateOrCreate(
                ['kode' => $item['kode']],
                $item,
            );
        }
    }
}
