<?php

use App\Models\PerangkatDaerah;
use App\Models\Permintaan;
use App\Models\User;

test('guest diarahkan ke halaman login saat akses dashboard', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('user diarahkan ke dashboard sesuai perannya masing-masing', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->get(route('dashboard'))->assertRedirect(route('admin.dashboard'));
    $this->actingAs($admin)->get(route('admin.dashboard'))->assertOk();
    $this->actingAs($admin)->get(route('operator.dashboard'))->assertForbidden();

    $dev = User::factory()->developer()->create();
    $this->actingAs($dev)->get(route('dashboard'))->assertRedirect(route('developer.dashboard'));
    $this->actingAs($dev)->get(route('developer.dashboard'))->assertOk();

    $opd = PerangkatDaerah::factory()->create();
    $operator = User::factory()->operator($opd)->create();
    $this->actingAs($operator)->get(route('dashboard'))->assertRedirect(route('operator.dashboard'));
    $this->actingAs($operator)->get(route('operator.dashboard'))->assertOk();
    $this->actingAs($operator)->get(route('admin.dashboard'))->assertForbidden();
});

test('user web yang login bisa membuka pdf tanda terima lewat sesi browser tanpa bearer token', function () {
    $opdA = PerangkatDaerah::factory()->create();
    $opdB = PerangkatDaerah::factory()->create();
    $opA = User::factory()->operator($opdA)->create();
    $opB = User::factory()->operator($opdB)->create();

    $permintaanA = Permintaan::factory()->diajukan()->create([
        'perangkat_daerah_id' => $opdA->id,
        'pemohon_id' => $opA->id,
    ]);

    $this->actingAs($opA)
        ->get("/permintaan/{$permintaanA->id}/tanda-terima?inline=1")
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');

    $this->actingAs($opB)
        ->get("/permintaan/{$permintaanA->id}/tanda-terima?inline=1")
        ->assertForbidden();
});
