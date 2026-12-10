<?php

use App\Models\PerangkatDaerah;
use App\Models\Permintaan;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

test('admin bisa crud master perangkat daerah dan gagal hapus jika masih ada permintaan', function () {
    $admin = User::factory()->admin()->create();
    Sanctum::actingAs($admin);

    $createRes = $this->postJson('/api/perangkat-daerah', [
        'kode' => 'DINAS-TES',
        'nama' => 'Dinas Pengujian',
        'jenis' => 'dinas',
    ]);

    $createRes->assertCreated()
        ->assertJsonPath('data.kode', 'DINAS-TES');

    $opdId = $createRes->json('data.id');

    $this->getJson('/api/perangkat-daerah?filter[jenis]=dinas&sort=nama')
        ->assertOk()
        ->assertJsonPath('success', true);

    $this->putJson("/api/perangkat-daerah/{$opdId}", [
        'kode' => 'DINAS-TES',
        'nama' => 'Dinas Pengujian Baru',
        'jenis' => 'dinas',
        'is_active' => true,
    ])->assertOk()
        ->assertJsonPath('data.nama', 'Dinas Pengujian Baru');

    $opd = PerangkatDaerah::findOrFail($opdId);
    $operator = User::factory()->operator($opd)->create();
    Permintaan::factory()->create([
        'perangkat_daerah_id' => $opd->id,
        'pemohon_id' => $operator->id,
    ]);

    $this->deleteJson("/api/perangkat-daerah/{$opdId}")
        ->assertStatus(409);
});

test('non admin ditolak akses master data dan admin tidak bisa hapus diri sendiri', function () {
    $opd = PerangkatDaerah::factory()->create();
    $operator = User::factory()->operator($opd)->create();
    Sanctum::actingAs($operator);

    $this->getJson('/api/perangkat-daerah')->assertForbidden();
    $this->getJson('/api/users')->assertForbidden();

    $admin = User::factory()->admin()->create();
    Sanctum::actingAs($admin);

    $this->deleteJson("/api/users/{$admin->id}")
        ->assertStatus(409);
});
