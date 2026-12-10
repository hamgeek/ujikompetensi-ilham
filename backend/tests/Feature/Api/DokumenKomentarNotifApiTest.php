<?php

use App\Models\PerangkatDaerah;
use App\Models\Permintaan;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

test('dokumen pdf tanda terima dan berita acara mengikuti aturan status permintaan', function () {
    $opd = PerangkatDaerah::factory()->create();
    $operator = User::factory()->operator($opd)->create();
    $dev = User::factory()->developer()->create();

    $diajukan = Permintaan::factory()->diajukan()->create([
        'perangkat_daerah_id' => $opd->id,
        'pemohon_id' => $operator->id,
    ]);

    $selesai = Permintaan::factory()->selesai()->create([
        'perangkat_daerah_id' => $opd->id,
        'pemohon_id' => $operator->id,
        'developer_id' => $dev->id,
    ]);

    Sanctum::actingAs($operator);

    $this->get("/api/permintaan/{$diajukan->id}/tanda-terima")
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');

    // berita acara belum boleh diunduh kalau status belum selesai
    $this->getJson("/api/permintaan/{$diajukan->id}/berita-acara")
        ->assertStatus(409);

    $this->get("/api/permintaan/{$selesai->id}/berita-acara?inline=1")
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

test('komentar permintaan memicu notifikasi in-app dan bisa ditandai sudah dibaca', function () {
    $opd = PerangkatDaerah::factory()->create();
    $operator = User::factory()->operator($opd)->create();
    $admin = User::factory()->admin()->create();

    $permintaan = Permintaan::factory()->diajukan()->create([
        'perangkat_daerah_id' => $opd->id,
        'pemohon_id' => $operator->id,
    ]);

    Sanctum::actingAs($operator);

    $this->postJson("/api/permintaan/{$permintaan->id}/komentar", [
        'pesan' => 'Mohon segera diverifikasi ya pak.',
    ])->assertCreated();

    $this->getJson("/api/permintaan/{$permintaan->id}/komentar")
        ->assertOk()
        ->assertJsonCount(1, 'data');

    // admin menerima notifikasi komentar baru
    Sanctum::actingAs($admin);

    $this->getJson('/api/notifications/unread-count')
        ->assertOk()
        ->assertJsonPath('data.unread_count', 1);

    $listRes = $this->getJson('/api/notifications?filter[unread_only]=1')->assertOk();
    $notifId = $listRes->json('data.0.id');

    $this->patchJson("/api/notifications/{$notifId}/read")
        ->assertOk()
        ->assertJsonPath('data.id', $notifId);

    $this->getJson('/api/notifications/unread-count')
        ->assertOk()
        ->assertJsonPath('data.unread_count', 0);
});
