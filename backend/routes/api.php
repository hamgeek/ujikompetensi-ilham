<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DokumenPermintaanController;
use App\Http\Controllers\Api\KomentarPermintaanController;
use App\Http\Controllers\Api\LampiranController;
use App\Http\Controllers\Api\NotificationController;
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

    // Dashboard
    Route::get('/dashboard/summary', [DashboardController::class, 'summary'])
        ->name('api.dashboard.summary');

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

    // Alur status, progres & riwayat (riwayat hanya baca / immutable)
    Route::patch('/permintaan/{permintaan}/status', [PermintaanController::class, 'updateStatus'])
        ->whereUuid('permintaan')
        ->middleware('role:admin,developer')
        ->name('api.permintaan.status');
    Route::post('/permintaan/{permintaan}/progres', [PermintaanController::class, 'storeProgres'])
        ->whereUuid('permintaan')
        ->middleware('role:developer')
        ->name('api.permintaan.progres');
    Route::get('/permintaan/{permintaan}/riwayat', [PermintaanController::class, 'riwayat'])
        ->whereUuid('permintaan')
        ->name('api.permintaan.riwayat');

    // Dokumen PDF resmi (Tanda Terima & Berita Acara)
    Route::get('/permintaan/{permintaan}/tanda-terima', [DokumenPermintaanController::class, 'tandaTerima'])
        ->whereUuid('permintaan')
        ->name('api.permintaan.tanda-terima');
    Route::get('/permintaan/{permintaan}/berita-acara', [DokumenPermintaanController::class, 'beritaAcara'])
        ->whereUuid('permintaan')
        ->name('api.permintaan.berita-acara');

    // Komentar / diskusi permintaan
    Route::get('/permintaan/{permintaan}/komentar', [KomentarPermintaanController::class, 'index'])
        ->whereUuid('permintaan')
        ->name('api.permintaan.komentar.index');
    Route::post('/permintaan/{permintaan}/komentar', [KomentarPermintaanController::class, 'store'])
        ->whereUuid('permintaan')
        ->name('api.permintaan.komentar.store');

    // Lampiran (pakai ?inline=1 untuk preview langsung)
    Route::post('/permintaan/{permintaan}/lampiran', [LampiranController::class, 'store'])
        ->whereUuid('permintaan')
        ->middleware('role:operator')
        ->name('api.lampiran.store');
    Route::get('/lampiran/{lampiran}/download', [LampiranController::class, 'download'])
        ->whereUuid('lampiran')
        ->name('api.lampiran.download');
    Route::delete('/lampiran/{lampiran}', [LampiranController::class, 'destroy'])
        ->whereUuid('lampiran')
        ->middleware('role:operator')
        ->name('api.lampiran.destroy');

    // Notifikasi in-app
    Route::get('/notifications', [NotificationController::class, 'index'])
        ->name('api.notifications.index');
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount'])
        ->name('api.notifications.unread-count');
    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])
        ->name('api.notifications.read-all');
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markAsRead'])
        ->whereUuid('notification')
        ->name('api.notifications.read');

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
