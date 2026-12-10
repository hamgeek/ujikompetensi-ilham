<?php

use App\Models\PerangkatDaerah;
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
