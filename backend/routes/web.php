<?php

use App\Http\Controllers\Api\DokumenPermintaanController;
use App\Http\Controllers\Api\LampiranController;
use App\Http\Controllers\Web\AdminPageController;
use App\Http\Controllers\Web\DeveloperPageController;
use App\Http\Controllers\Web\OperatorPageController;
use App\Http\Controllers\Web\PageController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PageController::class, 'home'])->name('home');
Route::get('/login', [PageController::class, 'loginView'])->name('login');

Route::middleware(['auth', 'active'])->group(function () {
    Route::get('/dashboard', [PageController::class, 'dashboard'])->name('dashboard');
    Route::get('/notifications', [PageController::class, 'notifications'])->name('notifications.index');

    // Unduh & pratinjau dokumen PDF dan lampiran via sesi web browser
    Route::get('/permintaan/{permintaan}/tanda-terima', [DokumenPermintaanController::class, 'tandaTerima'])
        ->whereUuid('permintaan')
        ->name('web.permintaan.tanda-terima');
    Route::get('/permintaan/{permintaan}/berita-acara', [DokumenPermintaanController::class, 'beritaAcara'])
        ->whereUuid('permintaan')
        ->name('web.permintaan.berita-acara');
    Route::get('/lampiran/{lampiran}/download', [LampiranController::class, 'download'])
        ->whereUuid('lampiran')
        ->name('web.lampiran.download');

    Route::prefix('/admin')
        ->name('admin.')
        ->middleware('role:admin')
        ->group(function () {
            Route::get('/', fn () => redirect()->route('admin.dashboard'));
            Route::get('/dashboard', [AdminPageController::class, 'dashboard'])->name('dashboard');
            Route::get('/permintaan', [AdminPageController::class, 'permintaanIndex'])->name('permintaan.index');
            Route::get('/permintaan/{permintaan}', [AdminPageController::class, 'permintaanShow'])
                ->whereUuid('permintaan')
                ->name('permintaan.show');
            Route::get('/perangkat-daerah', [AdminPageController::class, 'perangkatDaerahIndex'])->name('perangkat-daerah.index');
            Route::get('/users', [AdminPageController::class, 'usersIndex'])->name('users.index');
        });

    Route::prefix('/developer')
        ->name('developer.')
        ->middleware('role:developer')
        ->group(function () {
            Route::get('/', fn () => redirect()->route('developer.dashboard'));
            Route::get('/dashboard', [DeveloperPageController::class, 'dashboard'])->name('dashboard');
            Route::get('/tugas', [DeveloperPageController::class, 'tugasIndex'])->name('tugas.index');
            Route::get('/tugas/{permintaan}', [DeveloperPageController::class, 'tugasShow'])
                ->whereUuid('permintaan')
                ->name('tugas.show');
        });

    Route::prefix('/operator')
        ->name('operator.')
        ->middleware('role:operator')
        ->group(function () {
            Route::get('/', fn () => redirect()->route('operator.dashboard'));
            Route::get('/dashboard', [OperatorPageController::class, 'dashboard'])->name('dashboard');
            Route::get('/permintaan', [OperatorPageController::class, 'permintaanIndex'])->name('permintaan.index');
            Route::get('/permintaan/create', [OperatorPageController::class, 'permintaanCreate'])->name('permintaan.create');
            Route::get('/permintaan/{permintaan}', [OperatorPageController::class, 'permintaanShow'])
                ->whereUuid('permintaan')
                ->name('permintaan.show');
            Route::get('/permintaan/{permintaan}/edit', [OperatorPageController::class, 'permintaanEdit'])
                ->whereUuid('permintaan')
                ->name('permintaan.edit');
        });
});

require __DIR__.'/settings.php';
