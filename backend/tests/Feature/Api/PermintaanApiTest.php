<?php

use App\Enums\StatusPermintaan;
use App\Models\PerangkatDaerah;
use App\Models\Permintaan;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

test('operator bisa buat, lihat, ubah, dan hapus permintaan milik opd sendiri saat status diajukan', function () {
    $opd = PerangkatDaerah::factory()->create();
    $operator = User::factory()->operator($opd)->create();
    Sanctum::actingAs($operator);

    $createRes = $this->postJson('/api/permintaan', [
        'judul' => 'Aplikasi Layanan Surat',
        'jenis' => 'aplikasi_baru',
        'deskripsi' => 'Aplikasi pengelolaan surat masuk dan keluar internal dinas.',
        'target_tanggal' => now()->addDays(20)->toDateString(),
    ]);

    $createRes->assertCreated()
        ->assertJsonPath('data.status', 'diajukan');

    $id = $createRes->json('data.id');
    expect($createRes->json('data.nomor'))->toStartWith('REQ-');

    $this->getJson("/api/permintaan/{$id}")
        ->assertOk()
        ->assertJsonPath('data.id', $id);

    $this->putJson("/api/permintaan/{$id}", [
        'judul' => 'Aplikasi Layanan Surat v2',
        'jenis' => 'aplikasi_baru',
        'deskripsi' => 'Revisi deskripsi aplikasi surat masuk dan keluar internal.',
        'target_tanggal' => now()->addDays(25)->toDateString(),
    ])->assertOk()
        ->assertJsonPath('data.judul', 'Aplikasi Layanan Surat v2');

    $this->deleteJson("/api/permintaan/{$id}")->assertOk();
});

test('operator tidak bisa akses permintaan opd lain atau ubah permintaan yang sudah diverifikasi', function () {
    $opdA = PerangkatDaerah::factory()->create();
    $opdB = PerangkatDaerah::factory()->create();
    $opA = User::factory()->operator($opdA)->create();
    $opB = User::factory()->operator($opdB)->create();

    $permintaanB = Permintaan::factory()->create([
        'perangkat_daerah_id' => $opdB->id,
        'pemohon_id' => $opB->id,
    ]);

    $permintaanA = Permintaan::factory()->diverifikasi()->create([
        'perangkat_daerah_id' => $opdA->id,
        'pemohon_id' => $opA->id,
        'status' => StatusPermintaan::Diverifikasi,
    ]);

    Sanctum::actingAs($opA);

    $this->getJson("/api/permintaan/{$permintaanB->id}")->assertForbidden();

    $this->putJson("/api/permintaan/{$permintaanA->id}", [
        'judul' => 'Coba Edit',
        'jenis' => 'perbaikan_bug',
        'deskripsi' => 'Harusnya ditolak karena status sudah diverifikasi.',
        'target_tanggal' => now()->addDays(10)->toDateString(),
    ])->assertStatus(409);

    $this->getJson('/api/permintaan?filter[unknown_col]=abc')->assertStatus(400);
});
