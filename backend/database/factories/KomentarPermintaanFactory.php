<?php

namespace Database\Factories;

use App\Models\KomentarPermintaan;
use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class KomentarPermintaanFactory extends Factory
{
    public function definition(): array
    {
        return [
            'permintaan_id' => Permintaan::factory(),
            'user_id' => User::factory(),
            'pesan' => fake()->sentence(10),
        ];
    }
}
