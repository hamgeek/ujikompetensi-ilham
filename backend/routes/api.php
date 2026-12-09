<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PerangkatDaerahController;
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
