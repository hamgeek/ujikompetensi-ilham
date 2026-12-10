<?php

use App\Models\PerangkatDaerah;
use App\Models\Permintaan;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

test('alur lengkap perpindahan status permintaan dari diajukan sampai selesai berjalan sesuai peran', function () {
    $opd = PerangkatDaerah::factory()->create();
    $operator = User::factory()->operator($opd)->create();
    $admin = User::factory()->admin()->create();
    $dev = User::factory()->developer()->create();

    $permintaan = Permintaan::factory()->diajukan()->create([
        'perangkat_daerah_id' => $opd->id,
        'pemohon_id' => $operator->id,
    ]);

    // admin verifikasi lalu setujui + tugaskan developer
    Sanctum::actingAs($admin);

    // lompat langsung ke disetujui harus ditolak 422
    $this->patchJson("/api/permintaan/{$permintaan->id}/status", [
        'status' => 'disetujui',
        'prioritas' => 'tinggi',
        'developer_id' => $dev->id,
    ])->assertStatus(422);

    $this->patchJson("/api/permintaan/{$permintaan->id}/status", [
        'status' => 'diverifikasi',
        'catatan' => 'Berkas kebutuhan lengkap.',
    ])->assertOk()
        ->assertJsonPath('data.status', 'diverifikasi');

    $this->patchJson("/api/permintaan/{$permintaan->id}/status", [
        'status' => 'disetujui',
        'prioritas' => 'tinggi',
        'developer_id' => $dev->id,
    ])->assertOk()
        ->assertJsonPath('data.status', 'disetujui');

    // developer mulai kerjakan, catat progres, lalu selesaikan
    Sanctum::actingAs($dev);

    $this->patchJson("/api/permintaan/{$permintaan->id}/status", [
        'status' => 'dikerjakan',
        'catatan' => 'Mulai setup database dan API.',
    ])->assertOk();

    $this->postJson("/api/permintaan/{$permintaan->id}/progres", [
        'catatan' => 'Progres 70%, modul autentikasi selesai.',
    ])->assertCreated();

    $this->patchJson("/api/permintaan/{$permintaan->id}/status", [
        'status' => 'selesai',
        'catatan' => 'Aplikasi selesai dan sudah diuji.',
    ])->assertOk()
        ->assertJsonPath('data.status', 'selesai');

    $this->getJson("/api/permintaan/{$permintaan->id}/riwayat")
        ->assertOk()
        ->assertJsonCount(5, 'data');
});
