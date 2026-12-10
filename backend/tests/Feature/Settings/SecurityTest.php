<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

test('halaman keamanan bisa diakses user login', function () {
    $user = User::factory()->admin()->create();

    $this->actingAs($user)
        ->get(route('security.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Settings/SecurityPage'));
});

test('user bisa memperbarui password dari pengaturan keamanan', function () {
    $user = User::factory()->admin()->create();

    $response = $this->actingAs($user)
        ->from(route('security.edit'))
        ->put(route('user-password.update'), [
            'current_password' => 'password',
            'password' => 'PasswordBaru#2026',
            'password_confirmation' => 'PasswordBaru#2026',
        ]);

    $response->assertSessionHasNoErrors()->assertRedirect(route('security.edit'));
    expect(Hash::check('PasswordBaru#2026', $user->refresh()->password))->toBeTrue();
});
