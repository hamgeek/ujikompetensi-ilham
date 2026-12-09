<?php

namespace Database\Factories;

use App\Enums\JenisPerangkatDaerah;
use App\Models\PerangkatDaerah;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class PerangkatDaerahFactory extends Factory
{
    public function definition(): array
    {
        return [
            'kode' => 'OPD-'.strtoupper(Str::random(6)),
            'nama' => 'Dinas '.fake()->unique()->company(),
            'jenis' => fake()->randomElement(JenisPerangkatDaerah::cases()),
            'is_active' => true,
        ];
    }

    public function dinas(): static
    {
        return $this->state(fn (array $attributes): array => [
            'jenis' => JenisPerangkatDaerah::Dinas,
        ]);
    }

    public function badan(): static
    {
        return $this->state(fn (array $attributes): array => [
            'jenis' => JenisPerangkatDaerah::Badan,
        ]);
    }

    public function kecamatan(): static
    {
        return $this->state(fn (array $attributes): array => [
            'jenis' => JenisPerangkatDaerah::Kecamatan,
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_active' => false,
        ]);
    }
}
