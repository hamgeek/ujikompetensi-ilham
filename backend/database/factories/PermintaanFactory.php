<?php

namespace Database\Factories;

use App\Enums\JenisPermintaan;
use App\Enums\PrioritasPermintaan;
use App\Enums\StatusPermintaan;
use App\Models\PerangkatDaerah;
use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class PermintaanFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nomor' => sprintf('REQ-%d-%04d', now()->year, fake()->unique()->numberBetween(1, 9999)),
            'judul' => fake()->sentence(5),
            'jenis' => fake()->randomElement(JenisPermintaan::cases()),
            'deskripsi' => fake()->paragraph(2),
            'target_tanggal' => now()->addDays(30)->toDateString(),
            'prioritas' => null,
            'status' => StatusPermintaan::Diajukan,
            'perangkat_daerah_id' => PerangkatDaerah::factory(),
            'pemohon_id' => User::factory()->operator(),
            'developer_id' => null,
            'verified_by' => null,
            'alasan_penolakan' => null,
            'catatan_penyelesaian' => null,
            'verified_at' => null,
            'approved_at' => null,
            'started_at' => null,
            'completed_at' => null,
        ];
    }

    public function diajukan(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => StatusPermintaan::Diajukan,
            'prioritas' => null,
            'developer_id' => null,
        ]);
    }

    public function diverifikasi(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => StatusPermintaan::Diverifikasi,
            'verified_by' => User::factory()->admin(),
            'verified_at' => now()->subDays(2),
        ]);
    }

    public function ditolak(string $alasan = 'Dokumen pendukung belum lengkap.'): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => StatusPermintaan::Ditolak,
            'verified_by' => User::factory()->admin(),
            'verified_at' => now()->subDays(2),
            'alasan_penolakan' => $alasan,
        ]);
    }

    public function disetujui(?User $developer = null, PrioritasPermintaan $prioritas = PrioritasPermintaan::Sedang): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => StatusPermintaan::Disetujui,
            'prioritas' => $prioritas,
            'developer_id' => $developer !== null ? $developer->id : User::factory()->developer(),
            'verified_by' => User::factory()->admin(),
            'verified_at' => now()->subDays(3),
            'approved_at' => now()->subDays(2),
        ]);
    }

    public function dikerjakan(?User $developer = null, PrioritasPermintaan $prioritas = PrioritasPermintaan::Tinggi): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => StatusPermintaan::Dikerjakan,
            'prioritas' => $prioritas,
            'developer_id' => $developer !== null ? $developer->id : User::factory()->developer(),
            'verified_by' => User::factory()->admin(),
            'verified_at' => now()->subDays(4),
            'approved_at' => now()->subDays(3),
            'started_at' => now()->subDay(),
        ]);
    }

    public function selesai(?User $developer = null, string $catatan = 'Aplikasi telah lulus UAT dan diserahkan.'): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => StatusPermintaan::Selesai,
            'prioritas' => PrioritasPermintaan::Sedang,
            'developer_id' => $developer !== null ? $developer->id : User::factory()->developer(),
            'verified_by' => User::factory()->admin(),
            'catatan_penyelesaian' => $catatan,
            'verified_at' => now()->subDays(5),
            'approved_at' => now()->subDays(4),
            'started_at' => now()->subDays(3),
            'completed_at' => now()->subHour(),
        ]);
    }
}
