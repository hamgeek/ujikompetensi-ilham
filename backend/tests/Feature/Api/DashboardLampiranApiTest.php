<?php

use App\Models\PerangkatDaerah;
use App\Models\Permintaan;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

test('dashboard summary menampilkan rekap lengkap untuk admin dan terbatas untuk operator', function () {
    $opd = PerangkatDaerah::factory()->create();
    $operator = User::factory()->operator($opd)->create();
    $admin = User::factory()->admin()->create();

    Permintaan::factory()->diajukan()->create([
        'perangkat_daerah_id' => $opd->id,
        'pemohon_id' => $operator->id,
    ]);

    Sanctum::actingAs($admin);
    $this->getJson('/api/dashboard/summary')
        ->assertOk()
        ->assertJsonPath('data.total_permintaan', 1)
        ->assertJsonStructure(['data' => ['per_status', 'per_prioritas', 'per_perangkat_daerah']]);

    Sanctum::actingAs($operator);
    $this->getJson('/api/dashboard/summary')
        ->assertOk()
        ->assertJsonPath('data.per_prioritas', null)
        ->assertJsonPath('data.per_perangkat_daerah', null);
});

test('operator bisa upload, download, preview inline, dan hapus lampiran private', function () {
    Storage::fake('local');

    $opd = PerangkatDaerah::factory()->create();
    $operator = User::factory()->operator($opd)->create();
    $permintaan = Permintaan::factory()->diajukan()->create([
        'perangkat_daerah_id' => $opd->id,
        'pemohon_id' => $operator->id,
    ]);

    Sanctum::actingAs($operator);

    $uploadRes = $this->postJson("/api/permintaan/{$permintaan->id}/lampiran", [
        'file' => UploadedFile::fake()->create('proposal.pdf', 100, 'application/pdf'),
    ]);

    $uploadRes->assertCreated()
        ->assertJsonPath('data.nama_file', 'proposal.pdf');

    $lampiranId = $uploadRes->json('data.id');

    $this->get("/api/lampiran/{$lampiranId}/download?inline=1")
        ->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff');

    $this->deleteJson("/api/lampiran/{$lampiranId}")
        ->assertOk();
});
