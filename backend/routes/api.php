<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PerangkatDaerahController;
use App\Http\Controllers\Api\PermintaanController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// Login publik
Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:api-login')
    ->name('api.login');

// Endpoint terproteksi Sanctum
Route::middleware(['auth:sanctum', 'active', 'throttle:api'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('api.logout');
    Route::get('/me', [AuthController::class, 'me'])->name('api.me');

    // Permintaan
    Route::get('/permintaan', [PermintaanController::class, 'index'])->name('api.permintaan.index');
    Route::get('/permintaan/{permintaan}', [PermintaanController::class, 'show'])
        ->whereUuid('permintaan')
        ->name('api.permintaan.show');
    Route::post('/permintaan', [PermintaanController::class, 'store'])
        ->middleware('role:operator')
        ->name('api.permintaan.store');
    Route::put('/permintaan/{permintaan}', [PermintaanController::class, 'update'])
        ->whereUuid('permintaan')
        ->middleware('role:operator')
        ->name('api.permintaan.update');
    Route::delete('/permintaan/{permintaan}', [PermintaanController::class, 'destroy'])
        ->whereUuid('permintaan')
        ->middleware('role:operator')
        ->name('api.permintaan.destroy');

    // Data Master (khusus admin)
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('perangkat-daerah', PerangkatDaerahController::class)
            ->parameters(['perangkat-daerah' => 'perangkatDaerah'])
            ->whereUuid('perangkatDaerah')
            ->names('api.perangkat-daerah');

        Route::apiResource('users', UserController::class)
            ->whereUuid('user')
            ->names('api.users');
    });
});
