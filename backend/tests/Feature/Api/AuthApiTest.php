<?php

use App\Models\PerangkatDaerah;
use App\Models\User;

test('user aktif bisa login dengan username dan akses endpoint me serta logout', function () {
    $opd = PerangkatDaerah::factory()->create();
    $user = User::factory()->operator($opd)->create([
        'username' => 'op.dinas',
        'password' => 'Secret#2026',
    ]);

    $loginRes = $this->postJson('/api/login', [
        'username' => 'op.dinas',
        'password' => 'Secret#2026',
    ]);

    $loginRes->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('data.token_type', 'Bearer')
        ->assertJsonPath('data.user.username', 'op.dinas');

    $token = $loginRes->json('data.token');

    $this->withToken($token)
        ->getJson('/api/me')
        ->assertOk()
        ->assertJsonPath('data.perangkat_daerah.id', $opd->id);

    $this->withToken($token)
        ->postJson('/api/logout')
        ->assertOk()
        ->assertJsonPath('success', true);
});

test('login ditolak jika memakai email atau akun nonaktif', function () {
    $opd = PerangkatDaerah::factory()->create();
    $user = User::factory()->operator($opd)->create([
        'username' => 'op.aktif',
        'email' => 'op.aktif@example.go.id',
        'password' => 'Secret#2026',
    ]);

    $this->postJson('/api/login', [
        'username' => $user->email,
        'password' => 'Secret#2026',
    ])->assertStatus(401);

    $inactive = User::factory()->operator($opd)->inactive()->create([
        'username' => 'op.nonaktif',
        'password' => 'Secret#2026',
    ]);

    $this->postJson('/api/login', [
        'username' => $inactive->username,
        'password' => 'Secret#2026',
    ])->assertStatus(401);
});
