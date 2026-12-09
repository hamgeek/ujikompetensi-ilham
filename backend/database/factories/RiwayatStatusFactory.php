<?php

namespace Database\Factories;

use App\Enums\StatusPermintaan;
use App\Models\Permintaan;
use App\Models\RiwayatStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class RiwayatStatusFactory extends Factory
{
    public function definition(): array
    {
        return [
            'permintaan_id' => Permintaan::factory(),
            'status_dari' => null,
            'status_ke' => StatusPermintaan::Diajukan,
            'user_id' => User::factory(),
            'catatan' => 'Permintaan diajukan oleh operator perangkat daerah.',
            'waktu' => now(),
        ];
    }
}
