<?php

namespace Database\Factories;

use App\Models\Lampiran;
use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class LampiranFactory extends Factory
{
    public function definition(): array
    {
        $uuid = (string) Str::uuid();

        return [
            'permintaan_id' => Permintaan::factory(),
            'uploaded_by' => User::factory()->operator(),
            'nama_file' => 'dokumen_pendukung.pdf',
            'path' => "lampiran/{$uuid}.pdf",
            'disk' => 'local',
            'ukuran' => 102400,
            'tipe' => 'application/pdf',
        ];
    }
}
