<?php

use App\Http\Controllers\Web\SettingsController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'active'])->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [SettingsController::class, 'profile'])->name('profile.edit');
    Route::patch('settings/profile', [SettingsController::class, 'updateProfile'])->name('profile.update');
    Route::delete('settings/profile', [SettingsController::class, 'destroyProfile'])->name('profile.destroy');

    Route::get('settings/security', [SettingsController::class, 'security'])->name('security.edit');
    Route::put('settings/password', [SettingsController::class, 'updatePassword'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::get('settings/appearance', [SettingsController::class, 'appearance'])->name('appearance.edit');
});
